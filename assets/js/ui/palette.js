import { $, el } from '../utils/dom.js';
import { NODE_TYPES } from '../nodes/registry.js';
import { store } from '../core/store.js';
import { addNode, NODE_W, NODE_H } from '../core/actions.js';

export function initPalette() {
  const root = $('#palette'), canvas = $('#canvas'), world = $('#world');
  const sidebar = root.closest('.sidebar'), app = root.closest('.app');
  const toggle = $('#sidebar-toggle');
  const addAtCenter = (type) => {
    const { view } = store.get(), canvasRect = canvas.getBoundingClientRect();
    const worldRect = world.getBoundingClientRect();
    const x = (canvasRect.left + canvas.clientWidth / 2 - worldRect.left) / view.zoom - NODE_W / 2;
    const y = (canvasRect.top + canvas.clientHeight / 2 - worldRect.top) / view.zoom - NODE_H / 2;
    addNode(type, x, y);
  };
  const setCollapsed = (collapsed) => {
    sidebar.classList.toggle('is-collapsed', collapsed);
    app.classList.toggle('sidebar--collapsed', collapsed);
    toggle.querySelector('.material-symbols-outlined').textContent =
      collapsed ? 'chevron_right' : 'chevron_left';
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label',
      `${collapsed ? 'Expandir' : 'Colapsar'} panel de componentes`);
    toggle.title = `${collapsed ? 'Expandir' : 'Colapsar'} panel`;
    root.querySelectorAll('.palette__item').forEach((item) => {
      if (collapsed) {
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Agregar nodo ${item.dataset.nodeLabel} al centro del lienzo`);
        item.tabIndex = 0;
      } else {
        item.removeAttribute('role');
        item.removeAttribute('aria-label');
        item.removeAttribute('tabindex');
      }
    });
  };
  toggle.addEventListener('click', () => {
    setCollapsed(!sidebar.classList.contains('is-collapsed'));
  });

  for (const [type, def] of Object.entries(NODE_TYPES)) {
    const item = el('div', {
      class: 'palette__item', draggable: 'true', title: def.label,
      'data-node-label': def.label, style: `--accent:${def.color}`,
    },
      el('span', { class: 'material-symbols-outlined palette__icon', 'aria-hidden': 'true' }, def.icon),
      el('div', { class: 'palette__info' }, el('strong', {}, def.label), el('small', {}, def.desc)),
      el('button', {
        type: 'button',
        class: 'palette__add',
        'aria-label': `Agregar nodo ${def.label}`,
        title: `Agregar ${def.label} al centro del lienzo`,
      }, el('span', { class: 'material-symbols-outlined', 'aria-hidden': 'true' }, 'add')));
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('application/x-flow-node', type);
      e.dataTransfer.effectAllowed = 'copy';
    });
    item.addEventListener('click', () => {
      if (sidebar.classList.contains('is-collapsed')) addAtCenter(type);
    });
    item.addEventListener('keydown', (event) => {
      if (sidebar.classList.contains('is-collapsed') &&
        (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        addAtCenter(type);
      }
    });
    const add = item.querySelector('.palette__add');
    add.addEventListener('dragstart', (event) => event.preventDefault());
    add.addEventListener('click', (event) => { event.stopPropagation(); addAtCenter(type); });
    root.append(item);
  }
}
