import { store } from '../core/store.js';
import { validateFlow } from '../core/actions.js';

export function exportFlow(name) {
  const { nodes, edges, view, variablesExternas } = store.get();
  const validation = validateFlow({ nodes, edges, variablesExternas });
  if (validation.errors.length) {
    throw new Error(`Corrige los errores antes de exportar:\n${validation.errors.join('\n')}`);
  }
  const date = new Date();
  const flow = {
    schema: 'flowbuilder/1', name, exportedAt: date.toISOString(),
    nodes, edges, view, ...(variablesExternas.length ? { variablesExternas } : {}),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(flow, null, 2)], { type: 'application/json' }));
  const pad = (value) => String(value).padStart(2, '0');
  const filename = `export_${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}_${date.getTime()}.json`;
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  store.set({ dirty: false });
  return validation;
}
