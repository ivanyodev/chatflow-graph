import { $, el } from '../utils/dom.js';
import { store } from '../core/store.js';
import { NODE_TYPES } from '../nodes/registry.js';
import { moveNode, removeNode, select } from '../core/actions.js';

const layer = $('#nodes'), empty = $('#empty'), els = new Map();
// Firma visual: si cambia, el elemento se reconstruye (la posición se aplica aparte).
const sig = (n) => [
  n.tipo, n.titulo, n.ancho, n.alto, n.es_inicio, n.es_final, JSON.stringify(n.config),
].join('|');

function build(n) {
  const def = NODE_TYPES[n.tipo];
  const outs = def.salidas(n.config).map((label, i) => {
      const navigation = n.tipo === 'menu' &&
        n.config.opciones?.[i]?.accion?.tipo === 'navegacion';
      const disabled = n.es_final;
      return el('div', {
        class: `node__out${navigation ? ' node__out--navigation' : ''}${disabled ? ' node__out--disabled' : ''}`,
      },
        label,
        navigation ? ' ↗' : '',
        el('i', {
          class: `port port--out${navigation ? ' port--navigation' : ''}${disabled ? ' port--disabled' : ''}`,
          'data-node': n.id,
          'data-port': String(i),
          title: disabled ? 'El nodo está marcado como final' :
            navigation ? 'Destino de navegación directa' : 'Conexión visual',
        }));
  });
  const badges = [
      ...(n.es_inicio ? [el('span', { class: 'node__badge node__badge--start' }, 'Inicio')] : []),
      ...(n.es_final ? [el('span', { class: 'node__badge node__badge--end' }, 'Final')] : []),
  ];
  const root = el('div', {
      class: `node${n.es_inicio ? ' node--start' : ''}${n.es_final ? ' node--end' : ''}`,
      'data-id': n.id,
      'data-category': n.categoria,
      style: `--accent:${def.color};width:${Math.max(160, n.ancho)}px;min-height:${n.alto}px` },
    el('i', { class: 'port port--in', 'data-node': n.id }),
    el('div', { class: 'node__head' },
      el('span', { class: 'material-symbols-outlined node__icon', 'aria-hidden': 'true' }, def.icon),
      el('strong', {}, n.titulo),
        ...badges,
      el('button', { class: 'node__del', 'aria-label': 'Eliminar nodo', title: 'Eliminar' },
        el('span', { class: 'material-symbols-outlined', 'aria-hidden': 'true' }, 'delete'))),
    el('div', { class: 'node__body' }, def.resumen(n.config) || def.desc),
    ...outs);
  $('.node__del', root).addEventListener('click', (e) => { e.stopPropagation(); removeNode(n.id); });
  return root;
}

function render(s) {
  const seen = new Set();
  for (const n of s.nodes) {
    seen.add(n.id);
    let rec = els.get(n.id);
    if (!rec || rec.sig !== sig(n)) {
      const e = build(n);
      rec ? rec.el.replaceWith(e) : layer.append(e);
      rec = { el: e, sig: sig(n) }; els.set(n.id, rec);
    }
    rec.el.style.transform = `translate(${n.x}px,${n.y}px)`;
    rec.el.classList.toggle('is-selected', s.selected?.kind === 'node' && s.selected.id === n.id);
  }
  for (const [id, rec] of els) if (!seen.has(id)) { rec.el.remove(); els.delete(id); }
  empty.hidden = s.nodes.length > 0;
}

export function initNodeLayer() {
  store.subscribe(render); render(store.get());

  layer.addEventListener('pointerdown', (e) => {
    const nodeEl = e.target.closest('.node');
    if (e.button !== 0 || !nodeEl || e.target.closest('.port, .node__del')) return;
    e.stopPropagation();
    const id = nodeEl.dataset.id, n = store.get().nodes.find((x) => x.id === id);
    select({ kind: 'node', id });
    const sx = e.clientX, sy = e.clientY, ox = n.x, oy = n.y;
    nodeEl.setPointerCapture(e.pointerId);
    const move = (ev) => { const z = store.get().view.zoom;
      moveNode(id, Math.round(ox + (ev.clientX - sx) / z), Math.round(oy + (ev.clientY - sy) / z)); };
    const up = () => { nodeEl.removeEventListener('pointermove', move); nodeEl.removeEventListener('pointerup', up); };
    nodeEl.addEventListener('pointermove', move); nodeEl.addEventListener('pointerup', up);
  });
}
