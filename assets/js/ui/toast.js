import { $ } from '../utils/dom.js';
let timer;
export function toast(msg, error = false) {
  const t = $('#toast');
  t.textContent = msg; t.classList.toggle('is-error', error); t.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('is-visible'), String(msg).length > 100 ? 7000 : 2800);
}
