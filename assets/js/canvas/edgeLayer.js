import { $ } from '../utils/dom.js';
import { store } from '../core/store.js';
import { addEdge, getNavigationEdges, select } from '../core/actions.js';
import { analyzeVariableFlow } from '../core/variables.js';

const svg = $('#edges'), world = $('#world'), NS = 'http://www.w3.org/2000/svg';

/** Centro de un puerto en coordenadas del "mundo" (independiente de pan/zoom). */
function portPos(port, offsetY = 0) {
  const r = port.getBoundingClientRect(), w = world.getBoundingClientRect(), z = store.get().view.zoom;
  return {
    x: (r.left + r.width / 2 - w.left) / z,
    y: (r.top + r.height / 2 - w.top) / z + offsetY,
  };
}
const curve = (a, b) => { const d = Math.max(40, Math.abs(b.x - a.x) / 2);
  return `M${a.x},${a.y} C${a.x + d},${a.y} ${b.x - d},${b.y} ${b.x},${b.y}`; };
const path = (cls, d) => { const p = document.createElementNS(NS, 'path');
  p.setAttribute('class', cls); p.setAttribute('d', d); return p; };

let last = {};
function render(s) {
  if (s.nodes === last.nodes && s.edges === last.edges && s.selected === last.selected) return;
  last = s;
  const { edgeStatus } = analyzeVariableFlow(s);
  svg.replaceChildren();
  const navigationEdges = getNavigationEdges(s.nodes);
  const allEdges = [...s.edges, ...navigationEdges];
  const byTarget = new Map();
  for (const edge of allEdges) {
    const incoming = byTarget.get(edge.to.node) || [];
    incoming.push(edge);
    byTarget.set(edge.to.node, incoming);
  }
  for (const incoming of byTarget.values()) {
    incoming.sort((a, b) => a.id.localeCompare(b.id));
  }
  for (const e of allEdges) {
    const o = document.querySelector(`.port--out[data-node="${e.from.node}"][data-port="${e.from.port}"]`);
    const i = document.querySelector(`.port--in[data-node="${e.to.node}"]`);
    if (!o || !i) continue;
    const incoming = byTarget.get(e.to.node);
    const index = incoming.findIndex((edge) => edge.id === e.id);
    const offsetY = (index - (incoming.length - 1) / 2) * 10;
    const d = curve(portPos(o), portPos(i, offsetY));
    if (e.kind === 'navigation') {
      const navPath = path('edge edge--navigation', d);
      const title = document.createElementNS(NS, 'title');
      title.textContent = `Navegación: ${e.label}`;
      navPath.append(title);
      svg.append(navPath);
      continue;
    }
    const sel = s.selected?.kind === 'edge' && s.selected.id === e.id;
    const status = edgeStatus.get(e.id) === 'error' ? 'edge--error' : 'edge--valid';
    const hit = path('edge-hit', d); hit.dataset.id = e.id;
    svg.append(path(`edge ${status}${sel ? ' is-selected' : ''}`, d), hit);
  }
}

export function initEdgeLayer() {
  store.subscribe(render); render(store.get());

  svg.addEventListener('pointerdown', (e) => {
    const hit = e.target.closest('.edge-hit');
    if (hit) { e.stopPropagation(); select({ kind: 'edge', id: hit.dataset.id }); }
  });

  // Arrastrar desde un puerto de salida hasta un puerto de entrada
  $('#nodes').addEventListener('pointerdown', (e) => {
    const port = e.target.closest('.port--out');
    if (!port) return;
    e.stopPropagation(); e.preventDefault();
    const from = { node: port.dataset.node, port: port.dataset.port }, a = portPos(port);
    const tmp = path('edge edge--temp', ''); svg.append(tmp);
    const move = (ev) => { const w = world.getBoundingClientRect(), z = store.get().view.zoom;
      tmp.setAttribute('d', curve(a, { x: (ev.clientX - w.left) / z, y: (ev.clientY - w.top) / z })); };
    const up = (ev) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      tmp.remove();
      const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.port--in');
      if (target) addEdge(from, { node: target.dataset.node });
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  });
}
