import { registerNode } from '../core.js';

registerNode('database_response', {
  label: 'Resultados', categoria: 'datos', icon: 'table_view', color: '#4caf50',
  desc: 'Formatea una lista de resultados para mostrarla.',
  config: {
    sourceVariable: 'resultado',
    title: 'Resultados',
    itemTemplate: '{{index}}. {{nombre}}',
    view: 'list',
    empty: 'No se encontraron resultados.',
    variable: 'resultados_formateados',
  },
  entradasVariables: (config) => [
    { etiqueta: 'Variable con resultados', valor: config.sourceVariable, formato: 'nombre' },
  ],
  salidasVariables: (config) => [config.variable],
  campos: [
    { key: 'sourceVariable', label: 'Variable con resultados (sin llaves)' },
    { key: 'title', label: 'Título', type: 'text' },
    { key: 'itemTemplate', label: 'Plantilla por elemento ({{index}} base 1)', type: 'textarea' },
    { key: 'view', label: 'Vista', type: 'select', options: ['list', 'table'] },
    { key: 'empty', label: 'Texto cuando está vacío', type: 'textarea' },
    { key: 'variable', label: 'Guardar texto en variable (sin llaves)' },
  ],
  resumen: (config) => `Leer {{${config.sourceVariable || 'resultado'}}}`,
});
