import SMIntro from '../components/intro-logo/sm-intro.js';

const { gsap, Flip } = window;
gsap.registerPlugin(Flip);

const smi = document.querySelector('.smi');
const smiRest = document.querySelector('.smi-rest');
const reveal = document.querySelectorAll('.page > .divider, .page > .newsletter, .page > .footer');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = SMIntro.init('.smi');

intro.done.then(() => {
    // Stays frozen for good after this — Flip.fit() leaves its transform on .smi permanently,
    // and refresh() measures getBoundingClientRect() (which reflects that transform), so
    // unfreezing here would make it mistake the visually-scaled-down size for a real resize and
    // rebuild the ring a second time, inside an element still carrying the first scale-down.
    intro.freeze();

    if (reduceMotion) {
        Flip.fit(smi, smiRest, { scale: true });
        gsap.set(reveal, { opacity: 1 });
        return;
    }

    Flip.fit(smi, smiRest, {
        scale: true,
        duration: 0.9,
        ease: 'power2.inOut',
        onComplete: () => {
            gsap.to(reveal, { opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power1.out' });
        }
    });
});
