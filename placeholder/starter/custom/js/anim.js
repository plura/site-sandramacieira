import { initIntro } from '../components/intro-logo/sm-intro.js';

// The GSAP scripts come from a CDN, so treat them as optional. Without them the component
// already degrades to a static lockup on its own, and the only thing this file adds — the Flip
// handoff to the resting spot — is skipped rather than throwing and taking all of main.js
// (icons, theme toggle, modal, both forms) down with it.
const { gsap, Flip } = window;
const canFlip = !!(gsap && Flip);
if (canFlip) gsap.registerPlugin(Flip);

const smi = document.querySelector('.smi');
const smiRest = document.querySelector('.smi-rest');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = initIntro('.smi');

/**
 * Resolves once the intro has fully settled into its resting spot — letters revealed, then
 * frozen and Flip-fit into place. What happens next (revealing the rest of the page) is this
 * project's own layout concern, not the component's, so main.js awaits this instead of it
 * living here. Resolves without the fit when GSAP is missing, so the reveal still runs.
 */
export const settled = intro.done.then(() => canFlip && new Promise((resolve) => {
    // Stays frozen for good after this — Flip.fit() leaves its transform on .smi permanently,
    // and refresh() measures getBoundingClientRect() (which reflects that transform), so
    // unfreezing here would make it mistake the visually-scaled-down size for a real resize and
    // rebuild the ring a second time, inside an element still carrying the first scale-down.
    intro.freeze();

    if (reduceMotion) {
        Flip.fit(smi, smiRest, { scale: true });
        resolve();
        return;
    }

    Flip.fit(smi, smiRest, {
        scale: true,
        duration: 0.9,
        ease: 'power2.inOut',
        onComplete: resolve
    });
}));
