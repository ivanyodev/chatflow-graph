import { $, el } from '../utils/dom.js';
import { store } from '../core/store.js';
import { NODE_TYPES, createNodeConfig, validateNodeConfig } from '../nodes/registry.js';
import { updateNode, validateFlow } from '../core/actions.js';
import { analyzeVariableFlow } from '../core/variables.js';
import { field, group } from './properties/shared.js';
import { renderConfigEditor } from './properties/configEditor.js';

const dialog = $('#props');
const body = $('#props-body');
let nodeId = null;
const current = () => store.get().nodes.find((node) => node.id === nodeId);

function render() {
  const node = current();
  if (!node) return;
  const definition = NODE_TYPES[node.tipo];
  if (!definition) return;
  const setNode = (patch) => updateNode(node.id, patch);
  const numeric = (key, label) => field({ key, label, type: 'number' }, node[key],
    (value) => setNode({ [key]: value }));
  const configEditor = renderConfigEditor(node, render, current);
  body.replaceChildren(
    group('Metadatos',
      field({ key: 'id', label: 'ID', readonly: true }, node.id, () => {}),
      field({ key: 'titulo', label: 'Título' }, node.titulo, (value) => setNode({ titulo: value })),
      field({
        key: 'tipo', label: 'Tipo', type: 'select',
        options: Object.entries(NODE_TYPES).map(([type, typeDefinition]) => [type, typeDefinition.label]),
      }, node.tipo, (tipo) => {
        const next = NODE_TYPES[tipo];
        setNode({
          tipo,
          categoria: next.categoria,
          config: createNodeConfig(tipo),
          titulo: node.titulo === definition.label ? next.label : node.titulo,
        });
        render();
      }),
      field({ key: 'categoria', label: 'Categoría (definida por el tipo)', readonly: true },
        node.categoria, () => {}),
      field({ key: 'fecha_creado', label: 'Fecha creado', readonly: true }, node.fecha_creado, () => {}),
      field({ key: 'fecha_modificado', label: 'Fecha modificado', readonly: true },
        node.fecha_modificado, () => {})),
    group('Diseño',
      numeric('x', 'X'), numeric('y', 'Y'),
      numeric('ancho', 'Ancho'), numeric('alto', 'Alto'),
      field({ key: 'es_inicio', label: 'Nodo inicial del flujo', type: 'checkbox' },
        node.es_inicio, (value) => setNode({ es_inicio: value })),
      field({ key: 'es_final', label: 'Final intencional', type: 'checkbox' },
        node.es_final, (value) => setNode({ es_final: value }))),
    group(`Configuración · ${definition.label}`, ...configEditor),
    group('Validación del nodo', el('ul', { id: 'props-issues', class: 'issues' })),
    group('JSON del nodo', el('pre', { class: 'json', id: 'props-json' })));
  sync();
}

function sync() {
  const node = current();
  if (!node) return;
  body.querySelectorAll('[data-k]').forEach((control) => {
    if (control === document.activeElement) return;
    const value = control.dataset.scope === 'config'
      ? node.config[control.dataset.k]
      : node[control.dataset.k];
    if (control.type === 'checkbox') control.checked = Boolean(value);
    else if (value !== undefined) control.value = value ?? '';
  });
  const flow = store.get();
  const variableIssues = analyzeVariableFlow(flow).issuesByNode.get(node.id) || [];
  const validation = validateFlow(flow);
  const prefix = `${node.titulo}: `;
  const graphIssues = validation.errors
    .filter((issue) => issue.startsWith(prefix))
    .map((issue) => issue.slice(prefix.length));
  const warnings = validation.warnings
    .filter((issue) => issue.startsWith(prefix))
    .map((issue) => issue.slice(prefix.length));
  const issues = [...new Set([...validateNodeConfig(node), ...variableIssues, ...graphIssues])];
  const list = $('#props-issues');
  list.replaceChildren(
    ...issues.map((issue) => el('li', {}, issue)),
    ...warnings.map((issue) => el('li', { class: 'is-warning' }, issue)),
    ...(!issues.length && !warnings.length
      ? [el('li', { class: 'is-valid' }, 'La configuración básica del nodo es válida.')]
      : []));
  $('#props-json').textContent = JSON.stringify(node, null, 2);
}

export function openProperties(id) {
  nodeId = id;
  render();
  dialog.showModal();
}

export function initPropertiesModal() {
  store.subscribe(() => { if (dialog.open) sync(); });
  $('#props-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
