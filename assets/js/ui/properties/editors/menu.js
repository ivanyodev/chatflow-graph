import { store } from '../../../core/store.js';
import { uid } from '../../../utils/id.js';
import { button, configField, group } from '../shared.js';

export function renderMenuEditor(context) {
  const { config, current, setKey, updateArrayItem, removeArrayItem, appendArrayItem } = context;
  const options = config.opciones || [];
  const optionGroups = options.map((option, index) => {
    const action = option.accion || { tipo: 'ninguna' };
    const targets = store.get().nodes;
    const hasDestination = targets.some((target) => target.id === action.destino);
    return group(`Opción ${index + 1}`,
      configField({ key: `opcion-${index}-etiqueta`, label: 'Etiqueta' }, option.etiqueta,
        (value) => updateArrayItem('opciones', index, { etiqueta: value })),
      configField({ key: `opcion-${index}-valor`, label: 'Valor guardado' }, option.valor,
        (value) => updateArrayItem('opciones', index, { valor: value })),
      configField({
        key: `opcion-${index}-tipo`, label: 'Tipo de dato', type: 'select',
        options: ['string', 'number', 'boolean'],
      }, option.tipo_dato || 'string',
      (value) => updateArrayItem('opciones', index, { tipo_dato: value })),
      configField({
        key: `opcion-${index}-reset`, label: 'Reiniciar contexto al elegir', type: 'checkbox',
      }, option.reset, (value) => updateArrayItem('opciones', index, { reset: value })),
      configField({
        key: `opcion-${index}-accion`, label: 'Acción', type: 'select',
        options: [['ninguna', 'Usar conexión visual'], ['navegacion', 'Navegar a nodo']],
      }, action.tipo, (value) => updateArrayItem('opciones', index, {
        accion: { ...action, tipo: value },
      }, true)),
      ...(action.tipo === 'navegacion' ? [
        configField({
          key: `opcion-${index}-destino`,
          label: 'Nodo destino',
          type: 'select',
          options: [
            ['', 'Selecciona un nodo'],
            ...(action.destino && !hasDestination
              ? [[action.destino, `Destino no disponible (${action.destino})`]]
              : []),
            ...targets.map((target) => [target.id, `${target.titulo} (${target.id})`]),
          ],
        }, action.destino || '',
        (value) => updateArrayItem('opciones', index, {
          accion: { ...action, destino: value },
        })),
      ] : []),
      button('Eliminar opción', () => {
        const latest = current().config.opciones || [];
        setKey('opciones', latest.filter((_, itemIndex) => itemIndex !== index), true);
      }, 'btn btn--danger'));
  });

  return [
    configField({ key: 'pregunta', label: 'Pregunta (admite {{variable}})', type: 'textarea' },
      config.pregunta, (value) => setKey('pregunta', value)),
    configField({ key: 'variable', label: 'Guardar selección en (sin llaves)' },
      config.variable, (value) => setKey('variable', value)),
    configField({ key: 'obligatorio', label: 'Selección obligatoria', type: 'checkbox' },
      config.obligatorio, (value) => setKey('obligatorio', value)),
    configField({
      key: 'multiple',
      label: 'Selección múltiple (no compatible con ramas actuales)',
      type: 'checkbox',
    }, config.multiple, (value) => setKey('multiple', value)),
    ...optionGroups,
    button('Agregar opción', () => {
      const latest = current().config.opciones || [];
      appendArrayItem('opciones', {
        id: uid('opcion'),
        etiqueta: `Opción ${latest.length + 1}`,
        valor: '',
        tipo_dato: 'string',
        reset: false,
        accion: { tipo: 'ninguna' },
      });
    }, 'btn btn--small'),
  ];
}
