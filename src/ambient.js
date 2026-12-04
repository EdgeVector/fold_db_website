import { createFerrofluid } from './lib/ferrofluid';

// The guide and legal documents share the surface without loading React,
// remote fonts, analytics, or anything that talks to a database.
const canvas = document.querySelector('.ambient-fluid canvas');
const toggle = document.querySelector('.ambient-toggle');
let surface;
function start() {
  if (!canvas || surface) return;
  canvas.parentElement.dataset.fluidSection = location.pathname.split('/')[1] || 'home';
  surface = createFerrofluid(canvas, (playing, reduced) => {
    toggle.hidden = reduced;
    toggle.textContent = playing ? 'Pause background' : 'Play background';
  }, () => { toggle.hidden = true; }, { ambient: true });
}
toggle?.addEventListener('click', () => surface?.toggle());
window.addEventListener('pagehide', () => { surface?.dispose(); surface = null; });
window.addEventListener('pageshow', start);
start();
