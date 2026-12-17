import { store } from '../store.js';
import { NODE_H, NODE_W } from '../constants.js';
import { uid } from '../../utils/id.js';
import { NODE_TYPES, createNodeConfig, normalizeNodeConfig } from '../../nodes/registry.js';
import { branchKeys, wouldCreateCycle } from './utils.js';

const now = () => new Date().toISOString();

export function addNode(tipo, x, y) {
  const definition = NODE_TYPES[tipo];
  if (!definition) return;
  const timestamp = now();
  const node = {
    id: uid('nodo'),
    categoria: definition.categoria,
    tipo,
    titulo: definition.label,
    fecha_creado: timestamp,
    fecha_modificado: timestamp,
    es_inicio: store.get().nodes.length === 0,
    es_final: false,
    x: Math.round(x),
    y: Math.round(y),
    ancho: NODE_W,
    alto: NODE_H,
    config: createNodeConfig(tipo),
  };
  store.set((state) => ({
    nodes: [...state.nodes, node],
    selected: { kind: 'node', id: node.id },
  }));
}

export const moveNode = (id, x, y) => updateNode(id, { x, y });

export function updateNode(id, patch) {
  store.set((state) => {
    const current = state.nodes.find((node) => node.id === id);
    if (!current) return {};

    const nodes = state.nodes.map((node) => {
      if (node.id !== id) {
        return patch.es_inicio === true ? { ...node, es_inicio: false } : node;
      }
      const updated = { ...node, ...patch, fecha_modificado: now() };
      if (NODE_TYPES[updated.tipo] && patch.config !== undefined) {
        updated.config = normalizeNodeConfig(updated.tipo, patch.config);
      }
      return updated;
    });
    const updatedNode = nodes.find((node) => node.id === id);
    const definition = NODE_TYPES[updatedNode.tipo];
    if (!definition) {
      return { nodes, edges: state.edges.filter((edge) => edge.from.node !== id) };
    }

    const oldBranches = branchKeys(current);
    const newBranches = branchKeys(updatedNode);
    const remappedEdges = state.edges.flatMap((edge) => {
      if (edge.from.node !== id) return [edge];
      const oldPort = Number(edge.from.port);
      const branch = oldBranches[oldPort];
      const nextPort = newBranches.indexOf(branch);
      return nextPort < 0 ? [] : [{
        ...edge,
        from: { ...edge.from, port: String(nextPort) },
      }];
    });
    const edges = remappedEdges.filter((edge) =>
      edge.from.node !== id ||
      updatedNode.tipo !== 'menu' ||
      updatedNode.config.opciones?.[Number(edge.from.port)]?.accion?.tipo !== 'navegacion');

    return { nodes, edges };
  });
}

export const removeNode = (id) =>
  store.set((state) => {
    const removedStart = state.nodes.some((node) => node.id === id && node.es_inicio);
    const nodes = state.nodes.filter((node) => node.id !== id);
    if (removedStart && nodes.length && !nodes.some((node) => node.es_inicio)) {
      nodes[0] = { ...nodes[0], es_inicio: true };
    }
    return {
      nodes,
      edges: state.edges.filter((edge) => edge.from.node !== id && edge.to.node !== id),
      selected: null,
    };
  });

export function addEdge(from, to) {
  store.set((state) => {
    const source = state.nodes.find((node) => node.id === from.node);
    const target = state.nodes.find((node) => node.id === to.node);
    if (!source || !target || source.id === target.id || source.es_final) return {};

    const port = Number(from.port);
    const outputs = NODE_TYPES[source.tipo]?.salidas(source.config) || [];
    if (!Number.isInteger(port) || port < 0 || port >= outputs.length) return {};
    if (source.tipo === 'menu' &&
      source.config.opciones?.[port]?.accion?.tipo === 'navegacion') return {};

    const edges = state.edges.filter((edge) =>
      !(edge.from.node === from.node && String(edge.from.port) === String(from.port)));
    if (wouldCreateCycle(edges, from.node, to.node)) return {};

    return {
      edges: [...edges, {
        id: uid('e'),
        from: { node: from.node, port: String(port) },
        to: { node: to.node },
      }],
    };
  });
}

export const removeEdge = (id) =>
  store.set((state) => ({
    edges: state.edges.filter((edge) => edge.id !== id),
    selected: null,
  }));

export const select = (selected) => store.set({ selected });
