import { uid } from '../../../utils/id.js';
import { button, configField, group } from '../shared.js';

export function renderDatabaseQueryEditor(context) {
  const { config, setKey, updateArrayItem, removeArrayItem, appendArrayItem } = context;
  const joins = config.joins || [];
  const joinRows = joins.map((join, index) => group(`Unión ${index + 1}`,
    configField({
      key: `join-${index}-tipo`, label: 'Tipo de unión', type: 'select',
      options: [['INNER', 'INNER JOIN'], ['LEFT', 'LEFT JOIN']],
    }, join.tipo, (value) => updateArrayItem('joins', index, { tipo: value })),
    configField({ key: `join-${index}-tabla`, label: 'Tabla relacionada' }, join.tabla,
      (value) => updateArrayItem('joins', index, { tabla: value })),
    configField({
      key: `join-${index}-campo`, label: 'Campo de origen (tabla.campo)',
    }, join.campo, (value) => updateArrayItem('joins', index, { campo: value })),
    configField({
      key: `join-${index}-campo-relacionado`, label: 'Campo relacionado (tabla.campo)',
    }, join.campo_relacionado,
    (value) => updateArrayItem('joins', index, { campo_relacionado: value })),
    button('Eliminar unión', () => removeArrayItem('joins', index), 'btn btn--danger')));

  const conditions = config.condiciones || [];
  const whereRows = conditions.map((where, index) => group(`Filtro ${index + 1}`,
    configField({ key: `where-${index}-campo`, label: 'Campo' }, where.campo,
      (value) => updateArrayItem('condiciones', index, { campo: value })),
    configField({
      key: `where-${index}-operador`, label: 'Operador', type: 'select',
      options: ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IS NULL', 'IS NOT NULL'],
    }, where.operador,
    (value) => updateArrayItem('condiciones', index, { operador: value }, true)),
    ...(['IS NULL', 'IS NOT NULL'].includes(where.operador) ? [] : [
      configField({
        key: `where-${index}-valor`,
        label: 'Valor (vacío = cadena vacía; admite {{variable}})',
      }, where.valor,
      (value) => updateArrayItem('condiciones', index, { valor: value })),
    ]),
    button('Eliminar filtro', () => removeArrayItem('condiciones', index), 'btn btn--danger')));

  return [
    configField({ key: 'conexion', label: 'Conexión' }, config.conexion,
      (value) => setKey('conexion', value)),
    configField({ key: 'tabla', label: 'Tabla' }, config.tabla,
      (value) => setKey('tabla', value)),
    configField({ key: 'columnas', label: 'Columnas (separadas por coma)' }, config.columnas,
      (value) => setKey('columnas', value)),
    ...joinRows,
    button('Agregar unión', () => appendArrayItem('joins', {
      tipo: 'INNER', tabla: '', campo: '', campo_relacionado: '',
    }), 'btn btn--small'),
    configField({
      key: 'where_operator', label: 'Combinar filtros', type: 'select',
      options: [['AND', 'Cumplir todos (AND)'], ['OR', 'Cumplir alguno (OR)']],
    }, config.where_operator, (value) => setKey('where_operator', value)),
    ...whereRows,
    button('Agregar filtro', () => appendArrayItem('condiciones', {
      id: uid('where'), campo: '', operador: '=', valor: '',
    }), 'btn btn--small'),
    configField({ key: 'ordenar_por', label: 'Ordenar por (opcional)' }, config.ordenar_por,
      (value) => setKey('ordenar_por', value)),
    configField({
      key: 'direccion', label: 'Dirección', type: 'select', options: ['ASC', 'DESC'],
    }, config.direccion, (value) => setKey('direccion', value)),
    configField({ key: 'limite', label: 'Límite', type: 'number', min: 1 }, config.limite,
      (value) => setKey('limite', value)),
    configField({ key: 'guardar_en', label: 'Guardar resultados en (sin llaves)' },
      config.guardar_en, (value) => setKey('guardar_en', value)),
    ...(config.consulta ? [
      configField({ key: 'consulta', label: 'Consulta SQL heredada (no ejecutada)', type: 'textarea' },
        config.consulta, (value) => setKey('consulta', value)),
    ] : []),
  ];
}
