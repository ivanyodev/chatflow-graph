import { $ } from '../utils/dom.js';
import { store } from '../core/store.js';
import { zoomAt, setView, fitView } from '../core/actions.js';

export function initZoomControls() {
  const canvas = $('#canvas');
  $('.zoom').addEventListener('click', (e) => {
    const a = e.target.closest('[data-zoom]')?.dataset.zoom;
    const cx = canvas.clientWidth / 2, cy = canvas.clientHeight / 2;
    if (a === 'in') zoomAt(1.2, cx, cy);
    if (a === 'out') zoomAt(1 / 1.2, cx, cy);
    if (a === 'reset') setView({ x: 0, y: 0, zoom: 1 });
    if (a === 'fit') fitView(canvas.clientWidth, canvas.clientHeight);
  });
  const update = (s) => document.querySelectorAll('.js-zoom-level')
    .forEach((n) => { n.textContent = `${Math.round(s.view.zoom * 100)}%`; });
  store.subscribe(update); update(store.get());
}
