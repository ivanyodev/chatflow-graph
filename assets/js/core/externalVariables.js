import { NODE_TYPES, isValidVariableName } from '../nodes/registry.js';

export function analyzeExternalVariables(variables, nodes = []) {
  const issues = [];
  const names = new Set();
  for (const name of Array.isArray(variables) ? variables : []) {
    if (!isValidVariableName(name)) issues.push({ type: 'invalid', name });
    if (names.has(name)) issues.push({ type: 'duplicate', name });
    names.add(name);
  }

  const outputNames = new Set();
  const conflictsByNode = new Map();
  for (const node of nodes) {
    const definition = NODE_TYPES[node?.tipo];
    if (!definition) continue;
    for (const name of definition.salidasVariables(node.config || {})) {
      outputNames.add(name);
      if (names.has(name)) {
        const conflicts = conflictsByNode.get(node) || [];
        conflicts.push(name);
        conflictsByNode.set(node, conflicts);
      }
    }
  }

  return {
    issues,
    conflictsByNode,
    collisions: (Array.isArray(variables) ? variables : [])
      .filter((name) => outputNames.has(name)),
  };
}
