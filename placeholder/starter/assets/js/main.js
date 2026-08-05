import './modal.js';
import './theme.js';
import './newsletter.js';

const { lucide } = window;

lucide.createIcons();

// Project-specific entrance animations / canvas backgrounds (GSAP, particles, etc.) are
// bespoke per client, kept out of starter/assets/ (see starter/custom/README.md) so a
// starter update never has to distinguish this project's code from its own.
import '../../custom/js/anim.js';
