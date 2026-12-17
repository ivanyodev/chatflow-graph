import { NODE_TYPES, isValidVariableName } from '../nodes/registry.js';

function parseTemplate(value) {
  const text = String(value ?? '');
  const pattern = /\{\{\s*([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)*)\s*\}\}/g;
  const variables = [];
  let malformed = false, previousEnd = 0, match;
  while ((match = pattern.exec(text))) {
    if (/[{}]/.test(text.slice(previousEnd, match.index))) malformed = true;
    variables.push(match[1]);
    previousEnd = pattern.lastIndex;
  }
  if (/[{}]/.test(text.slice(previousEnd))) malformed = true;
  return { variables: [...new Set(variables)], malformed };
}

export function analyzeVariableFlow(flow) {
  const issuesByNode = new Map(), inputIssuesByNode = new Map(), outputIssuesByNode = new Map();
  const nodes = Array.isArray(flow?.nodes) ? flow.nodes : [];
  const declared = new Map();
  for (const name of Array.isArray(flow?.variablesExternas) ? flow.variablesExternas : []) {
    if (isValidVariableName(name)) declared.set(name, [null]);
  }

  const addIssue = (map, nodeId, issue) => {
    const issues = map.get(nodeId) || [];
    if (!issues.includes(issue)) issues.push(issue);
    map.set(nodeId, issues);
    const allIssues = issuesByNode.get(nodeId) || [];
    if (!allIssues.includes(issue)) allIssues.push(issue);
    issuesByNode.set(nodeId, allIssues);
  };

  for (const node of nodes) {
    const def = NODE_TYPES[node?.tipo];
    if (!def) continue;
    for (const name of def.salidasVariables(node.config || {})) {
      if (!isValidVariableName(name)) {
        addIssue(
          outputIssuesByNode,
          node.id,
          `La variable de salida "${String(name ?? '')}" de "${def.label}" no es válida; usa un identificador sin llaves.`,
        );
        continue;
      }
      const producers = declared.get(name) || [];
      producers.push(node.id);
      declared.set(name, producers);
    }
  }

  for (const node of nodes) {
    const def = NODE_TYPES[node?.tipo];
    if (!def) continue;
    for (const input of def.entradasVariables(node.config || {})) {
      if (input.formato === 'nombre') {
        const name = String(input.valor ?? '');
        if (!isValidVariableName(name)) {
          addIssue(
            inputIssuesByNode,
            node.id,
            `La entrada "${input.etiqueta}" de "${def.label}" debe ser un nombre de variable sin llaves.`,
          );
          continue;
        }
        const producers = declared.get(name) || [];
        if (!producers.some((producerId) => producerId !== node.id)) {
          addIssue(
            inputIssuesByNode,
            node.id,
            `La variable "${name}" de "${input.etiqueta}" no está declarada en otro nodo del flujo.`,
          );
        }
        continue;
      }

      const parsed = parseTemplate(input.valor);
      if (parsed.malformed) {
        addIssue(
          inputIssuesByNode,
          node.id,
          `La sintaxis en "${input.etiqueta}" de "${def.label}" no es válida; usa {{nombre}} o {{objeto.campo}} para insertar variables.`,
        );
      }
      for (const reference of parsed.variables) {
        const name = reference.split('.')[0];
        const producers = declared.get(name) || [];
        if (!producers.some((producerId) => producerId !== node.id)) {
          addIssue(
            inputIssuesByNode,
            node.id,
            `La variable "{{${reference}}}" de "${input.etiqueta}" no está declarada en otro nodo del flujo.`,
          );
        }
      }
    }
  }

  for (const node of nodes) {
    const localTemplates = node?.tipo === 'database_response'
      ? [
        ['Plantilla por elemento', node.config?.itemTemplate],
        ['Título de resultados', node.config?.title],
        ['Texto para lista vacía', node.config?.empty],
      ]
      : node?.tipo === 'plantilla'
        ? [['Plantilla por elemento', node.config?.item]]
        : [];
    for (const [label, value] of localTemplates) {
      if (parseTemplate(value).malformed) {
        addIssue(
          inputIssuesByNode,
          node.id,
          `La sintaxis en "${label}" de "${NODE_TYPES[node.tipo].label}" no es válida; revisa las llaves de las referencias.`,
        );
      }
    }
  }

  const edgeStatus = new Map();
  for (const edge of Array.isArray(flow?.edges) ? flow.edges : []) {
    const hasInputIssues = (inputIssuesByNode.get(edge?.to?.node) || []).length > 0;
    const hasOutputIssues = (outputIssuesByNode.get(edge?.from?.node) || []).length > 0;
    edgeStatus.set(edge?.id, hasInputIssues || hasOutputIssues ? 'error' : 'valid');
  }

  return { issuesByNode, inputIssuesByNode, outputIssuesByNode, edgeStatus };
}

