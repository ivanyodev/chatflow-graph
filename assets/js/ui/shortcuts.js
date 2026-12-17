import { store } from '../core/store.js';
import { removeNode, removeEdge } from '../core/actions.js';

export function initShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    const sel = store.get().selected;
    if (!sel || !['Delete', 'Backspace'].includes(e.key)) return;
    sel.kind === 'node' ? removeNode(sel.id) : removeEdge(sel.id);
  });
}
