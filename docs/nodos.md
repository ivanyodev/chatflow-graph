# Catálogo técnico y uso de nodos

Este catálogo describe los tipos registrados en `assets/js/nodes/registry.js`. El editor permite crear, configurar y conectar nodos; no ejecuta conversaciones, consultas ni transformaciones. La ejecución de cada configuración corresponde a un runtime.

## Modelo común de nodos y conexiones

Cada nodo tiene propiedades comunes además de su configuración específica:

| Propiedad | Tipo / regla |
|---|---|
| `id` | Identificador único generado al crear el nodo. En propiedades es de solo lectura; al importar, si falta, el editor lo genera. |
| `tipo` | Clave del registro del nodo, por ejemplo `mensaje`, `entrada` o `database_query`. |
| `titulo` | Texto editable y obligatorio. Se usa como nombre visible, no como identificador de ruta. |
| `categoria` | Categoría definida por el tipo; se normaliza al importar y es de solo lectura en Propiedades. |
| `fecha_creado`, `fecha_modificado` | Marcas de tiempo administradas al crear o editar. |
| `x`, `y` | Coordenadas finitas del nodo en el lienzo. |
| `ancho`, `alto` | Dimensiones positivas. |
| `es_inicio`, `es_final` | Marcas booleanas para identificar el nodo inicial y finales intencionales en el editor. Solo puede haber un nodo inicial. |
| `config` | Propiedades específicas del tipo. Al crear/importar, el editor combina valores predeterminados con la configuración recibida. |

Una conexión del grafo identifica un origen y un destino: `from.node` + `from.port` → `to.node`. El puerto se guarda como cadena numérica (`"0"`, `"1"`, etc.); el destino no tiene un índice de entrada. Cada puerto de salida admite una conexión y un nodo puede recibir varias conexiones visuales. El editor rechaza ciclos visuales, autoconexiones, puertos inválidos y conexiones duplicadas. Los ciclos que incluyen enlaces directos de navegación se permiten y se muestran como advertencias. Al editar, conserva ramas de Menú y Condición por sus IDs internos; para los demás tipos, las asocia por índice. Elimina las conexiones de ramas que ya no existen.

`es_inicio` identifica el único nodo inicial. `es_final` marca el nodo completo como final intencional; sus puertos de salida se deshabilitan y la validación avisa si todavía tiene conexiones. Si solo una rama debe terminar, conéctala a un nodo final separado.

Las referencias de plantilla aceptan `{{variable}}` y rutas `{{objeto.campo}}`. Los campos que reciben el nombre de una variable usan el nombre sin llaves. Los identificadores válidos comienzan con letra ASCII o `_` y continúan con letras, números o `_`.

Al cambiar el tipo de un nodo desde Propiedades, el editor reemplaza su configuración por los valores predeterminados del nuevo tipo. Las conexiones salientes se conservan solo si pueden asociarse a una salida del tipo nuevo; las conexiones que ya no correspondan se eliminan.

## Mensaje (`mensaje`)

**Propósito y uso:** envía texto sin esperar una respuesta. Úsalo para saludos, instrucciones, confirmaciones, avisos y para mostrar valores ya disponibles. Si necesitas capturar una respuesta, usa Entrada o Menú.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `texto` | Texto; predeterminado `Hola, ¿en qué puedo ayudarte?` | Obligatorio, no puede quedar vacío; admite referencias de plantilla. |
| `retraso_ms` | Número; predeterminado `0` | Debe ser finito y mayor o igual a cero. |

### Datos y salidas

- **Consume:** referencias de variable que aparezcan en `texto`.
- **Produce variable:** ninguna.
- **Salida `0` (`Siguiente`):** continuación única.

El editor comprueba la sintaxis y declaración de referencias; el runtime debe resolver las variables, aplicar el retraso y enviar el mensaje.

## Entrada (`entrada`)

**Propósito y uso:** solicita un dato al usuario y lo guarda. Úsala para recopilar texto, números, fechas, correo u otros valores que deban validarse. Usa Menú si la respuesta debe elegirse de un conjunto fijo.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `pregunta` | Texto; predeterminado `¿Cuál es tu nombre?` | Obligatoria, no puede quedar vacía; admite referencias de plantilla. |
| `variable` | Nombre de variable; predeterminado `respuesta` | Variable de salida; se escribe sin llaves y se valida como identificador. |
| `tipo_dato` | Enumeración: `texto`, `numero`, `email`, `fecha`; predeterminado `texto` | Define el tipo que debe validar el runtime. |
| `obligatorio` | Booleano; predeterminado `true` | Indica si el runtime puede aceptar una respuesta vacía. |
| `formato_requerido` | Cadena de expresión regular; predeterminado vacío | Opcional. Si no está vacía, el editor comprueba que la expresión se pueda compilar, no que un dato concreto coincida. |

### Datos y salidas

- **Consume:** variables usadas en `pregunta`.
- **Produce:** el valor capturado en `variable`.
- **Sin `formato_requerido`:** salida `0` (`Siguiente`).
- **Con `formato_requerido`:** salida `0` (`Respuesta válida`) y salida `1` (`Formato inválido`).

La salida `1` solo aparece cuando hay una expresión regular configurada. La expresión inválida genera un error de configuración; el editor no valida respuestas concretas. El editor valida `tipo_dato` también al importar y ofrece un campo de prueba para comparar un valor de ejemplo con la expresión.

## Menú (`menu`)

**Propósito y uso:** presenta opciones y ramifica según la selección. Úsalo para elegir categorías, confirmar acciones o presentar alternativas de recuperación. Para una decisión automática sobre una variable, usa Condición.

### Configuración general

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `pregunta` | Texto; predeterminado `Elige una opción` | Admite referencias de plantilla. |
| `variable` | Nombre de variable; predeterminado `seleccion` | Guarda el valor seleccionado. Se escribe sin llaves. |
| `obligatorio` | Booleano; predeterminado `true` | Se valida como booleano; el editor muestra este ajuste en las propiedades. |
| `multiple` | Booleano; predeterminado `false` | Debe permanecer en `false`; la selección múltiple no es compatible con las ramas actuales y se reporta como error de configuración. |
| `opciones` | Arreglo de objetos | Se requiere al menos una opción para pasar la validación del nodo. |

Un nodo recién creado incluye dos opciones iniciales de ejemplo. Cada objeto de `opciones` maneja:

| Campo | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `id` | Identificador; generado si falta | Debe ser único dentro del nodo. La conexión visual se asocia a la opción por su ID y se reindexa al cambiar el orden. |
| `etiqueta` | Texto visible | Obligatoria y no vacía. |
| `valor` | Valor guardado; si falta, se deriva de la etiqueta | Obligatorio y no vacío. |
| `tipo_dato` | `string`, `number` o `boolean`; predeterminado `string` | Se valida el tipo y que los valores numéricos/booleanos tengan formato compatible. |
| `reset` | Booleano; predeterminado `false` | Marca que se reinicie contexto; el alcance del reinicio corresponde al runtime. |
| `accion` | Objeto; predeterminada `{ tipo: "ninguna" }` | `ninguna` usa la conexión visual; `navegacion` requiere `destino` existente. |

El importador también normaliza una lista heredada de opciones como texto separado por líneas y completa IDs, valores, tipos y acciones faltantes. La interfaz ofrece `string`, `number` y `boolean`; la validación comprueba tipos y valores compatibles. La interfaz ofrece las acciones `ninguna` y `navegacion`; la validación comprueba su tipo y destino. Al cambiar una opción a navegación, el editor elimina una conexión visual previa de ese puerto.

### Datos y salidas

- **Consume:** referencias de variable en `pregunta`.
- **Produce:** la selección en la variable `config.variable`.
- **Salidas:** una por opción en el orden de `opciones`; luego una salida `Por defecto`. El puerto `0` corresponde a la primera opción; el puerto por defecto es el índice inmediatamente posterior a la última opción.
- **Navegación:** una opción con `accion.tipo: "navegacion"` se representa mediante un enlace discontinuo al destino y no admite una conexión visual adicional desde ese puerto.

El editor comprueba cantidad mínima, etiquetas y valores no vacíos, IDs únicos y destinos requeridos/existentes. No exige que los valores de opciones sean únicos. La selección múltiple no es compatible con las ramas actuales y se reporta como error de configuración.

## Condición (`condicion`)

**Propósito y uso:** evalúa reglas en orden y continúa por la primera verdadera. Úsala para clasificar valores o estados sin pedir una elección al usuario.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `variable` | Nombre de variable; predeterminado `respuesta` | Se escribe sin llaves y debe estar declarada por otro nodo o como externa. |
| `condiciones` | Arreglo de objetos | Se requiere al menos una condición para pasar la validación. Un nodo nuevo comienza con una regla `Coincide` usando `empty`. |
| `incluir_default` | Booleano; predeterminado `true` | Controla si existe la salida por defecto. |

Cada condición contiene `id` (único), `etiqueta` (nombre de salida), `operador`, `valor` y opcionalmente `reset` (reiniciar contexto). Operadores admitidos: `==`, `!=`, `>`, `<`, `>=`, `<=`, `contains`, `starts_with`, `ends_with`, `empty` y `not_empty`. `valor` debe estar presente para todos salvo `empty` y `not_empty`; admite referencias de plantilla.

### Datos y salidas

- **Consume:** la variable evaluada y referencias en los valores de comparación.
- **Produce variable:** ninguna.
- **Salidas:** una por condición, en el mismo orden del arreglo; si `incluir_default` es verdadero, la salida siguiente es `Por defecto`.
- **Evaluación:** el runtime debe detenerse en la primera regla que coincida.

El editor valida que haya condiciones, operadores admitidos, nombres de salida, valores requeridos e IDs únicos; también normaliza `reset` como booleano. No infiere el tipo de la variable evaluada.

## Consulta de datos (`database_query`)

**Propósito y uso:** configura una consulta estructurada para buscar o recuperar datos. Úsala para búsquedas, comprobaciones y lecturas relacionadas; no sustituye al código de acceso a datos del runtime.

### Configuración general

| Campo en `config` | Tipo / valor predeterminado | Regla / comportamiento |
|---|---|---|
| `conexion` | Cadena; predeterminado `principal` | Alias de conexión que el runtime debe resolver. |
| `tabla` | Cadena; predeterminado `clientes` | Obligatoria, no puede estar vacía. |
| `columnas` | Cadena; predeterminado `id, nombre` | Campos seleccionados, separados por comas; el editor no valida el esquema. |
| `joins` | Arreglo; predeterminado vacío | Uniones que se aplican en orden. |
| `condiciones` | Arreglo; predeterminado vacío | Filtros de la consulta. |
| `where_operator` | `AND` o `OR`; predeterminado `AND` | Combina los filtros; la validación rechaza otros valores importados. |
| `ordenar_por` | Cadena; predeterminado vacío | Campo opcional de ordenamiento; no se valida contra el esquema. |
| `direccion` | `ASC` o `DESC`; predeterminado `ASC` | La validación rechaza otros valores importados. |
| `limite` | Entero; predeterminado `20` | Debe ser un entero mayor que cero. |
| `guardar_en` | Nombre de variable; predeterminado `resultado` | Variable donde el runtime guarda el arreglo de resultados. |

Cada objeto de `joins` contiene `tipo` (`INNER` o `LEFT`), `tabla`, `campo` y `campo_relacionado`. La validación exige un tipo compatible y que la tabla y ambos campos estén completos.

Cada objeto de `condiciones` contiene `id`, `campo`, `operador` y `valor`. El selector ofrece `=`, `!=`, `>`, `<`, `>=`, `<=`, `LIKE`, `IS NULL` y `IS NOT NULL`. Para los dos últimos no se muestra campo de valor ni se trata el valor como variable de entrada. En los demás operadores, el valor puede ser una cadena vacía; no equivale a `NULL`. El editor valida que `campo` no esté vacío y rechaza operadores importados desconocidos; no comprueba nombres de columnas contra un catálogo.

Si existe una propiedad heredada `consulta`, el editor la muestra como “Consulta SQL heredada (no ejecutada)”; no es una consulta ejecutada por Flow Builder.

### Datos y salidas

- **Consume:** variables de los valores de filtros, salvo `IS NULL` e `IS NOT NULL`.
- **Produce:** el arreglo de resultados en `guardar_en`.
- **Salida `0` (`Éxito`):** consulta con filas.
- **Salida `1` (`Sin resultados`):** consulta válida sin filas.
- **Salida `2` (`Error`):** falla técnica de ejecución.

El editor exige tabla, límite válido, uniones completas y campos de filtros. No ejecuta SQL, no comprueba conexión/esquema y no protege por sí mismo de identificadores o valores inseguros; el runtime debe validar identificadores y parametrizar valores.

## Resultados (`database_response`)

**Propósito y uso:** formatea una lista obtenida previamente para presentarla como lista o tabla. Elige Plantilla para una composición general sin las opciones de vista de este nodo.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `sourceVariable` | Nombre de variable; predeterminado `resultado` | Variable con el arreglo de entrada; se escribe sin llaves. |
| `title` | Texto; predeterminado `Resultados` | Título de presentación. |
| `itemTemplate` | Texto; predeterminado `{{index}}. {{nombre}}` | Obligatorio y no vacío; plantilla por fila. |
| `view` | `list` o `table`; predeterminado `list` | La validación rechaza valores fuera de estas opciones. |
| `empty` | Texto; predeterminado `No se encontraron resultados.` | Mensaje para lista vacía. |
| `variable` | Nombre de variable; predeterminado `resultados_formateados` | Variable de salida para el texto formateado. |

### Datos y salidas

- **Consume:** `sourceVariable`; el análisis de variables del editor comprueba esa referencia.
- **Produce:** texto formateado en `variable`.
- **Salida `0` (`Siguiente`):** continuación única.

`itemTemplate` puede referirse a campos de cada elemento e incluye el marcador predeterminado `{{index}}`, con base 1. El editor valida la sintaxis de las referencias, pero no puede comprobar los nombres de propiedades de cada fila.

La interfaz ofrece `list` y `table`; la validación también rechaza valores importados fuera de esas opciones.

## Seleccionar ítem (`select_item`)

**Propósito y uso:** recupera el elemento indicado dentro de una lista; úsalo después de presentar opciones numeradas. Si la posición ya es conocida internamente, Transformación puede ser más apropiada.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `variable_lista` | Nombre de variable; predeterminado `elementos` | Arreglo de elementos; se escribe sin llaves. |
| `variable_indice` | Nombre de variable; predeterminado `numero` | Posición seleccionada; se escribe sin llaves. |
| `variable_salida` | Nombre de variable; predeterminado `item_seleccionado` | Variable donde guardar el objeto; no puede estar vacía. |

### Datos y salidas

- **Consume:** las variables nombradas por `variable_lista` y `variable_indice`.
- **Produce:** el elemento completo en `variable_salida`.
- **Índice:** base 1; la primera posición es `1`.
- **Salida `0` (`Seleccionado`):** índice válido.
- **Salida `1` (`No encontrado`):** elemento/índice no seleccionable.

El análisis estático comprueba que las dos variables de entrada tengan productor o declaración externa, y valida el nombre de salida. El editor no valida la forma de la lista ni el tipo del índice.

## Transformación (`transform`)

**Propósito y uso:** obtiene un valor derivado de una variable. Úsala para normalizar texto, contar una colección o acceder a una posición conocida.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla / comportamiento |
|---|---|---|
| `origen` | Nombre de variable; predeterminado `respuesta` | Variable de entrada; se escribe sin llaves. |
| `operacion` | Enumeración; predeterminado `trim_lowercase` | Una de las operaciones descritas abajo. |
| `indice` | Entero; predeterminado `0` | Se muestra al elegir `select_by_index`; debe ser entero no negativo. Índice base 0. |
| `destino` | Nombre de variable; predeterminado `respuesta_limpia` | Variable donde guardar el resultado. |
| `expresion` | Cadena heredada, solo si ya existe | La interfaz la muestra como “Expresión heredada (solo referencia)”; no se ejecuta. |

Operaciones ofrecidas por la interfaz:

| Valor | Nombre en interfaz | Uso |
|---|---|---|
| `trim_lowercase` | Quitar espacios y pasar a minúsculas | Normaliza espacios exteriores y mayúsculas. |
| `trim` | Quitar espacios | Normaliza espacios exteriores. |
| `lowercase` | Pasar a minúsculas | Cambia mayúsculas/minúsculas. |
| `uppercase` | Pasar a mayúsculas | Cambia mayúsculas/minúsculas. |
| `select_by_index` | Seleccionar elemento por índice | Obtiene un elemento por índice base 0. |
| `count` | Contar elementos | Cuenta elementos de una colección. |

### Datos y salidas

- **Consume:** la variable `origen`.
- **Produce:** el resultado en `destino`.
- **Salida `0` (`Siguiente`):** continuación única.

El análisis estático valida que el origen exista y que el destino sea un nombre de variable. La validación comprueba que la operación pertenezca a la lista ofrecida y valida el índice para `select_by_index`; no comprueba el tipo del valor de origen.

## Plantilla (`plantilla`)

**Propósito y uso:** recorre una lista y une texto generado por elemento. Úsala para construir resúmenes; usa Resultados si necesitas una vista de lista/tabla y un título de presentación.

### Configuración

| Campo en `config` | Tipo / valor predeterminado | Regla del editor |
|---|---|---|
| `nombre` | Cadena; predeterminado `bienvenida` | Nombre descriptivo de plantilla. |
| `variable_entrada` | Nombre de variable; predeterminado `elementos` | Lista a recorrer; se escribe sin llaves. |
| `variable_salida` | Nombre de variable; predeterminado `texto_formateado` | Texto final producido. |
| `item` | Plantilla; predeterminado `{{texto}}` | Obligatoria y no vacía. |
| `separator` | Cadena; predeterminado salto de línea | Texto entre elementos. |
| `empty` | Cadena; predeterminado `No se encontraron elementos.` | Texto para una lista vacía. |

### Datos y salidas

- **Consume:** la variable `variable_entrada`.
- **Produce:** el texto resultante en `variable_salida`.
- **Salida `0` (`Siguiente`):** continuación única.

El análisis estático comprueba la variable de entrada y valida el nombre de salida. También comprueba la sintaxis de referencias en `item`, pero no puede verificar nombres de propiedades de cada elemento.

## Variables y validación estática

El analizador de variables reconoce como salidas las variables configuradas en Entrada, Menú, Consulta de datos, Resultados, Seleccionar ítem, Transformación y Plantilla. Mensaje y Condición no producen variables. Las variables externas (`variablesExternas`) también cuentan como declaradas y se administran desde el botón **Variables** de la barra superior.

Para referencias de plantilla, el analizador acepta `{{nombre}}` o `{{objeto.campo}}`; valida la raíz y que exista en otro nodo o como variable externa. Para campos de entrada que esperan un nombre, exige el identificador sin llaves. Las referencias a propiedades de objetos no se pueden verificar por el código.

La comprobación de productores es estática y global: puede aceptar un productor desconectado o situado después del consumidor. No demuestra que la variable exista en el camino de ejecución real. En el lienzo, los problemas de variables se muestran en las propiedades y las conexiones relacionadas se marcan visualmente.

`validateFlow` también comprueba que las variables externas sean una lista de identificadores válidos y únicos, y que una salida de nodo no use el mismo nombre que una variable externa. Además comprueba IDs de nodos y conexiones, tipos conocidos, posiciones y dimensiones, configuración específica, referencias de navegación, puertos, ciclos, marcas de inicio/final y salidas sin conexión. La importación normaliza configuraciones y muestra los errores y advertencias encontrados; la exportación bloquea los errores de `validateFlow`, pero permite advertencias.

### Contrato del archivo exportado

El editor exporta `schema: "flowbuilder/1"`, `name`, `exportedAt`, `nodes`, `edges` y `view`; `variablesExternas` se omite si no contiene nombres. `nodes` y `edges` son obligatorios al importar. La vista y los metadatos de posición no cambian la semántica conversacional.

Cada arista visual guarda `from: { node, port }` y `to: { node }`; `port` es una cadena numérica y el nodo destino no tiene puerto de entrada. Las acciones `navegacion` de Menú están en `config.opciones[i].accion.destino`, fuera de `edges`. No conectes visualmente el puerto de una opción que use esa acción.

Debe existir como máximo un nodo con `es_inicio: true`; si falta, el editor advierte, pero permite exportar. `es_final: true` se aplica al nodo completo, no a una rama: sus salidas no deben estar conectadas. Los ciclos visuales y las referencias inválidas impiden una importación válida; los ciclos que incluyen navegación se permiten con advertencia. Las salidas no conectadas también producen advertencias y no bloquean la exportación.
