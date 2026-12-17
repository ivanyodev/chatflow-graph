import { store } from '../store.js';
import { NODE_TYPES, validateNodeConfig } from '../../nodes/registry.js';
import { analyzeExternalVariables } from '../externalVariables.js';
import { analyzeVariableFlow } from '../variables.js';
import { getNavigationEdges, wouldCreateCycle } from './utils.js';

function validateExternalVariables(flow, errors) {
  const configured = flow.variablesExternas ?? [];
  if (!Array.isArray(configured)) {
    errors.push('variablesExternas debe ser un arreglo de nombres de variables.');
  }
  const analysis = analyzeExternalVariables(configured, flow.nodes);
  for (const issue of analysis.issues) {
    if (issue.type === 'invalid') {
      errors.push(`La variable externa "${String(issue.name)}" no es un identificador válido.`);
    } else {
      errors.push(`La variable externa "${issue.name}" está duplicada.`);
    }
  }
  return analysis;
}

function validateNodes(flow, externalVariables, errors) {
  const nodeById = new Map();
  const variableAnalysis = analyzeVariableFlow(flow);

  for (const [index, node] of flow.nodes.entries()) {
    const label = node?.titulo || node?.id || `nodo ${index + 1}`;
    if (!node || !NODE_TYPES[node.tipo]) {
      errors.push(`${label}: tipo de nodo desconocido.`);
      continue;
    }
    if (!node.id || nodeById.has(node.id)) errors.push(`${label}: ID ausente o duplicado.`);
    else nodeById.set(node.id, node);
    if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) {
      errors.push(`${label}: posición inválida.`);
    }
    if (!Number.isFinite(node.ancho) || node.ancho <= 0 ||
      !Number.isFinite(node.alto) || node.alto <= 0) {
      errors.push(`${label}: ancho y alto deben ser mayores que cero.`);
    }
    if (typeof node.es_inicio !== 'boolean' || typeof node.es_final !== 'boolean') {
      errors.push(`${label}: marca de inicio y final inválida.`);
    }
    if (node.categoria !== NODE_TYPES[node.tipo].categoria) {
      errors.push(`${label}: la categoría no coincide con su tipo de nodo.`);
    }
    for (const issue of validateNodeConfig(node)) errors.push(`${label}: ${issue}`);
    for (const issue of variableAnalysis.issuesByNode.get(node.id) || []) {
      errors.push(`${label}: ${issue}`);
    }
    for (const name of externalVariables.conflictsByNode.get(node) || []) {
      errors.push(`${label}: la salida "${name}" coincide con una variable externa.`);
    }
  }

  return nodeById;
}

function validateNavigationTargets(nodeById, errors) {
  for (const node of nodeById.values()) {
    if (node.tipo !== 'menu') continue;
    for (const option of node.config?.opciones || []) {
      if (option.accion?.tipo === 'navegacion' && !nodeById.has(option.accion.destino)) {
        errors.push(`${node.titulo}: el destino ${option.accion.destino} no existe.`);
      }
    }
  }
}

function validateStartMarkers(nodeById, errors, warnings) {
  const starts = [...nodeById.values()].filter((node) => node.es_inicio);
  if (starts.length > 1) errors.push('Solo puede haber un nodo inicial.');
  if (nodeById.size && starts.length === 0) warnings.push('Selecciona el nodo inicial del flujo.');
}

function validateVisualEdges(sourceEdges, nodeById, errors) {
  const edgeIds = new Set();
  const outgoing = new Set();
  const validEdges = [];

  for (const [index, edge] of sourceEdges.entries()) {
    const label = edge?.id || `conexión ${index + 1}`;
    if (!edge?.from || !edge?.to || !nodeById.has(edge.from.node) || !nodeById.has(edge.to.node)) {
      errors.push(`${label}: referencia a nodo inexistente.`);
      continue;
    }
    if (!edge.id || edgeIds.has(edge.id)) errors.push(`${label}: ID de conexión ausente o duplicado.`);
    else edgeIds.add(edge.id);
    if (edge.from.node === edge.to.node) errors.push(`${label}: no se permiten auto-conexiones.`);

    const source = nodeById.get(edge.from.node);
    const port = Number(edge.from.port);
    const outputs = NODE_TYPES[source.tipo].salidas(source.config);
    if (!Number.isInteger(port) || port < 0 || port >= outputs.length) {
      errors.push(`${label}: puerto de salida inválido.`);
      continue;
    }
    const sourceSocket = `${edge.from.node}:${port}`;
    if (outgoing.has(sourceSocket)) errors.push(`${label}: el puerto de salida ya está conectado.`);
    else outgoing.add(sourceSocket);
    if (source.es_final) errors.push(`${source.titulo}: un nodo final no puede tener conexiones salientes.`);
    if (source.tipo === 'menu' &&
      source.config?.opciones?.[port]?.accion?.tipo === 'navegacion') {
      errors.push(`${source.titulo}: una opción de navegación no puede tener conexión visual.`);
    }
    validEdges.push(edge);
  }

  return validEdges;
}

function validateOutgoingConnections(nodeById, edges, navigationEdges, errors, warnings) {
  for (const node of nodeById.values()) {
    if (node.es_final && navigationEdges.some((edge) => edge.from.node === node.id)) {
      errors.push(`${node.titulo}: un nodo final no puede tener opciones de navegación.`);
    }
    const outputs = NODE_TYPES[node.tipo].salidas(node.config || {});
    outputs.forEach((output, port) => {
      const connected = [...edges, ...navigationEdges].some((edge) =>
        edge.from.node === node.id && edge.from.port === String(port));
      if (!connected && !node.es_final) {
        warnings.push(`${node.titulo}: la salida "${output}" no tiene destino; conecta la rama o confirma que pueda terminar aquí.`);
      }
    });
  }
}

function validateCycles(edges, navigationEdges, errors, warnings) {
  for (const edge of edges) {
    if (wouldCreateCycle(edges.filter((item) => item.id !== edge.id), edge.from.node, edge.to.node)) {
      errors.push(`${edge.id}: la conexión crea un ciclo.`);
    }
  }
  const graphEdges = [...edges, ...navigationEdges];
  const cyclicNavigation = navigationEdges.find((edge) =>
    wouldCreateCycle(graphEdges.filter((item) => item.id !== edge.id), edge.from.node, edge.to.node));
  if (cyclicNavigation) {
    warnings.push(`${cyclicNavigation.label}: los enlaces de navegación forman un ciclo; confirma que el retorno sea intencional.`);
  }
}

export function validateFlow(flow = store.get()) {
  const errors = [];
  const warnings = [];
  if (!flow || !Array.isArray(flow.nodes) || !Array.isArray(flow.edges)) {
    return { errors: ['El flujo debe contener arreglos nodes y edges.'], warnings };
  }

  const externalVariables = validateExternalVariables(flow, errors);
  const nodeById = validateNodes(flow, externalVariables, errors);
  validateNavigationTargets(nodeById, errors);
  validateStartMarkers(nodeById, errors, warnings);

  const edges = validateVisualEdges(flow.edges, nodeById, errors);
  const navigationEdges = getNavigationEdges([...nodeById.values()]);
  validateOutgoingConnections(nodeById, edges, navigationEdges, errors, warnings);
  validateCycles(edges, navigationEdges, errors, warnings);

  return { errors, warnings };
}
