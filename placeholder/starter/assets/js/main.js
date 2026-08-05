import './modal.js';
import './theme.js';
import './newsletter.js';

const { lucide, gsap } = window;

lucide.createIcons();

// Project-specific entrance animations / canvas backgrounds (GSAP, particles, etc.) are
// bespoke per client, kept out of starter/assets/ (see starter/custom/README.md) so a
// starter update never has to distinguish this project's code from its own.

// anim.js owns only the intro-logo's own lifecycle (init/freeze/fit); revealing the rest of
// the page afterwards is this project's own layout, so it's orchestrated from here instead.
import { settled } from '../../custom/js/anim.js';

const reveal = document.querySelectorAll('.page > .divider, .page > .newsletter, .page > .footer');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

settled.then(() => {
    if (reduceMotion) {
        gsap.set(reveal, { opacity: 1 });
        return;
    }
    gsap.to(reveal, { opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power1.out' });
});
