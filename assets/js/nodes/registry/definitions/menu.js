import { uid } from '../../../utils/id.js';
import { registerNode } from '../core.js';

registerNode('menu', {
  label: 'Menú', categoria: 'interaccion', icon: 'list_alt', color: '#a78bfa',
  desc: 'Ofrece opciones para elegir y ramifica el flujo.',
  config: {
    pregunta: 'Elige una opción',
    variable: 'seleccion',
    obligatorio: true,
    multiple: false,
    opciones: [],
  },
  entradasVariables: (config) => [
    { etiqueta: 'Pregunta', valor: config.pregunta, formato: 'plantilla' },
  ],
  salidasVariables: (config) => [config.variable],
  crearConfig: () => ({
    pregunta: 'Elige una opción',
    variable: 'seleccion',
    obligatorio: true,
    multiple: false,
    opciones: [
      {
        id: uid('opcion'), etiqueta: 'Ventas', valor: 'ventas', tipo_dato: 'string',
        reset: false, accion: { tipo: 'ninguna' },
      },
      {
        id: uid('opcion'), etiqueta: 'Soporte', valor: 'soporte', tipo_dato: 'string',
        reset: false, accion: { tipo: 'ninguna' },
      },
    ],
  }),
  salidas: (config) => [
    ...(config.opciones || []).map((option, index) => option.etiqueta || `Opción ${index + 1}`),
    'Por defecto',
  ],
  resumen: (config) => `${(config.opciones || []).length} opciones`,
});
