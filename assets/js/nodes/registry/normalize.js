import { uid } from '../../utils/id.js';
import { NODE_TYPES } from './core.js';
import { lines } from './helpers.js';

function normalizeMenu(config) {
  const options = Array.isArray(config.opciones)
    ? config.opciones
    : typeof config.opciones === 'string'
      ? lines(config.opciones).map((label) => ({ etiqueta: label, valor: label }))
      : [];
  return {
    ...config,
    opciones: options.map((option, index) => {
      const item = option && typeof option === 'object' ? option : {};
      return {
        ...item,
        id: item.id || uid('opcion'),
        etiqueta: item.etiqueta ?? item.label ?? `Opción ${index + 1}`,
        valor: item.valor ?? item.value ?? item.etiqueta ?? item.label ?? '',
        tipo_dato: item.tipo_dato ?? 'string',
        reset: item.reset ?? false,
        accion: { tipo: 'ninguna', ...(item.accion || {}) },
      };
    }),
  };
}

function normalizeCondition(config) {
  const conditions = Array.isArray(config.condiciones)
    ? config.condiciones
    : (config.operador
      ? [{ operador: config.operador, valor: config.valor, etiqueta: 'Verdadero' }]
      : []);
  return {
    ...config,
    condiciones: conditions.map((condition, index) => {
      const item = condition && typeof condition === 'object' ? condition : {};
      return {
        ...item,
        id: item.id || uid('cond'),
        etiqueta: item.etiqueta ?? `Condición ${index + 1}`,
        operador: ({
          'igual a': '==',
          'distinto de': '!=',
          'mayor que': '>',
          'menor que': '<',
          contiene: 'contains',
        })[item.operador] || item.operador || 'empty',
        valor: item.valor ?? '',
        reset: item.reset ?? false,
      };
    }),
    incluir_default: config.incluir_default !== false,
  };
}

function normalizeQuery(config) {
  return {
    ...config,
    tabla: config.tabla ?? '',
    columnas: config.columnas ?? '*',
    joins: Array.isArray(config.joins) ? config.joins.map((join) => {
      const item = join || {};
      return {
        ...item,
        tipo: item.tipo ?? 'INNER',
        tabla: item.tabla || '',
        campo: item.campo || '',
        campo_relacionado: item.campo_relacionado || '',
      };
    }) : [],
    condiciones: Array.isArray(config.condiciones) ? config.condiciones.map((where) => {
      const item = where && typeof where === 'object' ? where : {};
      return {
        ...item,
        id: item.id || uid('where'),
        campo: item.campo || '',
        operador: item.operador ?? '=',
        valor: item.valor ?? '',
      };
    }) : [],
    where_operator: config.where_operator ?? 'AND',
    direccion: config.direccion ?? 'ASC',
    limite: config.limite ?? 20,
    guardar_en: config.guardar_en ?? 'resultado',
  };
}

export function createNodeConfig(tipo) {
  const definition = NODE_TYPES[tipo];
  if (!definition) throw new Error(`Tipo de nodo desconocido: ${tipo}`);
  const config = definition.crearConfig
    ? definition.crearConfig()
    : structuredClone(definition.config);
  return normalizeNodeConfig(tipo, config);
}

export function normalizeNodeConfig(tipo, config = {}) {
  const definition = NODE_TYPES[tipo];
  if (!definition) throw new Error(`Tipo de nodo desconocido: ${tipo}`);
  const merged = { ...structuredClone(definition.config), ...(config || {}) };
  if (tipo === 'menu') return normalizeMenu(merged);
  if (tipo === 'condicion') return normalizeCondition(merged);
  if (tipo === 'database_query') return normalizeQuery(merged);
  return merged;
}
