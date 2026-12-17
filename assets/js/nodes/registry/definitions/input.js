import { registerNode } from '../core.js';

registerNode('entrada', {
  label: 'Entrada', categoria: 'interaccion', icon: 'input', color: '#38b2ac',
  desc: 'Espera y valida una respuesta del usuario.',
  config: {
    pregunta: '¿Cuál es tu nombre?', variable: 'respuesta', tipo_dato: 'texto',
    obligatorio: true, formato_requerido: '',
  },
  salidas: (config) => config.formato_requerido
    ? ['Respuesta válida', 'Formato inválido']
    : ['Siguiente'],
  entradasVariables: (config) => [
    { etiqueta: 'Pregunta', valor: config.pregunta, formato: 'plantilla' },
  ],
  salidasVariables: (config) => [config.variable],
  campos: [
    { key: 'pregunta', label: 'Pregunta (admite {{variable}})', type: 'textarea' },
    { key: 'variable', label: 'Guardar en variable (sin llaves)' },
    { key: 'tipo_dato', label: 'Tipo de dato', type: 'select', options: ['texto', 'numero', 'email', 'fecha'] },
    { key: 'obligatorio', label: 'Respuesta obligatoria', type: 'checkbox' },
    { key: 'formato_requerido', label: 'Expresión regular (opcional)', type: 'text' },
  ],
  resumen: (config) => `Guardar en {{${config.variable || 'respuesta'}}}`,
});
