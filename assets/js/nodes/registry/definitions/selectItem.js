import { registerNode } from '../core.js';

registerNode('select_item', {
  label: 'Seleccionar ítem', categoria: 'datos', icon: 'touch_app', color: '#22c55e',
  desc: 'Selecciona un elemento de cualquier lista usando la posición elegida, base 1.',
  config: {
    variable_lista: 'elementos',
    variable_indice: 'numero',
    variable_salida: 'item_seleccionado',
  },
  entradasVariables: (config) => [
    { etiqueta: 'Lista de elementos', valor: config.variable_lista, formato: 'nombre' },
    { etiqueta: 'Posición elegida (base 1)', valor: config.variable_indice, formato: 'nombre' },
  ],
  salidasVariables: (config) => [config.variable_salida],
  campos: [
    { key: 'variable_lista', label: 'Lista de elementos (sin llaves)' },
    { key: 'variable_indice', label: 'Posición elegida (base 1, sin llaves)' },
    { key: 'variable_salida', label: 'Guardar el elemento seleccionado en (sin llaves)' },
  ],
  salidas: () => ['Seleccionado', 'No encontrado'],
  resumen: (config) =>
    `{{${config.variable_lista}}}[{{${config.variable_indice}}} - 1] -> {{${config.variable_salida}}}`,
});
