import './modal.js';
import './theme.js';
import './newsletter.js';

const { lucide, gsap } = window;

// Optional-chained because lucide comes from a CDN: if that request is blocked or fails,
// window.lucide is undefined and an unguarded call throws, aborting the rest of this module
// body — including whatever a project has wired up below. Missing icons should cost the icons.
lucide?.createIcons();

// Project-specific entrance animations / canvas backgrounds (GSAP, particles, etc.) are
// bespoke per client, kept out of starter/assets/ (see starter/custom/README.md) so a
// starter update never has to distinguish this project's code from its own.

// anim.js owns only the intro-logo's own lifecycle (init/freeze/fit); revealing the rest of
// the page afterwards is this project's own layout, so it's orchestrated from here instead.
import { settled } from '../../custom/js/anim.js';

const reveal = document.querySelectorAll('.page > .divider, .page > .newsletter, .page > .footer');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

settled.then(() => {
    // Reduced motion, or no GSAP at all because its CDN is unreachable. Writing the style
    // directly rather than via gsap.set is what makes the second case work.
    if (reduceMotion || !gsap) {
        reveal.forEach((el) => { el.style.opacity = '1'; });
        return;
    }
    gsap.to(reveal, { opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power1.out' });
});
