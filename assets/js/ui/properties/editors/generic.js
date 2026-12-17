import { NODE_TYPES } from '../../../nodes/registry.js';
import { configField } from '../shared.js';

export function renderGenericEditor(context) {
  const { node, config, setKey } = context;
  if (node.tipo === 'transform' && config.operacion !== 'select_by_index') {
    return [
      ...NODE_TYPES[node.tipo].campos
        .filter((definition) => definition.key !== 'indice')
        .map((definition) => configField(definition, config[definition.key],
          (value) => setKey(definition.key, value, definition.key === 'operacion'))),
      ...(config.expresion ? [
        configField({
          key: 'expresion', label: 'Expresión heredada (solo referencia)', type: 'textarea',
        }, config.expresion, (value) => setKey('expresion', value)),
      ] : []),
    ];
  }
  return NODE_TYPES[node.tipo].campos
    .map((definition) => configField(definition, config[definition.key],
      (value) => setKey(definition.key, value)));
}
