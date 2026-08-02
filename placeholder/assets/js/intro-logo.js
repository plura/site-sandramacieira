import SMIntro from '../components/intro-logo/sm-intro.js';

const intro = SMIntro.init('.smi');

intro.done.then(() => {
    document.body.classList.add('intro-done');
    // your site's reveal goes here
});
