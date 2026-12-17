import { $ } from '../utils/dom.js';
import { store } from '../core/store.js';
import { getNavigationEdges, loadFlow } from '../core/actions.js';
import { exportFlow } from '../utils/io.js';
import { toast } from './toast.js';

export function initTopbar() {
  const nodesEl = $('#metric-nodes'), edgesEl = $('#metric-edges');
  const saveStatus = $('#save-status');
  const update = (s) => {
    nodesEl.textContent = s.nodes.length;
    edgesEl.textContent = s.edges.length + getNavigationEdges(s.nodes).length;
    saveStatus.textContent = s.dirty ? 'Cambios sin guardar' : 'Sin cambios';
    saveStatus.classList.toggle('is-dirty', s.dirty);
  };
  store.subscribe(update); update(store.get());

  $('#btn-export').addEventListener('click', () => {
    try {
      const validation = exportFlow($('#flow-name').value.trim());
      toast(validation.warnings.length
        ? `Flujo exportado con ${validation.warnings.length} advertencias. Revisa las salidas sin conectar.`
        : 'Flujo exportado');
    } catch (error) {
      toast(error.message, true);
    }
  });

  $('#flow-name').addEventListener('input', () => store.set({ dirty: true }));
  window.addEventListener('beforeunload', (event) => {
    if (!store.get().dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  const input = $('#file-input');
  $('#btn-import').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files[0]; if (!file) return;
    try {
      const flow = JSON.parse(await file.text());
      const validation = loadFlow(flow);
      if (flow.name) $('#flow-name').value = flow.name;
      if (flow.schema && flow.schema !== 'flowbuilder/1') {
        validation.warnings.unshift(`El formato "${flow.schema}" no es reconocido.`);
      }
      const issues = [...validation.errors, ...validation.warnings];
      toast(issues.length
        ? `Flujo importado con ${validation.errors.length} errores y ${validation.warnings.length} advertencias.\n${issues.slice(0, 3).join('\n')}`
        : 'Flujo importado', validation.errors.length > 0);
    } catch (err) { toast(`No se pudo importar: ${err.message}`, true); }
    input.value = '';
  });
}
