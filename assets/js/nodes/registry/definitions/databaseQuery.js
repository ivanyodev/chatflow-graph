import { registerNode } from '../core.js';
import { cut } from '../helpers.js';

registerNode('database_query', {
  label: 'Consulta de datos', categoria: 'datos', icon: 'database_search', color: '#f472b6',
  desc: 'Define una consulta estructurada con filtros y uniones INNER o LEFT.',
  config: {
    conexion: 'principal',
    tabla: 'clientes',
    columnas: 'id, nombre',
    joins: [],
    condiciones: [],
    where_operator: 'AND',
    ordenar_por: '',
    direccion: 'ASC',
    limite: 20,
    guardar_en: 'resultado',
  },
  entradasVariables: (config) => (Array.isArray(config.condiciones) ? config.condiciones : [])
    .filter((condition) => !['IS NULL', 'IS NOT NULL'].includes(condition?.operador))
    .map((condition, index) => ({
      etiqueta: `Valor del filtro ${index + 1}`,
      valor: condition?.valor,
      formato: 'plantilla',
    })),
  salidasVariables: (config) => [config.guardar_en],
  crearConfig: () => ({
    conexion: 'principal',
    tabla: 'clientes',
    columnas: 'id, nombre',
    joins: [],
    condiciones: [],
    where_operator: 'AND',
    ordenar_por: '',
    direccion: 'ASC',
    limite: 20,
    guardar_en: 'resultado',
  }),
  salidas: () => ['Éxito', 'Sin resultados', 'Error'],
  resumen: (config) => {
    const query = cut(`SELECT ${config.columnas || '*'} FROM ${config.tabla || '—'}`);
    const joins = config.joins || [];
    return joins.length ? `${query} · ${joins.length} ${joins.length === 1 ? 'unión' : 'uniones'}` : query;
  },
});
