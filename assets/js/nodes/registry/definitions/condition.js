import { registerNode } from '../core.js';
import { makeCondition } from '../helpers.js';

registerNode('condicion', {
  label: 'Condición', categoria: 'logica', icon: 'rule', color: '#f6ad55',
  desc: 'Evalúa reglas en orden y ramifica según el primer resultado verdadero.',
  config: { variable: 'respuesta', condiciones: [], incluir_default: true },
  entradasVariables: (config) => [
    { etiqueta: 'Variable evaluada', valor: config.variable, formato: 'nombre' },
    ...(Array.isArray(config.condiciones) ? config.condiciones : []).map((condition, index) => ({
      etiqueta: `Valor de la regla ${index + 1}`,
      valor: condition?.valor,
      formato: 'plantilla',
    })),
  ],
  crearConfig: () => ({
    variable: 'respuesta',
    condiciones: [
      { ...makeCondition(), etiqueta: 'Coincide' },
    ],
    incluir_default: true,
  }),
  salidas: (config) => [
    ...(config.condiciones || []).map((condition, index) =>
      condition.etiqueta || `Condición ${index + 1}`),
    ...(config.incluir_default === false ? [] : ['Por defecto']),
  ],
  resumen: (config) => `${(config.condiciones || []).length} reglas sobre ${config.variable || '—'}`,
});
