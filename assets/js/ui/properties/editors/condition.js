import { uid } from '../../../utils/id.js';
import { button, configField, group } from '../shared.js';

const operators = [
  ['==', 'Igual a'], ['!=', 'Distinto de'], ['>', 'Mayor que'], ['<', 'Menor que'],
  ['>=', 'Mayor o igual'], ['<=', 'Menor o igual'], ['contains', 'Contiene'],
  ['starts_with', 'Empieza con'], ['ends_with', 'Termina con'], ['empty', 'Está vacío'],
  ['not_empty', 'No está vacío'],
];

export function renderConditionEditor(context) {
  const { config, setKey, updateArrayItem, removeArrayItem, appendArrayItem, current } = context;
  const conditions = config.condiciones || [];
  const rows = conditions.map((condition, index) => {
    const hasValue = !['empty', 'not_empty'].includes(condition.operador);
    return group(`Regla ${index + 1}`,
      configField({ key: `cond-${index}-etiqueta`, label: 'Nombre de salida' }, condition.etiqueta,
        (value) => updateArrayItem('condiciones', index, { etiqueta: value })),
      configField({
        key: `cond-${index}-operador`, label: 'Operador', type: 'select', options: operators,
      }, condition.operador,
      (value) => updateArrayItem('condiciones', index, { operador: value }, true)),
      ...(hasValue ? [
        configField({
          key: `cond-${index}-valor`, label: 'Valor de comparación (admite {{variable}})',
        }, condition.valor,
        (value) => updateArrayItem('condiciones', index, { valor: value })),
      ] : []),
      configField({
        key: `cond-${index}-reset`, label: 'Reiniciar contexto en esta rama', type: 'checkbox',
      }, condition.reset,
      (value) => updateArrayItem('condiciones', index, { reset: value })),
      button('Eliminar regla', () => removeArrayItem('condiciones', index), 'btn btn--danger'));
  });
  return [
    configField({ key: 'variable', label: 'Variable evaluada (sin llaves)' }, config.variable,
      (value) => setKey('variable', value)),
    ...rows,
    button('Agregar regla', () => {
      const latest = current().config.condiciones || [];
      appendArrayItem('condiciones', {
        id: uid('cond'),
        etiqueta: `Condición ${latest.length + 1}`,
        operador: '==',
        valor: '',
      });
    }, 'btn btn--small'),
    configField({
      key: 'incluir_default', label: 'Incluir salida por defecto', type: 'checkbox',
    }, config.incluir_default, (value) => setKey('incluir_default', value, true)),
  ];
}
