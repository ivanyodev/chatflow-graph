export const $ = (sel, root = document) => root.querySelector(sel);

/** Crea un elemento: el('div', {class:'a'}, hijo1, 'texto') */
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const c of children) if (c != null) node.append(c);
  return node;
}
