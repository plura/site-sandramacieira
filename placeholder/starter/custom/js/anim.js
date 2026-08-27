import { initIntro } from '../components/intro-logo/sm-intro.js';

const { gsap, Flip } = window;
gsap.registerPlugin(Flip);

const smi = document.querySelector('.smi');
const smiRest = document.querySelector('.smi-rest');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = initIntro('.smi');

/**
 * Resolves once the intro has fully settled into its resting spot — letters revealed, then
 * frozen and Flip-fit into place. What happens next (revealing the rest of the page) is this
 * project's own layout concern, not the component's, so main.js awaits this instead of it
 * living here.
 */
export const settled = intro.done.then(() => new Promise((resolve) => {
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
