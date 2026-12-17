import { $ } from '../utils/dom.js';
import { store } from '../core/store.js';
import { analyzeExternalVariables } from '../core/externalVariables.js';
import { toast } from './toast.js';

const dialog = $('#variables-modal');
const input = $('#variables-input');
const issues = $('#variables-issues');

function renderIssues(messages) {
  issues.replaceChildren(...messages.map((message) => {
    const item = document.createElement('li');
    item.textContent = message;
    return item;
  }));
}

function open() {
  const variables = store.get().variablesExternas;
  input.value = (Array.isArray(variables) ? variables : []).join('\n');
  renderIssues([]);
  dialog.showModal();
  input.focus();
}

function save() {
  const variables = input.value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
  const messages = [];
  const analysis = analyzeExternalVariables(variables, store.get().nodes);
  for (const issue of analysis.issues) {
    messages.push(issue.type === 'invalid'
      ? `"${issue.name}" no es un nombre válido.`
      : `"${issue.name}" está repetida.`);
  }
  for (const name of analysis.collisions) messages.push(`"${name}" ya se produce en un nodo.`);
  if (messages.length) {
    renderIssues(messages);
    return;
  }
  store.set({ variablesExternas: variables });
  dialog.close();
  toast('Variables externas guardadas');
}

export function initVariablesModal() {
  $('#btn-variables').addEventListener('click', open);
  $('#variables-save').addEventListener('click', save);
  $('#variables-close').addEventListener('click', () => dialog.close());
  $('#variables-cancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
