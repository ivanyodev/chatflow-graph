export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 2;
export const NODE_W = 220;
export const NODE_H = 120;

export const clampZoom = (value) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
