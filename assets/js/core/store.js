/** Store mínimo con patrón publicar/suscribir. Estado inmutable. */
export function createStore(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      const update = (typeof patch === 'function' ? patch(state) : patch) || {};
      const designChanged = ['nodes', 'edges', 'variablesExternas']
        .some((key) => Object.prototype.hasOwnProperty.call(update, key) &&
          update[key] !== state[key]);
      state = {
        ...state,
        ...update,
        dirty: update.dirty ?? (designChanged ? true : state.dirty),
      };
      subs.forEach((fn) => fn(state));
    },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}

export const store = createStore({
  nodes: [],                       // Nodo: id, tipo, categoria, título, config, geometría y marcas.
  edges: [],                       // {id, from:{node, port}, to:{node}}
  view: { x: 0, y: 0, zoom: 1 },
  variablesExternas: [],
  dirty: false,
  selected: null,                  // {kind:'node'|'edge', id}
});
