# Guía para implementar un runtime compatible con Flow Builder

Esta guía define cómo interpretar el formato y el comportamiento que el editor sí declara. Para el detalle exhaustivo de campos y valores por defecto, consulta el [catálogo técnico de nodos](./nodos.md). Distingue las reglas del editor de las decisiones que el código todavía no fija y que deben definirse, probarse y documentarse al implementar un ejecutor.

## 1. Formato exportado

El formato actual usa `schema: "flowbuilder/1"`. Un archivo contiene:

```json
{
  "schema": "flowbuilder/1",
  "name": "Nombre del flujo",
  "exportedAt": "fecha ISO-8601",
  "variablesExternas": ["empresa_id"],
  "nodes": [],
  "edges": [],
  "view": { "x": 0, "y": 0, "zoom": 1 }
}
```

`nodes` y `edges` son obligatorios para importar. `variablesExternas` puede omitirse si está vacío. `name`, `exportedAt` y `view` son metadatos del editor; la posición y el zoom no alteran la ejecución. El runtime debe rechazar un `schema` que no soporte en vez de adivinar una migración.

Cada nodo tiene `id`, `tipo`, `categoria`, `titulo`, `fecha_creado`, `fecha_modificado`, `x`, `y`, `ancho`, `alto`, `es_inicio`, `es_final` y `config`. `tipo` determina el esquema de `config`; `categoria` y los datos de diseño no son rutas de ejecución. El editor normaliza la categoría al importar. Los marcadores de inicio y final deben estar presentes como booleanos en los flujos nuevos.

Una conexión visual tiene esta forma:

```json
{
  "id": "edge-id",
  "from": { "node": "source-id", "port": "0" },
  "to": { "node": "target-id" }
}
```

Los puertos se guardan como cadenas numéricas desde `"0"`. El nodo destino no tiene índice de entrada: varias ramas pueden converger en el mismo nodo. Una opción de Menú con `accion.tipo: "navegacion"` guarda su destino en `config.opciones[i].accion.destino` y no tiene una arista visual desde ese puerto.

## 2. Carga, validación e inicio

El importador completa algunos campos ausentes y normaliza configuraciones de Menú, Condición y Consulta de datos. También comprueba estructura, nodos y referencias de las conexiones, puertos duplicados y ciclos visuales. Después ejecuta la validación de configuración y variables. El editor puede cargar un flujo con errores de configuración para permitir corregirlo; la exportación bloquea errores, pero permite advertencias.

Antes de ejecutar, el runtime debe volver a validar el archivo y exigir:

- Un único nodo con `es_inicio: true`. El editor advierte si no existe, pero no infiere el inicio por el orden.
- IDs únicos y destinos existentes.
- Tipos y configuraciones compatibles con `flowbuilder/1`.
- Puertos válidos, sin más de una conexión visual por salida.
- Ninguna conexión saliente desde un nodo marcado `es_final`.
- Ninguna salida alcanzable sin conexión, salvo que el nodo esté marcado como final.

`es_final` marca el nodo completo. El runtime debe ejecutar el efecto del nodo y detener esa ruta cuando termine; no debe buscar una salida posterior. Para terminar una sola rama, el flujo debe conectarla a un nodo final separado.

El editor rechaza ciclos compuestos solo por aristas visuales. Los ciclos que contienen navegaciones directas de Menú se permiten y se advierten. Esos retornos pueden ser reintentos o vueltas a menús; el runtime debe permitirlos de forma controlada y aplicar un límite de pasos/transiciones por ejecución para evitar bucles no acotados.

## 3. Variables y contexto

Mantén el contexto aislado por conversación. `variablesExternas` declara nombres, no valores: el runtime debe recibir sus valores desde una fuente confiable y validar que existan antes de ejecutar los nodos que los consumen.

- Los nombres son identificadores sin llaves, comienzan con letra ASCII o `_` y continúan con letras, números o `_`.
- El editor reconoce referencias `{{nombre}}` y rutas `{{objeto.campo}}`; valida la raíz, no la existencia de cada propiedad.
- Entrada, Menú, Consulta de datos, Resultados, Seleccionar ítem, Transformación y Plantilla producen variables. Mensaje y Condición no producen variables.
- El análisis del editor solo comprueba que exista algún productor declarado en el flujo; no garantiza que se ejecute antes, que sea alcanzable ni que haya un único productor.
- El runtime debe fallar explícitamente ante una variable ausente o una ruta de propiedad inválida. No debe sustituirla silenciosamente por texto vacío o un valor inventado.
- Una salida de nodo no puede compartir nombre con una variable externa según la validación del editor.

Las opciones `reset` de Menú y Condición se guardan en la configuración, pero el editor no define qué datos se limpian ni cuándo. Antes de implementar este campo, establece una política determinista que preserve las variables externas y los datos técnicos necesarios; no ignores `reset` ni borres todo el estado sin contrato.

## 4. Resolución de rutas

Al completar un nodo, el runtime obtiene el índice de salida seleccionado por la semántica del nodo:

1. Si el nodo es final, termina esa ruta.
2. Si el Menú seleccionó una opción con `accion.tipo: "navegacion"`, continúa directamente en `destino`; no consultes una arista visual para ese puerto.
3. En los demás casos, busca la arista visual cuyo `from.node` y `from.port` coincidan.
4. Si no existe destino para una salida no final, trata el flujo como configuración incompleta. No avances a un nodo por orden ni simules éxito.

La salida por defecto de Menú tiene el índice `opciones.length`. La salida por defecto de Condición tiene el índice `condiciones.length` cuando `incluir_default` es `true`. El editor avisa de salidas desconectadas, pero esas advertencias no impiden exportar; por eso el runtime debe validar nuevamente.

## 5. Comportamiento de los nodos

### Mensaje (`mensaje`)

Resuelve las referencias de `config.texto`, envía el mensaje y continúa por la salida `0` (`Siguiente`). `retraso_ms` es un retraso no negativo en milisegundos. Avanza solo después de confirmar el envío; registra o devuelve fallos de transporte.

### Entrada (`entrada`)

Presenta `pregunta`, espera una respuesta y almacena el valor en `variable`. `tipo_dato` admite `texto`, `numero`, `email` y `fecha`; `obligatorio` indica si puede aceptarse una respuesta vacía.

- Sin `formato_requerido`, la única salida es `0` (`Siguiente`).
- Con expresión regular, `0` es respuesta válida y `1` es formato inválido.
- El editor valida que la expresión se pueda compilar y la prueba con `RegExp` de JavaScript. Si el runtime usa otro motor de expresiones regulares, debe limitarse a una sintaxis compatible o documentar y probar las diferencias.
- La expresión no se ancla automáticamente al texto completo. Para exigir coincidencia completa, el patrón debe incluir `^` y `$`.
- El esquema no define una salida separada para tipo incorrecto o respuesta obligatoria vacía. El runtime debe volver a solicitar el dato en el mismo nodo o aplicar una política de error explícita; no debe enviarlo por la rama válida.

### Menú (`menu`)

Presenta `pregunta`, espera una selección única y guarda el `valor` elegido en `variable`. `multiple` debe ser `false`; el editor reporta la selección múltiple como error.

- Las salidas de opciones se numeran por posición, comenzando en `0`; la salida siguiente (`opciones.length`) es `Por defecto`.
- `accion.tipo: "ninguna"` usa la conexión visual de esa opción.
- `accion.tipo: "navegacion"` salta al nodo indicado por `destino`; ese puerto no debe tener conexión visual.
- Una selección que no coincide con ninguna opción usa la salida por defecto.
- `tipo_dato` puede ser `string`, `number` o `boolean`. `valor` puede llegar como número/booleano o como texto compatible; el editor de propiedades lo edita como texto. El runtime debe interpretarlo según `tipo_dato`, sin conversiones ambiguas.

El editor no define normalización de texto, comparación insensible a mayúsculas, sinónimos ni conversión de tipos de la respuesta del canal. El runtime debe especificar cómo compara selecciones y probar especialmente valores numéricos y booleanos. `obligatorio` y `reset` también requieren el comportamiento de ejecución descrito en la sección de contratos pendientes.

### Condición (`condicion`)

Evalúa `condiciones` en orden y elige la primera que resulte verdadera. La salida de cada regla corresponde a su índice; `Por defecto` es la salida `condiciones.length` si `incluir_default` es `true`.

Operadores admitidos: `==`, `!=`, `>`, `<`, `>=`, `<=`, `contains`, `starts_with`, `ends_with`, `empty` y `not_empty`. Los valores pueden contener referencias de plantilla, excepto que `empty` y `not_empty` no requieren `valor`.

El editor no impone coerción, comparación numérica, sensibilidad a mayúsculas ni semántica para `null`. El runtime debe establecer esas reglas de forma consistente, aplicar operadores solo a tipos compatibles y no evaluar las reglas posteriores después de la primera coincidencia.

### Consulta de datos (`database_query`)

Construye la consulta desde la configuración estructurada; `consulta`, si aparece como campo heredado, es solo referencia y no debe ejecutarse como SQL.

- `conexion`: alias que el runtime resuelve a una conexión autorizada.
- `tabla`, `columnas`, `joins` (`INNER` o `LEFT`), `condiciones`, `where_operator` (`AND` o `OR`), `ordenar_por`, `direccion` (`ASC` o `DESC`) y `limite` determinan la lectura.
- Cada filtro incluye `campo`, `operador` y `valor`. `IS NULL` e `IS NOT NULL` no usan valor. Para los demás operadores, `valor: ""` es una cadena vacía; no equivale a `NULL`.
- Resuelve referencias en los valores y enlázalos como parámetros. Los identificadores de tablas, columnas, uniones y ordenamientos no son valores enlazables: deben validarse contra una lista permitida.
- Guarda la colección en `guardar_en`.
- Salida `0` (`Éxito`): hay filas. Salida `1` (`Sin resultados`): consulta correcta sin filas. Salida `2` (`Error`): fallo de conexión o consulta.

La validación del editor no comprueba el esquema de base de datos ni ejecuta la consulta. Aplica límites, tiempos de espera y permisos mínimos; no expongas detalles técnicos al usuario.

### Resultados (`database_response`)

Lee la colección `sourceVariable`; presenta `title`, `view` (`list` o `table`) y `itemTemplate` por cada elemento; usa `empty` cuando la colección esté vacía y guarda el texto formateado en `variable`. El marcador `{{index}}` se numera desde `1`. Su única salida es `0` (`Siguiente`).

### Seleccionar ítem (`select_item`)

Lee la lista en `variable_lista` y la posición en `variable_indice`. La posición es base 1. Si está dentro del rango, guarda el objeto completo en `variable_salida` y usa la salida `0` (`Seleccionado`); si no es válida, usa la salida `1` (`No encontrado`). No sustituyas un índice inválido por otro elemento.

### Transformación (`transform`)

Lee `origen`, aplica `operacion` y guarda el resultado en `destino`. Las operaciones registradas son `trim_lowercase`, `trim`, `lowercase`, `uppercase`, `select_by_index` y `count`. `select_by_index` usa un `indice` entero base 0.

El editor no define el comportamiento para tipos incompatibles, valores nulos o índices fuera del rango. El runtime debe definir y probar esos casos y devolver un error explícito; no debe inventar un resultado válido.

### Plantilla (`plantilla`)

Recorre la lista `variable_entrada`, renderiza `item` por elemento, une los textos con `separator`, usa `empty` si no hay elementos y guarda el resultado en `variable_salida`. Su única salida es `0` (`Siguiente`).

## 6. Contratos pendientes antes de implementar

El registro del editor no resuelve estos detalles. El equipo que implemente el runtime debe elegirlos y documentarlos en pruebas:

1. Alcance y momento exacto de `reset`.
2. Conversión y comparación de respuestas de Menú según `tipo_dato`.
3. Reintento de Entrada para respuestas vacías, tipos incorrectos y expresiones regulares.
4. Coerción y semántica de cada operador de Condición, incluidos `null` y tipos distintos.
5. Tipos admitidos por cada operación de Transformación, especialmente `count` y selección por índice.
6. Representación de resultados, campos faltantes y errores de consulta.
7. Política para una salida no conectada en un flujo importado con advertencias.
8. Límite de pasos/transiciones para ciclos intencionales de navegación.

No implementes una política distinta en cada nodo ni uses valores por defecto silenciosos. Una ejecución debe terminar en un nodo final, esperar una entrada, continuar por una salida válida o informar un error identificable.

## 7. Seguridad, persistencia y pruebas

- Aísla y persiste el estado por conversación; no compartas variables entre usuarios.
- Persiste la espera de respuesta y el contexto antes de confirmar envíos o transiciones.
- Usa idempotencia y límites para eventos repetidos, reintentos y ciclos.
- Registra errores técnicos con un identificador de correlación y muestra mensajes seguros.
- No evalúes plantillas como código.
- Valida y parametriza consultas como se describe arriba.
- Prueba cada tipo de nodo, cada salida, los casos vacíos y de error, convergencias, navegación directa, nodos finales y variables externas.
- Prueba una importación/exportación de `flowbuilder/1` y verifica que el runtime rechace configuraciones que el editor solo advierte.

El Flow Builder no provee transporte de mensajes, almacenamiento de conversaciones, valores de variables externas, conexión de base de datos, autenticación ni ejecución de nodos. Son responsabilidades del runtime.
