/** Registro compartido de definiciones de nodos. */
export const NODE_TYPES = {};

export const registerNode = (tipo, definition) => {
  NODE_TYPES[tipo] = {
    salidas: () => ['Siguiente'],
    resumen: () => '',
    config: {},
    crearConfig: null,
    campos: [],
    entradasVariables: () => [],
    salidasVariables: () => [],
    ...definition,
  };
};

export const isValidVariableName = (value) => /^[a-zA-Z_]\w*$/.test(String(value ?? ''));
