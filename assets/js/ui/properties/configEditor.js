import { createConfigEditorContext } from './shared.js';
import { renderMenuEditor } from './editors/menu.js';
import { renderInputEditor } from './editors/input.js';
import { renderMessageEditor } from './editors/message.js';
import { renderConditionEditor } from './editors/condition.js';
import { renderDatabaseQueryEditor } from './editors/databaseQuery.js';
import { renderGenericEditor } from './editors/generic.js';

const editors = {
  menu: renderMenuEditor,
  entrada: renderInputEditor,
  mensaje: renderMessageEditor,
  condicion: renderConditionEditor,
  database_query: renderDatabaseQueryEditor,
};

export function renderConfigEditor(node, rerender, current) {
  const context = createConfigEditorContext(node, rerender, current);
  return (editors[node.tipo] || renderGenericEditor)(context);
}
