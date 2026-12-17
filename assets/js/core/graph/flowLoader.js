import { store } from '../store.js';
import { NODE_H, NODE_W, clampZoom } from '../constants.js';
import { uid } from '../../utils/id.js';
import { NODE_TYPES, createNodeConfig, normalizeNodeConfig } from '../../nodes/registry.js';
import { wouldCreateCycle } from './utils.js';
import { validateFlow } from './validation.js';

const now = () => new Date().toISOString();

function normalizeImportedNode(node, index, nodeIds) {
  if (!node || typeof node !== 'object' || !NODE_TYPES[node.tipo]) {
    throw new Error(`tipo de nodo inválido en posición ${index + 1}`);
  }
  if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) {
    throw new Error(`posición inválida en el nodo ${node.id || index + 1}`);
  }

  const definition = NODE_TYPES[node.tipo];
  const timestamp = now();
  const id = typeof node.id === 'string' && node.id ? node.id : uid('nodo');
  if (nodeIds.has(id)) throw new Error(`ID de nodo duplicado: ${id}`);
  nodeIds.add(id);

  return {
    id,
    titulo: definition.label,
    categoria: definition.categoria,
    fecha_creado: timestamp,
    fecha_modificado: timestamp,
    es_inicio: node.es_inicio === true,
    es_final: node.es_final === true,
    ancho: NODE_W,
    alto: NODE_H,
    ...node,
    id,
    categoria: definition.categoria,
    es_inicio: node.es_inicio === true,
    es_final: node.es_final === true,
    config: normalizeNodeConfig(node.tipo, node.config || createNodeConfig(node.tipo)),
  };
}

function normalizeImportedEdges(sourceEdges, nodes) {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edgeIds = new Set();
  const outgoing = new Set();
  const edges = sourceEdges.map((edge, index) => {
    if (!edge || !edge.from || !edge.to ||
      !nodeById.has(edge.from.node) || !nodeById.has(edge.to.node)) {
      throw new Error(`conexión inválida en posición ${index + 1}`);
    }
    const id = typeof edge.id === 'string' && edge.id ? edge.id : uid('e');
    if (edgeIds.has(id)) throw new Error(`ID de conexión duplicado: ${id}`);
    edgeIds.add(id);
    if (edge.from.node === edge.to.node) throw new Error(`auto-conexión no permitida: ${id}`);

    const source = nodeById.get(edge.from.node);
    const port = Number(edge.from.port);
    const outputs = NODE_TYPES[source.tipo].salidas(source.config);
    if (!Number.isInteger(port) || port < 0 || port >= outputs.length) {
      throw new Error(`puerto de salida inválido en la conexión ${id}`);
    }
    const sourceSocket = `${edge.from.node}:${port}`;
    if (outgoing.has(sourceSocket)) {
      throw new Error(`más de una conexión desde el puerto ${port} del nodo ${edge.from.node}`);
    }
    outgoing.add(sourceSocket);

    return {
      id,
      from: { node: edge.from.node, port: String(port) },
      to: { node: edge.to.node },
    };
  });

  for (const edge of edges) {
    const withoutCurrent = edges.filter((item) => item.id !== edge.id);
    if (wouldCreateCycle(withoutCurrent, edge.from.node, edge.to.node)) {
      throw new Error(`ciclo detectado en la conexión ${edge.id}`);
    }
  }
  return edges;
}

function normalizeView(view = {}) {
  return {
    x: Number.isFinite(view.x) ? view.x : 0,
    y: Number.isFinite(view.y) ? view.y : 0,
    zoom: Number.isFinite(view.zoom) ? clampZoom(view.zoom) : 1,
  };
}

export function loadFlow(flow) {
  if (!flow || !Array.isArray(flow.nodes) || !Array.isArray(flow.edges)) {
    throw new Error('faltan nodes o edges');
  }

  const nodeIds = new Set();
  const nodes = flow.nodes.map((node, index) => normalizeImportedNode(node, index, nodeIds));
  const edges = normalizeImportedEdges(flow.edges, nodes);
  store.set({
    nodes,
    edges,
    view: normalizeView(flow.view || {}),
    variablesExternas: flow.variablesExternas ?? [],
    selected: null,
    dirty: false,
  });
  return validateFlow(store.get());
}
