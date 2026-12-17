import { el } from '../../../utils/dom.js';
import { NODE_TYPES } from '../../../nodes/registry.js';
import { configField } from '../shared.js';

export function renderMessageEditor(context) {
  const { node, config, setKey, current } = context;
  const preview = el('pre', { class: 'field-preview', 'aria-live': 'polite' });
  const updatePreview = () => {
    preview.textContent = String(current()?.config.texto ?? '')
      .replace(/\{\{\s*([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)*)\s*\}\}/g, '[$1]');
  };
  const fields = NODE_TYPES[node.tipo].campos.map((definition) =>
    configField(definition, config[definition.key], (value) => {
      setKey(definition.key, value);
      if (definition.key === 'texto') updatePreview();
    }));
  updatePreview();
  return [
    ...fields,
    el('label', { class: 'field field--wide' },
      el('span', {}, 'Vista previa (referencias mostradas entre corchetes)'),
      preview),
  ];
}
