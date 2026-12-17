import { el } from '../../utils/dom.js';
import { updateNode } from '../../core/actions.js';

export const group = (title, ...children) =>
  el('section', { class: 'group' }, el('h3', {}, title), ...children);

export function field(definition, value, onChange, scope = 'node') {
  let control;
  if (definition.type === 'textarea') {
    control = el('textarea', { rows: String(definition.rows || 3) });
  } else if (definition.type === 'select') {
    control = el('select');
    for (const option of definition.options || []) {
      const [optionValue, label] = Array.isArray(option) ? option : [option, option];
      control.append(el('option', { value: optionValue }, label));
    }
  } else {
    const attrs = { type: definition.type || 'text' };
    for (const key of ['min', 'max', 'step', 'placeholder']) {
      if (definition[key] !== undefined) attrs[key] = String(definition[key]);
    }
    control = el('input', attrs);
  }
  if (definition.readonly) control.setAttribute('readonly', '');
  if (definition.key) {
    control.dataset.k = definition.key;
    control.dataset.scope = scope;
  }
  if (definition.type === 'checkbox') control.checked = Boolean(value);
  else control.value = value ?? '';
  control.addEventListener(
    definition.type === 'select' || definition.type === 'checkbox' ? 'change' : 'input',
    () => {
      if (definition.type === 'checkbox') onChange(control.checked);
      else if (definition.type === 'number') {
        if (control.value !== '') onChange(Number(control.value));
      } else onChange(control.value);
    },
  );
  return el('label', { class: `field${definition.type === 'textarea' ? ' field--wide' : ''}` },
    el('span', {}, definition.label), control);
}

export function button(label, onClick, className = 'btn') {
  const control = el('button', { type: 'button', class: className }, label);
  control.addEventListener('click', onClick);
  return control;
}

export const configField = (definition, value, onChange, scope = 'config') =>
  field(definition, value, onChange, scope);

export function createConfigEditorContext(node, rerender, current) {
  const setConfig = (patch, refresh = false) => {
    const latest = current();
    if (!latest) return;
    updateNode(node.id, { config: { ...latest.config, ...patch } });
    if (refresh) rerender();
  };
  const setKey = (key, value, refresh = false) => setConfig({ [key]: value }, refresh);

  return {
    node,
    config: node.config,
    current,
    rerender,
    setConfig,
    setKey,
    updateArrayItem(key, index, patch, refresh = false) {
      const latest = current().config[key] || [];
      setKey(key, latest.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item), refresh);
    },
    removeArrayItem(key, index, refresh = true) {
      const latest = current().config[key] || [];
      setKey(key, latest.filter((_, itemIndex) => itemIndex !== index), refresh);
    },
    appendArrayItem(key, item, refresh = true) {
      const latest = current().config[key] || [];
      setKey(key, [...latest, item], refresh);
    },
  };
}
