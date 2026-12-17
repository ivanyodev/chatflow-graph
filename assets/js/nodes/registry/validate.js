const isNonEmptyText = (value) => typeof value === 'string' && value.trim() !== '';
const isBoolean = (value) => typeof value === 'boolean';
const isNumberLike = (value) =>
  (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
  Number.isFinite(Number(value));
const isEnum = (value, values) => values.includes(value);

function validateMessage(config, add) {
  if (!isNonEmptyText(config.texto)) add('El texto del mensaje es obligatorio.');
  if (!isNumberLike(config.retraso_ms) || Number(config.retraso_ms) < 0) {
    add('El retraso debe ser un número igual o mayor que cero.');
  }
}

function validateInput(config, add) {
  if (!isNonEmptyText(config.pregunta)) add('La pregunta es obligatoria.');
  if (!isEnum(config.tipo_dato, ['texto', 'numero', 'email', 'fecha'])) {
    add('El tipo de dato de entrada no es compatible.');
  }
  if (!isBoolean(config.obligatorio)) add('La obligatoriedad debe ser booleana.');
  if (typeof config.formato_requerido !== 'string') {
    add('La expresión regular debe ser texto.');
  }
  if (config.formato_requerido) {
    try { new RegExp(config.formato_requerido); } catch { add('La expresión regular no es válida.'); }
  }
}

function validateMenu(config, add) {
  if (!isNonEmptyText(config.pregunta)) add('La pregunta del menú es obligatoria.');
  if (!isBoolean(config.obligatorio)) add('La obligatoriedad debe ser booleana.');
  if (!isBoolean(config.multiple)) add('La selección múltiple debe ser booleana.');
  if (config.multiple === true) {
    add('La selección múltiple no es compatible con las ramas actuales; desactívala para continuar.');
  }
  const options = Array.isArray(config.opciones) ? config.opciones : [];
  if (!options.length) add('Agrega al menos una opción.');
  if (options.some((option) => !isNonEmptyText(option?.etiqueta) ||
    option?.valor == null || String(option.valor).trim() === '')) {
    add('Cada opción necesita etiqueta y valor.');
  }
  if (options.some((option) => !isNonEmptyText(option?.id))) {
    add('Cada opción necesita un identificador.');
  }
  if (new Set(options.map((option) => option?.id)).size !== options.length) {
    add('Los identificadores de las opciones deben ser únicos.');
  }
  if (options.some((option) => !isEnum(option?.tipo_dato, ['string', 'number', 'boolean']))) {
    add('Cada opción debe usar un tipo de dato compatible.');
  }
  if (options.some((option) => !isBoolean(option?.reset))) {
    add('El reinicio de contexto de cada opción debe ser booleano.');
  }
  if (options.some((option) => !isEnum(option?.accion?.tipo, ['ninguna', 'navegacion']))) {
    add('Cada opción debe usar una acción compatible.');
  }
  if (options.some((option) => option?.accion?.tipo === 'navegacion' &&
    !isNonEmptyText(option?.accion?.destino))) {
    add('Completa el destino de cada acción de navegación.');
  }
  if (options.some((option) => option?.tipo_dato === 'number' &&
    !isNumberLike(option?.valor))) {
    add('Los valores de opciones numéricas deben ser números válidos.');
  }
  if (options.some((option) => option?.tipo_dato === 'boolean' &&
    ![true, false, 'true', 'false'].includes(option?.valor))) {
    add('Los valores de opciones booleanas deben ser true o false.');
  }
}

function validateCondition(config, add) {
  const conditions = Array.isArray(config.condiciones) ? config.condiciones : [];
  if (!isBoolean(config.incluir_default)) {
    add('La opción de salida por defecto debe ser booleana.');
  }
  if (!conditions.length) add('Agrega al menos una regla.');
  const supportedOperators = new Set([
    '==', '!=', '>', '<', '>=', '<=', 'contains', 'starts_with', 'ends_with', 'empty', 'not_empty',
  ]);
  if (conditions.some((condition) => !supportedOperators.has(condition.operador))) {
    add('Hay un operador de condición no compatible.');
  }
  if (conditions.some((condition) => !isNonEmptyText(condition?.etiqueta))) {
    add('Cada regla necesita un nombre de salida.');
  }
  if (conditions.some((condition) => !['empty', 'not_empty'].includes(condition.operador) &&
    String(condition.valor ?? '').trim() === '')) {
    add('Completa el valor de cada regla que lo requiera.');
  }
  if (conditions.some((condition) => !isNonEmptyText(condition?.id))) {
    add('Cada regla necesita un identificador.');
  }
  if (new Set(conditions.map((condition) => condition?.id)).size !== conditions.length) {
    add('Los identificadores de las condiciones deben ser únicos.');
  }
  if (conditions.some((condition) => !isBoolean(condition?.reset))) {
    add('El reinicio de contexto de cada regla debe ser booleano.');
  }
}

function validateDatabaseQuery(config, add) {
  if (!isNonEmptyText(config.conexion)) add('Indica la conexión de datos.');
  if (!isNonEmptyText(config.tabla)) add('Indica la tabla a consultar.');
  if (!isNonEmptyText(config.columnas)) add('Indica las columnas a consultar.');
  if (!isEnum(config.where_operator, ['AND', 'OR'])) {
    add('El operador para combinar filtros debe ser AND u OR.');
  }
  if (!isEnum(config.direccion, ['ASC', 'DESC'])) {
    add('La dirección de ordenamiento debe ser ASC o DESC.');
  }
  if (config.ordenar_por !== '' && !isNonEmptyText(config.ordenar_por)) {
    add('El campo de ordenamiento debe ser texto o quedar vacío.');
  }
  if (!isNumberLike(config.limite) || !Number.isInteger(Number(config.limite)) ||
    Number(config.limite) < 1) {
    add('El límite debe ser un entero mayor que cero.');
  }
  const joins = Array.isArray(config.joins) ? config.joins : [];
  if (!Array.isArray(config.joins)) add('Las uniones deben ser una lista.');
  joins.forEach((join, index) => {
    const item = join || {};
    if (!isEnum(item.tipo, ['INNER', 'LEFT'])) {
      add(`El tipo de la unión ${index + 1} debe ser INNER o LEFT.`);
    }
    if (!String(item.tabla || '').trim()) add(`Indica la tabla de la unión ${index + 1}.`);
    if (!String(item.campo || '').trim()) add(`Indica el campo de origen de la unión ${index + 1}.`);
    if (!String(item.campo_relacionado || '').trim()) {
      add(`Indica el campo relacionado de la unión ${index + 1}.`);
    }
  });
  const conditions = Array.isArray(config.condiciones) ? config.condiciones : [];
  if (!Array.isArray(config.condiciones)) add('Los filtros deben ser una lista.');
  const supportedWhereOperators = ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IS NULL', 'IS NOT NULL'];
  if (conditions.some((where) => !isEnum(where?.operador, supportedWhereOperators))) {
    add('Hay un operador de filtro no compatible.');
  }
  if (conditions.some((where) => !isNonEmptyText(where?.campo))) {
    add('Completa el campo de cada filtro.');
  }
}

function validateDatabaseResponse(config, add) {
  if (!isNonEmptyText(config.title)) add('El título de resultados es obligatorio.');
  if (!isNonEmptyText(config.itemTemplate)) add('La plantilla por elemento es obligatoria.');
  if (!isEnum(config.view, ['list', 'table'])) add('La vista debe ser list o table.');
}

function validateSelectItem(config, add) {
  if (!isNonEmptyText(config.variable_lista)) add('Indica la variable con la lista.');
  if (!isNonEmptyText(config.variable_indice)) add('Indica la variable con la posición.');
  if (!isNonEmptyText(config.variable_salida)) {
    add('Indica la variable donde guardar el elemento seleccionado.');
  }
}

function validateTransform(config, add) {
  const operations = ['trim_lowercase', 'trim', 'lowercase', 'uppercase', 'select_by_index', 'count'];
  if (!isEnum(config.operacion, operations)) add('La operación de transformación no es compatible.');
  if (!isNonEmptyText(config.origen)) add('Indica la variable de origen.');
  if (!isNonEmptyText(config.destino)) add('Indica la variable de destino.');
  if (config.operacion === 'select_by_index' &&
    (!isNumberLike(config.indice) || !Number.isInteger(Number(config.indice)) ||
      Number(config.indice) < 0)) {
    add('El índice debe ser un entero igual o mayor que cero.');
  }
}

function validateTemplate(config, add) {
  if (!isNonEmptyText(config.variable_entrada)) add('Indica la variable de entrada.');
  if (!isNonEmptyText(config.variable_salida)) add('Indica la variable de salida.');
  if (!isNonEmptyText(config.item)) add('La plantilla por elemento es obligatoria.');
  if (typeof config.separator !== 'string') add('El separador debe ser texto.');
  if (typeof config.empty !== 'string') add('El texto para una lista vacía debe ser texto.');
}

const configValidators = {
  mensaje: validateMessage,
  entrada: validateInput,
  menu: validateMenu,
  condicion: validateCondition,
  database_query: validateDatabaseQuery,
  database_response: validateDatabaseResponse,
  select_item: validateSelectItem,
  transform: validateTransform,
  plantilla: validateTemplate,
};

export function validateNodeConfig(node) {
  const issues = [];
  const config = node.config || {};
  const add = (message) => issues.push(message);
  if (!String(node.titulo || '').trim()) add('El título del nodo es obligatorio.');
  if (Object.prototype.hasOwnProperty.call(configValidators, node.tipo)) {
    configValidators[node.tipo](config, add);
  }
  return issues;
}
