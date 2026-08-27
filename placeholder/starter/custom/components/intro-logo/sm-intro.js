/* ==========================================================================
   Sandra Macieira — logo intro

   ES module, this site only. Requires: gsap 3.x + MotionPathPlugin (classic
   UMD scripts, loaded first — see index.html). MotionPath places each letter
   on a real SVG circle and the tangent supplies its angle, including the
   inverted text along the bottom; if only that one script fails to load, the
   component falls back to trigonometric placement.

   Markup:
     <div class="smi"><img class="smi__mark" src="…/skull.png" alt=""></div>

   Tunables via data-attributes (see DEFAULTS) or the options argument.
   Nothing self-initialises — anim.js decides when.
   ========================================================================== */

let uid = 0;

/* Geometry measured off the original artwork (519px canvas), expressed as a
   ratio of the lockup so it holds at any size. Type size and the cap-centring
   shift live in the stylesheet as --smi-font-size / --smi-arm-shift. */
const CAP_CENTRE_RATIO = 0.3761;

const DEFAULTS = {
  /* One slot per character, including spaces, spread over the full 360deg so
     the ring always closes cleanly. 33 characters -> 10.909deg per slot. */
  text: "SANDRA MACIEIRA · ILLUSTRATION · ",

  stagger: 0.055,
  lettersDelay: 0.45,
  markDur: 0.9,

  threshold: 0.4,
  replayOnClick: false
};

/* The choreography: each letter slides a short way around the ring into its
   slot while fading up, and the whole ring settles out of a slight spin
   exactly as the last one lands. */
const TRAVEL = 24 / 360;        // arc travelled, as a fraction of the circle
const TRAVEL_DUR = 0.75;
const TRAVEL_EASE = "power3.out";
const RING_SPIN = -10;
const RING_EASE = "power3.out";

const SETTLE_LADDER = [0, 60, 150, 300, 600, 1000, 1600];   // ms after init

const circlePath = (c, r) =>
  `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${r} ${r} 0 0 1 ${c} ${c - r} Z`;

const isDot = (ch) => ch === "·" || ch === "•" || ch === ".";

/**
 * One slot per character, evenly spread over the whole circle and rotated so
 * the run before the first separator is centred at 12 o'clock.
 *
 * @param {string} text
 * @returns {Array<{char: string, dot: boolean, angle: number}>}
 */
function evenLayout(text) {
  const chars = [...text];
  const step = 360 / chars.length;
  const first = chars.findIndex(isDot);
  const mid = first > 1 ? (first - 2) / 2 : (chars.length - 1) / 2;
  const base = -mid * step;

  return chars.map((ch, i) => ({
    char: isDot(ch) ? "" : ch,
    dot: isDot(ch),
    angle: base + i * step
  }));
}

/**
 * @param {Element} el
 * @returns {boolean} Whether any part of `el` overlaps the viewport.
 */
function inView(el) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;
  return r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
}

/**
 * Reads the tunables off the element's data-attributes, falling back to
 * DEFAULTS. Each value is coerced to its default's own type.
 *
 * @param {HTMLElement} el
 * @returns {typeof DEFAULTS}
 */
function readOptions(el) {
  const d = el.dataset;
  return Object.fromEntries(Object.entries(DEFAULTS).map(([key, fallback]) => {
    const raw = d[key];
    if (raw === undefined || raw === "") return [key, fallback];
    if (typeof fallback === "number") return [key, Number.isNaN(+raw) ? fallback : +raw];
    if (typeof fallback === "boolean") return [key, raw !== "false"];
    return [key, raw];
  }));
}

/**
 * Builds the ring, runs the intro, and keeps it correctly sized afterwards.
 *
 * @param {string|HTMLElement} target Selector or element for the lockup.
 * @param {Partial<typeof DEFAULTS>} [options] Overrides the data-attributes.
 * @returns {{el: HTMLElement, done: Promise<object>, freeze: () => object}}
 *          `done` settles on the FIRST finish, whether that came from the
 *          timeline ending, a reduced-motion / no-GSAP fallback, or the
 *          stalled-ticker watchdog — so callers have one thing to await that
 *          is guaranteed to fire. A click replay does not un-settle it.
 */
export function initIntro(target, options) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  const o = { ...readOptions(el), ...options };
  const id = `smi-path-${++uid}`;

  /** @type {Array<{slot: HTMLElement, glyph: HTMLElement, angle: number, p: number}>} */
  const items = [];
  let svg, path, ring, mark, tl;
  let boxSize, wd, settleT, visCtl;
  let frozen = false, played = false, wantPlay = false, resolved = false, complete = false;

  const { promise: done, resolve: doneRes } = Promise.withResolvers();
  const hasMP = !!(window.gsap && window.MotionPathPlugin);

  function build() {
    const svgNS = "http://www.w3.org/2000/svg";

    svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "smi__path");
    svg.setAttribute("aria-hidden", "true");
    path = document.createElementNS(svgNS, "path");
    path.setAttribute("id", id);
    svg.append(path);

    ring = document.createElement("div");
    ring.className = "smi__ring";

    for (const slot of evenLayout(o.text)) {
      if (!slot.dot && slot.char === " ") continue;

      const wrap = document.createElement("span");
      wrap.className = `smi__slot${slot.dot ? " smi__dot" : ""}`;
      wrap.style.setProperty("--a", `${slot.angle}deg`);

      const arm = document.createElement("span");
      arm.className = "smi__arm";

      const glyph = document.createElement("span");
      glyph.className = "smi__glyph";
      const type = document.createElement("span");
      type.className = "smi__type";
      if (!slot.dot) type.textContent = slot.char;

      glyph.append(type);
      arm.append(glyph);
      wrap.append(arm);
      ring.append(wrap);

      items.push({
        slot: wrap,
        glyph,
        angle: slot.angle,
        p: ((slot.angle % 360) + 360) % 360 / 360
      });
    }

    el.prepend(svg, ring);
    mark = el.querySelector(".smi__mark");

    if (!el.getAttribute("aria-label")) {
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", o.text.replace(/\s+/g, " ").trim());
    }
  }

  /* Path in 1:1 px units with the lockup, so MotionPath needs no conversion. */
  function layout() {
    const size = Math.round(el.getBoundingClientRect().width) || 520;
    if (size === boxSize) return;
    boxSize = size;
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    path.setAttribute("d", circlePath(size / 2, size * CAP_CENTRE_RATIO));
    /* MotionPathPlugin caches the parsed path on the node — changing `d`
       alone would silently reuse the previous size's geometry */
    path._gsRawPath = null;
  }

  /* Place a glyph at progress `p`. The path tangent supplies its angle.
     Centring is NOT done with alignOrigin: every motionPath init re-derives
     xPercent/yPercent from it, and the resting `set` races with the travel
     `fromTo`, leaving some slots at xPercent 0. xPercent/yPercent are set
     once in buildTimeline instead. */
  function motion(p, end = p) {
    return { path: `#${id}`, start: p, end, autoRotate: true };
  }

  function buildTimeline() {
    const { gsap } = window;

    tl?.kill();
    layout();

    for (const it of items) {
      if (hasMP) {
        /* centre once, up front — see motion() */
        gsap.set(it.slot, { xPercent: -50, yPercent: -50 });
        gsap.set(it.slot, { motionPath: motion(it.p) });
      } else {
        gsap.set(it.slot, { xPercent: -50, yPercent: -50, rotation: it.angle });
      }
      gsap.set(it.glyph, { opacity: 0 });
    }
    gsap.set(mark, { opacity: 0 });

    const t = gsap.timeline({ paused: true, onComplete: finish });

    t.fromTo(mark,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: o.markDur, ease: "power2.out" }, 0.05);

    items.forEach((it, i) => {
      const at = o.lettersDelay + i * o.stagger;

      if (hasMP) {
        t.fromTo(it.slot,
          { motionPath: motion(it.p - TRAVEL) },
          {
            motionPath: motion(it.p - TRAVEL, it.p),
            duration: TRAVEL_DUR,
            ease: TRAVEL_EASE
          }, at);
      }

      t.fromTo(it.glyph,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, at);
    });

    /* the ring settles exactly as the last glyph lands */
    t.fromTo(ring,
      { rotation: RING_SPIN },
      { rotation: 0, duration: t.duration(), ease: RING_EASE }, 0);

    tl = t;
    if (resolved) { tl.progress(1); el.classList.remove("smi--armed"); }
    else if (wantPlay) { wantPlay = false; play(); }
  }

  /* If nothing has advanced shortly after starting, the ticker is stalled
     (throttled/backgrounded frame) — show the finished lockup rather than
     an empty box. */
  function watchdog() {
    clearTimeout(wd);
    wd = setTimeout(() => {
      if (tl && !resolved && tl.progress() === 0) skipToEnd();
    }, 700);
  }

  function play() {
    if (played) return;
    if (!tl) { wantPlay = true; return; }

    /* A hidden document gets no requestAnimationFrame, so GSAP cannot tick.
       Show the resting lockup now and run the intro once we're visible. */
    if (document.hidden) {
      skipToEnd();
      if (!visCtl) {
        visCtl = new AbortController();
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) return;
          visCtl.abort();
          visCtl = null;
          replay();
        }, { signal: visCtl.signal });
      }
      return;
    }

    played = true;
    el.classList.remove("smi--armed");
    tl.play(0);
    watchdog();
  }

  function replay() {
    if (!tl) return;
    resolved = false;
    played = false;
    el.classList.remove("smi--static");
    play();
  }

  /* Jump straight to the resting lockup, without playing. */
  function skipToEnd() {
    resolved = true;
    played = true;
    el.classList.remove("smi--armed");
    el.classList.add("smi--static");
    tl?.progress(1);
    finish();
  }

  /* Idempotent: the lockup is at rest and legible. */
  function finish() {
    if (complete) return;
    complete = true;
    clearTimeout(wd);

    /* the resting lockup is what people actually look at — make sure it was
       drawn against the box's final size */
    if (tl) settle();
    doneRes(api);
  }

  /* Suspend all self-driven resizing. Used when an external animation (a GSAP
     Flip transform) takes over the element's size: a rebuild racing that
     transform shows one frame of mismatched ring radius. The observers stay
     connected — refresh() simply no-ops — so there is no teardown to undo, and
     nothing ever unfreezes it (see anim.js for why that has to stay true). */
  function freeze() {
    frozen = true;
    return api;
  }

  /* Re-measure and rebuild, but only if the box actually changed size.
     Playback position is preserved so a mid-animation resize doesn't jump. */
  function refresh() {
    if (frozen || !tl) return;
    const size = Math.round(el.getBoundingClientRect().width) || 520;
    if (size === boxSize) return;

    const wasPlayed = played;
    const wasActive = tl.isActive();
    const progress = tl.progress();

    buildTimeline();               // handles the resolved case itself

    if (!resolved && wasPlayed) {
      played = true;
      el.classList.remove("smi--armed");
      tl.progress(progress);
      if (wasActive) tl.play();
    }
  }

  /* The box is rarely final at init: responsive units, webfont swaps, deferred
     module execution and the host's own layout can all resize it after we have
     measured. A ResizeObserver alone has proved unreliable here (its callback
     can land before the box settles and then never fire again), so re-measure
     on a short ladder. refresh() no-ops when the size is unchanged, so this is
     a handful of cheap reads. */
  function settle() {
    settleT?.forEach(clearTimeout);
    settleT = SETTLE_LADDER.map(ms => setTimeout(refresh, ms));
    requestAnimationFrame(() => requestAnimationFrame(refresh));
  }

  function bind() {
    refresh();   // the box may already differ from the first measurement

    /* The path is generated in px, so it must follow the ELEMENT's size.
       A window resize listener isn't enough on its own: responsive units like
       min(74vmin,560px) can resolve to a new value as fonts and containers
       settle, with no resize event ever firing. */
    let t;
    const onChange = () => {
      refresh();               // act on the size we can see right now
      clearTimeout(t);         // and again once the run of changes stops
      t = setTimeout(refresh, 120);
    };

    if ("ResizeObserver" in window) new ResizeObserver(onChange).observe(el);

    /* Always listen for window resizes too, never as a fallback: in some
       embedded/sandboxed contexts the ResizeObserver callback is simply never
       delivered, which would otherwise leave the ring with no resize handling
       at all. settle() reruns the ladder so orientation changes and animated
       layout shifts are caught as they come to rest. refresh() no-ops on an
       unchanged size, so the overlap costs nothing. */
    window.addEventListener("resize", () => { onChange(); settle(); });
    window.screen?.orientation?.addEventListener("change", settle);

    /* keep measuring until the box stops moving after first paint */
    settle();

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      skipToEnd();
      return;
    }

    if (o.replayOnClick) {
      el.style.cursor = "pointer";
      el.addEventListener("click", replay);
    }

    /* Play straight away when the lockup is already on screen. Relying on
       IntersectionObserver alone is fragile inside scaled/embedded frames,
       where it can fail to report the element as intersecting. */
    if (inView(el)) { play(); return; }

    if (!("IntersectionObserver" in window)) { play(); return; }

    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        play();
        io.disconnect();
      }
    }, { threshold: o.threshold });

    io.observe(el);

    /* safety net: if the observer never fires but the lockup has scrolled
       into view, play anyway */
    const guard = setInterval(() => {
      if (played) { clearInterval(guard); return; }
      if (inView(el)) { play(); io.disconnect(); clearInterval(guard); }
    }, 400);
  }

  /* Everything the outside needs. Declared before the start-up sequence below,
     which can settle `done` synchronously when GSAP is missing. */
  const api = { el, done, freeze };

  if (hasMP) window.gsap.registerPlugin(window.MotionPathPlugin);

  el.classList.add("smi--armed");
  build();

  if (!window.gsap) { skipToEnd(); return api; }
  if (hasMP) el.classList.add("smi--mp");

  /* font metrics decide the type size, so wait for the webfont */
  const start = () => { buildTimeline(); bind(); };
  if (document.fonts?.ready) document.fonts.ready.then(start);
  else start();

  return api;
}
