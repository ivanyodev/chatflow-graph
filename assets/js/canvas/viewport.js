import { $ } from '../utils/dom.js';
import { store } from '../core/store.js';
import { setView, zoomAt, addNode, select } from '../core/actions.js';

const canvas = $('#canvas'), world = $('#world');

function apply({ view: { x, y, zoom } }) {
  world.style.transform = `translate(${x}px,${y}px) scale(${zoom})`;
  canvas.style.backgroundSize = `${24 * zoom}px ${24 * zoom}px`;
  canvas.style.backgroundPosition = `${x}px ${y}px`;
}

export function initViewport() {
  store.subscribe(apply); apply(store.get());

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 1 || e.target.closest('.zoom, .node')) return;
    select(null);
    const { x, y } = store.get().view, sx = e.clientX, sy = e.clientY;
    canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-panning');
    const move = (ev) => setView({ x: x + ev.clientX - sx, y: y + ev.clientY - sy });
    const up = () => { canvas.classList.remove('is-panning');
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); };
    canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // Drop nativo desde la paleta
  canvas.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-flow-node');
    if (!type) return;
    const w = world.getBoundingClientRect(), z = store.get().view.zoom;
    addNode(type, (e.clientX - w.left) / z, (e.clientY - w.top) / z);
  });
}
