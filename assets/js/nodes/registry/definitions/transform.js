import { registerNode } from '../core.js';

registerNode('transform', {
  label: 'Transformación', categoria: 'datos', icon: 'transform', color: '#4ade80',
  desc: 'Transforma un valor mediante operaciones predefinidas.',
  config: {
    origen: 'respuesta',
    operacion: 'trim_lowercase',
    indice: 0,
    destino: 'respuesta_limpia',
  },
  entradasVariables: (config) => [
    { etiqueta: 'Variable de origen', valor: config.origen, formato: 'nombre' },
  ],
  salidasVariables: (config) => [config.destino],
  campos: [
    { key: 'origen', label: 'Variable de origen (sin llaves)' },
    {
      key: 'operacion', label: 'Operación', type: 'select',
      options: [
        ['trim_lowercase', 'Quitar espacios y pasar a minúsculas'],
        ['trim', 'Quitar espacios'],
        ['lowercase', 'Pasar a minúsculas'],
        ['uppercase', 'Pasar a mayúsculas'],
        ['select_by_index', 'Seleccionar elemento por índice'],
        ['count', 'Contar elementos'],
      ],
    },
    { key: 'indice', label: 'Índice (base 0)', type: 'number', min: 0 },
    { key: 'destino', label: 'Variable de destino (sin llaves)' },
  ],
  resumen: (config) => `${config.origen} → ${config.destino} (${config.operacion})`,
});
