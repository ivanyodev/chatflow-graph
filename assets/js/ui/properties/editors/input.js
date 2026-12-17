import { el } from '../../../utils/dom.js';
import { NODE_TYPES } from '../../../nodes/registry.js';
import { configField } from '../shared.js';

export function renderInputEditor(context) {
  const { node, config, setKey, current } = context;
  const sample = el('input', { type: 'text', placeholder: 'Escribe un valor de prueba' });
  const result = el('span', { class: 'field-hint', 'aria-live': 'polite' });
  const updateResult = () => {
    const pattern = current()?.config.formato_requerido;
    if (!pattern) {
      result.textContent = 'Configura una expresión regular para probarla.';
      result.dataset.state = 'neutral';
      return;
    }
    try {
      const valid = new RegExp(pattern).test(sample.value);
      result.textContent = valid ? 'El valor coincide con el patrón.' : 'El valor no coincide con el patrón.';
      result.dataset.state = valid ? 'valid' : 'invalid';
    } catch {
      result.textContent = 'La expresión regular no es válida.';
      result.dataset.state = 'invalid';
    }
  };
  const fields = NODE_TYPES[node.tipo].campos.map((definition) =>
    configField(definition, config[definition.key], (value) => {
      setKey(definition.key, value);
      if (definition.key === 'formato_requerido') updateResult();
    }));
  sample.addEventListener('input', updateResult);
  updateResult();
  return [
    ...fields,
    el('label', { class: 'field field--wide' },
      el('span', {}, 'Probar expresión regular'),
      sample,
      el('span', { class: 'field-hint' },
        'El patrón se evalúa tal como está escrito; usa ^ y $ para exigir el texto completo.'),
      result),
  ];
}
