import SMIntro from '../components/intro-logo/sm-intro.js';

const { gsap, Flip } = window;
gsap.registerPlugin(Flip);

const smi = document.querySelector('.smi');
const reveal = document.querySelectorAll('.page > *:not(.smi)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const intro = SMIntro.init('.smi');

intro.done.then(() => {
    if (reduceMotion) {
        smi.classList.remove('smi--intro');
        intro.refresh();
        gsap.set(reveal, { opacity: 1 });
        return;
    }

    const state = Flip.getState(smi);
    smi.classList.remove('smi--intro');
    // Force the component to re-measure/reposition its letters for the real resting box now,
    // synchronously — its own ResizeObserver would get there too, but only on the next tick,
    // which risks Flip's very first animated frame showing letters still placed for the old size.
    intro.refresh();

    Flip.from(state, {
        duration: 0.9,
        ease: 'power2.inOut',
        onComplete: () => {
            gsap.to(reveal, { opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power1.out' });
        }
    });
});
