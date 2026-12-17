import { registerNode } from '../core.js';
import { cut } from '../helpers.js';

registerNode('mensaje', {
  label: 'Mensaje', categoria: 'comunicacion', icon: 'chat_bubble', color: '#5b8def',
  desc: 'Envía un texto al usuario.',
  config: { texto: 'Hola, ¿en qué puedo ayudarte?', retraso_ms: 0 },
  entradasVariables: (config) => [
    { etiqueta: 'Texto del mensaje', valor: config.texto, formato: 'plantilla' },
  ],
  campos: [
    { key: 'texto', label: 'Texto del mensaje (admite {{variable}})', type: 'textarea' },
    { key: 'retraso_ms', label: 'Retraso (ms)', type: 'number', min: 0 },
  ],
  resumen: (config) => cut(config.texto),
});
