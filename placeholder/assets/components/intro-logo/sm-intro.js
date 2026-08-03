/* ==========================================================================
   Sandra Macieira — logo intro

   ES module. Requires: gsap 3.x (classic UMD script, loaded first).
   Optional: MotionPathPlugin — when present, letters are placed on and travel
             along a real SVG circle path (the tangent supplies each letter's
             angle, including the inverted text along the bottom). Without it
             the component falls back to trigonometric placement.

   Markup:
     <div class="smi" data-sm-intro>
       <img class="smi__mark" src="assets/skull.png" alt="">
     </div>

   Options via data-attributes (data-style="orbit") or SMIntro.init(el, {...}).
   Nothing self-initialises. See README.md.
   ========================================================================== */

let uid = 0;

/* Geometry measured off the original artwork (519px canvas), expressed as
   ratios of the lockup so it holds at any size. */
const CAP_CENTRE_RATIO = 0.3761;   // radius to the centre of the capitals
/* Type size and the cap-centring shift live in the stylesheet as
   --smi-font-size / --smi-arm-shift, calibrated for Playfair. */

const DEFAULTS = {
  /* Even distribution (default): one slot per character of `text`, including
     spaces, spread over the full 360deg so the ring always closes cleanly.
     33 characters -> 10.909deg per slot. */
  text: "SANDRA MACIEIRA \u00b7 ILLUSTRATION \u00b7 ",
  distribute: "even",       // "even" | "measured"
  rotate: null,             // null = auto-centre the first word group at 12 o'clock

  /* Used only when distribute: "measured" — the original's hand-set spacing */
  top: "SANDRA MACIEIRA",
  bottom: "ILLUSTRATION",
  topCentre: 359,
  topSpan: 156.5,
  bottomCentre: 184.1,
  bottomSpan: 132.4,
  dotA: 96.3,
  dotB: 264.1,

  style: "arc",             // rise | arc | orbit | cascade | unspool
  stagger: 0.055,
  lettersDelay: 0.45,
  markDur: 0.9,

  autoplay: true,
  threshold: 0.4,
  replayOnClick: false
};

const circlePath = (c, r) =>
  `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${r} ${r} 0 0 1 ${c} ${c - r} Z`;

const isDot = (ch) => ch === "\u00b7" || ch === "\u2022" || ch === ".";

/* One slot per character, evenly spread over the whole circle. */
function evenLayout(text, rotate) {
  const chars = [...text];
  const step = 360 / chars.length;

  /* auto-rotate so the run before the first separator is centred at 12 o'clock */
  let base;
  if (rotate === null || rotate === undefined) {
    const first = chars.findIndex(isDot);
    const mid = first > 1 ? (first - 2) / 2 : (chars.length - 1) / 2;
    base = -mid * step;
  } else {
    base = rotate;
  }

  return chars.map((ch, i) => ({
    char: isDot(ch) ? "" : ch,
    dot: isDot(ch),
    angle: base + i * step
  }));
}

/* Lay a string along an arc. Spaces stay as spacing-only slots. */
function arcLayout(text, centre, span) {
  const chars = [...text];
  const step = chars.length > 1 ? span / (chars.length - 1) : 0;
  const start = centre - span / 2;
  return chars.map((ch, i) => ({ char: ch, angle: start + step * i }));
}

/* ---------- letter choreographies --------------------------------------- */

const STYLES = {
  /* swells up in place */
  rise: {
    glyph: (tl, it, at) => tl.fromTo(it.glyph,
      { opacity: 0, y: it.rise, scale: 0.84 },
      { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: "power2.out" }, at)
  },

  /* slides a short way around the ring into its slot */
  arc: {
    travel: 24 / 360, dur: 0.75, ease: "power3.out",
    glyph: (tl, it, at) => tl.fromTo(it.glyph,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, at)
  },

  /* streams a quarter turn around the ring — the MotionPath showpiece */
  orbit: {
    travel: 0.25, dur: 1.15, ease: "power3.out",
    glyph: (tl, it, at) => tl.fromTo(it.glyph,
      { opacity: 0, scale: 0.72 },
      { opacity: 1, scale: 1, duration: 0.55, ease: "power2.out" }, at)
  },

  /* drops inward from outside the ring and settles with a nudge */
  cascade: {
    glyph: (tl, it, at) => tl.fromTo(it.glyph,
      { opacity: 0, y: -it.rise * 2.1, scale: 1.06 },
      { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(2.2)" }, at)
  },

  /* the whole ring arrives spinning and sheds letters as it slows */
  unspool: {
    staggerScale: 0.55,
    glyph: (tl, it, at) => tl.fromTo(it.glyph,
      { opacity: 0, scale: 0.7 },
      { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, at)
  }
};

const RING = {
  rise:    { spin: -14, ease: "power3.out" },
  arc:     { spin: -10, ease: "power3.out" },
  orbit:   { spin: -8,  ease: "power3.out" },
  cascade: { spin: -12, ease: "power3.out" },
  unspool: { spin: -68, ease: "power4.out" }
};

const SETTLE_LADDER = [0, 60, 150, 300, 600, 1000, 1600];   // ms after init

function inView(el) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;
  return r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw;
}

/* ---------- component --------------------------------------------------- */

class Intro {
  constructor(el, options) {
    this.el = el;
    this.opts = options;
    this.items = [];
    this.id = `smi-path-${++uid}`;
    this.complete = false;

    /* Completion handle. Settles on the FIRST finish, whether that came from
       the timeline ending, a reduced-motion / no-GSAP fallback, or the
       stalled-ticker watchdog — so site code has one thing to await that is
       guaranteed to fire. `replay()` does not un-settle it. */
    this._doneCbs = [];
    const { promise, resolve } = Promise.withResolvers();
    this.done = promise;
    this._doneRes = resolve;

    this.hasMP = !!(window.gsap && window.MotionPathPlugin);
    if (this.hasMP) window.gsap.registerPlugin(window.MotionPathPlugin);

    this.el.classList.add("smi--armed");
    this.build();

    if (!window.gsap) { this.resolve(); return; }
    if (this.hasMP) this.el.classList.add("smi--mp");

    /* font metrics decide the type size, so wait for the webfont */
    const start = () => { this.buildTimeline(); this.bind(); };
    if (document.fonts?.ready) document.fonts.ready.then(start);
    else start();
  }

  build() {
    const o = this.opts;
    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "smi__path");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("id", this.id);
    svg.append(path);
    this.svg = svg;
    this.path = path;

    const ring = document.createElement("div");
    ring.className = "smi__ring";

    const slots = o.distribute === "even"
      ? evenLayout(o.text, o.rotate)
      : [
          ...arcLayout(o.top, o.topCentre, o.topSpan),
          { dot: true, angle: o.dotA },
          ...arcLayout(o.bottom, o.bottomCentre, o.bottomSpan),
          { dot: true, angle: o.dotB }
        ];

    for (const slot of slots) {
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

      this.items.push({
        slot: wrap, arm, glyph,
        angle: slot.angle,
        p: ((slot.angle % 360) + 360) % 360 / 360,
        dot: !!slot.dot
      });
    }

    this.el.prepend(svg, ring);
    this.ring = ring;
    this.mark = this.el.querySelector(".smi__mark");

    if (!this.el.getAttribute("aria-label")) {
      this.el.setAttribute("role", "img");
      this.el.setAttribute("aria-label",
        o.distribute === "even"
          ? o.text.replace(/\s+/g, " ").trim()
          : `${o.top} \u2014 ${o.bottom}`);
    }
  }

  /* Path in 1:1 px units with the lockup, so MotionPath needs no conversion. */
  layout() {
    const size = Math.round(this.el.getBoundingClientRect().width) || 520;
    if (size === this._size) return false;
    this._size = size;
    this.svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    this.path.setAttribute("d", circlePath(size / 2, size * CAP_CENTRE_RATIO));
    /* MotionPathPlugin caches the parsed path on the node — changing `d`
       alone would silently reuse the previous size's geometry */
    this.path._gsRawPath = null;
    return true;
  }

  /* Place a glyph at progress `p`. The path tangent supplies its angle.
     Centring is NOT done with alignOrigin: every motionPath init re-derives
     xPercent/yPercent from it, and the resting `set` races with the travel
     `fromTo`, leaving some slots at xPercent 0. xPercent/yPercent are set
     once in buildTimeline instead. */
  motion(p, end = p) {
    return { path: `#${this.id}`, start: p, end, autoRotate: true };
  }

  buildTimeline() {
    const o = this.opts;
    const { gsap } = window;

    this.tl?.kill();
    this.layout();

    const name = STYLES[o.style] ? o.style : "arc";
    const style = STYLES[name];
    const ringCfg = RING[name];
    const rise = this._size * 0.032;

    for (const it of this.items) {
      it.rise = rise;
      if (this.hasMP) {
        /* centre once, up front — see motion() */
        gsap.set(it.slot, { xPercent: -50, yPercent: -50 });
        gsap.set(it.slot, { motionPath: this.motion(it.p) });
      } else {
        gsap.set(it.slot, { xPercent: -50, yPercent: -50, rotation: it.angle });
      }
      gsap.set(it.glyph, { opacity: 0 });
    }
    gsap.set(this.mark, { opacity: 0 });

    const stagger = o.stagger * (style.staggerScale ?? 1);
    const tl = gsap.timeline({ paused: true, onComplete: () => this.finish() });

    tl.fromTo(this.mark,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: o.markDur, ease: "power2.out" }, 0.05);

    this.items.forEach((it, i) => {
      const at = o.lettersDelay + i * stagger;

      if (this.hasMP && style.travel) {
        tl.fromTo(it.slot,
          { motionPath: this.motion(it.p - style.travel) },
          {
            motionPath: this.motion(it.p - style.travel, it.p),
            duration: style.dur,
            ease: style.ease
          }, at);
      }

      style.glyph(tl, it, at);
    });

    /* the ring settles exactly as the last glyph lands */
    tl.fromTo(this.ring,
      { rotation: ringCfg.spin },
      { rotation: 0, duration: tl.duration(), ease: ringCfg.ease }, 0);

    this.tl = tl;
    if (this._resolved) { tl.progress(1); this.el.classList.remove("smi--armed"); }
    else if (this.wantPlay) { this.wantPlay = false; this.play(); }
    return tl;
  }

  /* If nothing has advanced shortly after starting, the ticker is stalled
     (throttled/backgrounded frame) — show the finished lockup rather than
     an empty box. */
  watchdog() {
    clearTimeout(this._wd);
    this._wd = setTimeout(() => {
      if (this.tl && !this._resolved && this.tl.progress() === 0) this.resolve();
    }, 700);
  }

  play() {
    if (this.played) return;
    if (!this.tl) { this.wantPlay = true; return; }

    /* A hidden document gets no requestAnimationFrame, so GSAP cannot tick.
       Show the resting lockup now and run the intro once we're visible. */
    if (document.hidden) {
      this.resolve();
      if (!this._visCtl) {
        this._visCtl = new AbortController();
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) return;
          this._visCtl.abort();
          this._visCtl = null;
          this.replay();
        }, { signal: this._visCtl.signal });
      }
      return;
    }

    this.played = true;
    this.el.classList.remove("smi--armed");
    this.tl.play(0);
    this.watchdog();
  }

  replay() {
    if (!this.tl) return;
    this._resolved = false;
    this.played = false;
    this.el.classList.remove("smi--static");
    this.play();
  }

  setStyle(name) {
    if (!STYLES[name]) return;
    this.opts.style = name;
    this.buildTimeline();
    this.replay();
  }

  resolve() {
    this._resolved = true;
    this.played = true;
    this.el.classList.remove("smi--armed");
    this.el.classList.add("smi--static");
    this.tl?.progress(1);
    this.finish();
  }

  /* Idempotent: the lockup is at rest and legible. */
  finish() {
    if (this.complete) return;
    this.complete = true;
    clearTimeout(this._wd);

    /* the resting lockup is what people actually look at — make sure it was
       drawn against the box's final size */
    if (this.tl) this.settle();
    this._doneRes(this);

    const cbs = this._doneCbs;
    this._doneCbs = [];
    for (const fn of cbs) fn(this);

    this.el.dispatchEvent(new CustomEvent("sm-intro:done", {
      bubbles: true, detail: { intro: this }
    }));
  }

  /* Callback form. Fires immediately if the intro already finished. */
  onDone(fn) {
    if (this.complete) fn(this);
    else this._doneCbs.push(fn);
    return this;
  }

  /* Re-measure and rebuild, but only if the box actually changed size.
     Playback position is preserved so a mid-animation resize doesn't jump. */
  /* Suspend all self-driven resizing. Used when an external animation (e.g. a
     GSAP Flip transform) takes over the element's size: a rebuild racing that
     transform shows one frame of mismatched ring radius. The observers stay
     connected — refresh() simply no-ops — so there is no teardown to undo. */
  freeze() {
    this._frozen = true;
    return this;
  }

  /* Resume, and re-measure once in case the box really did change while frozen
     (a window resize mid-handoff, say). */
  unfreeze() {
    this._frozen = false;
    this.refresh();
    return this;
  }

  refresh() {
    if (this._frozen) return;
    if (!this.tl) return;
    const size = Math.round(this.el.getBoundingClientRect().width) || 520;
    if (size === this._size) return;

    const wasPlayed = this.played;
    const wasActive = this.tl.isActive();
    const progress = this.tl.progress();

    this.buildTimeline();               // handles the resolved case itself

    if (!this._resolved && wasPlayed) {
      this.played = true;
      this.el.classList.remove("smi--armed");
      this.tl.progress(progress);
      if (wasActive) this.tl.play();
    }
  }

  /* The box is rarely final at init: responsive units, webfont swaps, deferred
     module execution and the host's own layout can all resize it after we have
     measured. A ResizeObserver alone has proved unreliable here (its callback
     can land before the box settles and then never fire again), so re-measure
     on a short ladder. refresh() no-ops when the size is unchanged, so this is
     a handful of cheap reads. */
  settle() {
    this._settleT?.forEach(clearTimeout);
    this._settleT = SETTLE_LADDER.map(ms => setTimeout(() => this.refresh(), ms));
    requestAnimationFrame(() => requestAnimationFrame(() => this.refresh()));
  }

  bind() {
    this.refresh();   // the box may already differ from the first measurement

    /* The path is generated in px, so it must follow the ELEMENT's size.
       A window resize listener isn't enough on its own: responsive units like
       min(74vmin,560px) can resolve to a new value as fonts and containers
       settle, with no resize event ever firing. */
    let t;
    const onChange = () => {
      this.refresh();          // act on the size we can see right now
      clearTimeout(t);         // and again once the run of changes stops
      t = setTimeout(() => this.refresh(), 120);
    };

    if ("ResizeObserver" in window) {
      this._ro = new ResizeObserver(onChange);
      this._ro.observe(this.el);
    }

    /* Always listen for window resizes too, never as a fallback: in some
       embedded/sandboxed contexts the ResizeObserver callback is simply never
       delivered, which would otherwise leave the ring with no resize handling
       at all. settle() reruns the ladder so orientation changes and animated
       layout shifts are caught as they come to rest. refresh() no-ops on an
       unchanged size, so the overlap costs nothing. */
    window.addEventListener("resize", () => { onChange(); this.settle(); });
    window.screen?.orientation?.addEventListener("change", () => this.settle());

    /* keep measuring until the box stops moving after first paint */
    this.settle();

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      this.resolve();
      return;
    }

    if (this.opts.replayOnClick) {
      this.el.style.cursor = "pointer";
      this.el.addEventListener("click", () => this.replay());
    }

    if (!this.opts.autoplay) return;

    /* Play straight away when the lockup is already on screen. Relying on
       IntersectionObserver alone is fragile inside scaled/embedded frames,
       where it can fail to report the element as intersecting. */
    if (inView(this.el)) { this.play(); return; }

    if (!("IntersectionObserver" in window)) { this.play(); return; }

    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        this.play();
        io.disconnect();
      }
    }, { threshold: this.opts.threshold });

    io.observe(this.el);

    /* safety net: if the observer never fires but the lockup has scrolled
       into view, play anyway */
    const guard = setInterval(() => {
      if (this.played) { clearInterval(guard); return; }
      if (inView(this.el)) { this.play(); io.disconnect(); clearInterval(guard); }
    }, 400);
  }
}

/* ---------- options ----------------------------------------------------- */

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

const SMIntro = {
  styles: Object.keys(STYLES),

  init(target, options) {
    let nodes;
    if (typeof target === "string") nodes = document.querySelectorAll(target);
    else if (target?.nodeType === 1) nodes = [target];
    else nodes = document.querySelectorAll("[data-sm-intro]");

    const made = [...nodes].map(el =>
      el.smIntro ??= new Intro(el, { ...readOptions(el), ...options }));

    return made.length === 1 ? made[0] : made;
  }
};

/* Mirrored onto the window so the file also works when loaded as a classic
   <script> (the design-preview host does). Nothing self-initialises — the
   caller decides when, and on what. */
window.SMIntro = SMIntro;

export default SMIntro;
