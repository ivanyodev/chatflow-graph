import { registerNode } from '../core.js';
import { cut } from '../helpers.js';

registerNode('plantilla', {
  label: 'Plantilla', categoria: 'comunicacion', icon: 'description', color: '#fb7185',
  desc: 'Formatea elementos de una lista con una plantilla.',
  config: {
    nombre: 'bienvenida',
    variable_entrada: 'elementos',
    variable_salida: 'texto_formateado',
    item: '{{texto}}',
    separator: '\n',
    empty: 'No se encontraron elementos.',
  },
  entradasVariables: (config) => [
    { etiqueta: 'Variable de entrada (lista)', valor: config.variable_entrada, formato: 'nombre' },
  ],
  salidasVariables: (config) => [config.variable_salida],
  campos: [
    { key: 'nombre', label: 'Nombre de la plantilla' },
    { key: 'variable_entrada', label: 'Variable de entrada (lista, sin llaves)' },
    { key: 'variable_salida', label: 'Variable de salida (sin llaves)' },
    { key: 'item', label: 'Plantilla por elemento', type: 'textarea' },
    { key: 'separator', label: 'Separador', type: 'text' },
    { key: 'empty', label: 'Texto cuando está vacío', type: 'textarea' },
  ],
  resumen: (config) => cut(config.item),
});
