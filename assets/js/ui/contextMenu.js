import { $, el } from '../utils/dom.js';
import { select, removeNode, removeEdge } from '../core/actions.js';
import { openProperties } from './propertiesModal.js';

const menu = $('#ctx');
const hide = () => { menu.hidden = true; };

function item(label, fn, danger = false) {
  const b = el('button', { role: 'menuitem', class: danger ? 'is-danger' : '' }, label);
  b.addEventListener('click', () => { hide(); fn(); });
  return b;
}

function show(x, y, ...items) {
  menu.replaceChildren(...items);
  menu.hidden = false;
  const { width, height } = menu.getBoundingClientRect();
  menu.style.left = `${Math.min(x, innerWidth - width - 8)}px`;
  menu.style.top = `${Math.min(y, innerHeight - height - 8)}px`;
  menu.firstChild.focus();
}

export function initContextMenu() {
  $('#nodes').addEventListener('contextmenu', (e) => {
    const node = e.target.closest('.node');
    if (!node) return;
    e.preventDefault();
    select({ kind: 'node', id: node.dataset.id });
    show(e.clientX, e.clientY,
      item('Propiedades', () => openProperties(node.dataset.id)),
      item('Eliminar nodo', () => removeNode(node.dataset.id), true));
  });
  $('#edges').addEventListener('contextmenu', (e) => {
    const edge = e.target.closest('.edge-hit');
    if (!edge) return;
    e.preventDefault();
    e.stopPropagation();
    select({ kind: 'edge', id: edge.dataset.id });
    show(e.clientX, e.clientY,
      item('Eliminar conexión', () => removeEdge(edge.dataset.id), true));
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#ctx')) hide(); }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('wheel', hide, { passive: true });
}
