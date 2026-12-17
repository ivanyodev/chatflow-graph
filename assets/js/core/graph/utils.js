import { NODE_TYPES } from '../../nodes/registry.js';
import { store } from '../store.js';

export function getNavigationEdges(nodes = store.get().nodes) {
  const nodeIds = new Set(nodes.map((node) => node.id));
  return nodes.flatMap((node) => {
    if (node.tipo !== 'menu') return [];
    return (node.config?.opciones || []).flatMap((option, index) => {
      if (option.accion?.tipo !== 'navegacion' || !nodeIds.has(option.accion.destino)) return [];
      return [{
        id: `navigation:${node.id}:${option.id}`,
        kind: 'navigation',
        label: option.etiqueta,
        from: { node: node.id, port: String(index) },
        to: { node: option.accion.destino },
      }];
    });
  });
}

export function wouldCreateCycle(edges, sourceId, targetId) {
  const pending = [targetId];
  const visited = new Set();
  while (pending.length) {
    const nodeId = pending.pop();
    if (nodeId === sourceId) return true;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);
    for (const edge of edges) {
      if (edge.from.node === nodeId) pending.push(edge.to.node);
    }
  }
  return false;
}

export function branchKeys(node) {
  if (node.tipo === 'menu') {
    return [
      ...(node.config.opciones || []).map((option) => `option:${option.id}`),
      'default',
    ];
  }
  if (node.tipo === 'condicion') {
    return [
      ...(node.config.condiciones || []).map((condition) => `condition:${condition.id}`),
      ...(node.config.incluir_default === false ? [] : ['default']),
    ];
  }
  return (NODE_TYPES[node.tipo]?.salidas(node.config) || [])
    .map((_, index) => `port:${index}`);
}
