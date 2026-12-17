import { store } from './store.js';
import { clampZoom } from './constants.js';

export const setView = (view) =>
  store.set((state) => ({ view: { ...state.view, ...view } }));

export function zoomAt(factor, cx, cy) {
  const { x, y, zoom } = store.get().view;
  const nextZoom = clampZoom(zoom * factor);
  const scale = nextZoom / zoom;
  setView({
    zoom: nextZoom,
    x: cx - (cx - x) * scale,
    y: cy - (cy - y) * scale,
  });
}

export function fitView(width, height) {
  const { nodes } = store.get();
  if (!nodes.length) return setView({ x: 0, y: 0, zoom: 1 });

  const padding = 80;
  const minX = Math.min(...nodes.map((node) => node.x));
  const minY = Math.min(...nodes.map((node) => node.y));
  const maxX = Math.max(...nodes.map((node) => node.x + node.ancho));
  const maxY = Math.max(...nodes.map((node) => node.y + node.alto));
  const zoom = Math.min(
    (width - padding * 2) / (maxX - minX),
    (height - padding * 2) / (maxY - minY),
    1.25,
  );
  const nextZoom = Math.min(clampZoom(zoom), 1.25);

  setView({
    zoom: nextZoom,
    x: (width - (maxX - minX) * nextZoom) / 2 - minX * nextZoom,
    y: (height - (maxY - minY) * nextZoom) / 2 - minY * nextZoom,
  });
}
