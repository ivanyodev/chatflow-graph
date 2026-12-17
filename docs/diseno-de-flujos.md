# Diseño de flujos

Esta guía presenta patrones reutilizables para combinar los nodos del catálogo. No presupone un canal, una base de datos ni una conversación específica.

## Antes de conectar nodos

1. Define qué información necesita el usuario y qué resultado debe obtener.
2. Identifica los datos que entran al flujo, los que produce cada nodo y los que deben venir de una integración externa.
3. Dibuja el camino principal y, por separado, las alternativas: formato inválido, respuesta no reconocida, lista vacía y error externo.
4. Decide qué respuestas terminan la conversación y cuáles regresan a un menú o a una entrada.

Marca explícitamente un nodo como inicial y marca los nodos sin continuación como finales intencionales desde sus propiedades. La marca final aplica al nodo completo; si solo una rama termina, conéctala a un nodo final separado. El editor selecciona el primer nodo nuevo como inicial y mantiene un único nodo inicial.

## Patrones de composición

### Capturar información

Usa **Entrada** para recopilar un valor. Continúa por la salida válida hacia el siguiente paso y conecta la salida de formato inválido a una corrección, por ejemplo un **Menú** con reintento o salida.

Para respuestas que admiten varias alternativas, usa **Menú** en lugar de pedir al usuario que escriba una palabra libre. Si se necesita normalizar una entrada de texto, colócala después de Entrada con **Transformación**.

### Tomar una decisión

- Usa **Menú** cuando la persona debe escoger.
- Usa **Condición** cuando el flujo debe decidir a partir de una variable.
- Ordena las condiciones desde la más específica a la más general; la primera verdadera gana.
- Conecta la salida por defecto para cubrir valores no contemplados.

### Consultar y procesar datos

Un patrón habitual es **Entrada → Transformación → Consulta de datos**. Desde la consulta conecta:

- **Éxito** a Resultados, Seleccionar ítem o un Mensaje, según lo que se hará con los registros.
- **Sin resultados** a un Mensaje y una opción para corregir la búsqueda.
- **Error** a una respuesta segura y una alternativa de recuperación.

Usa **Resultados** para preparar una presentación de registros y **Seleccionar ítem** si el usuario debe elegir uno. Usa **Plantilla** para construir texto a partir de una colección sin necesitar una vista de lista/tabla.

### Reutilizar rutas

Conecta varias opciones a un nodo compartido cuando el siguiente paso sea realmente el mismo. Mantén separadas las ramas que requieren respuestas o validaciones distintas; así se evitan mensajes ambiguos y variables con significados diferentes.

## Variables y datos

- Elige nombres descriptivos y estables. El nombre se escribe sin llaves en los campos de variables; las plantillas usan `{{nombre}}`.
- Para valores de objetos, usa referencias como `{{registro.campo}}`. La validación del editor puede verificar la variable raíz, pero no el nombre de la propiedad.
- Declara en `variablesExternas` los valores que el runtime entrega al iniciar o continuar la conversación. No confíes en datos externos que no tengan una fuente definida.
- Produce cada variable antes de consumirla en el camino que la necesita. La validación actual solo comprueba que exista otro nodo productor; no comprueba que sea alcanzable ni que se ejecute antes.
- Evita reutilizar un mismo nombre para resultados diferentes en ramas distintas; facilita el seguimiento del contexto.

## Reglas del grafo en el editor

- Cada salida admite como máximo una conexión; un mismo nodo puede recibir varias entradas visuales para reunir ramas.
- El editor impide autoconexiones y ciclos en conexiones visuales. Los enlaces de navegación se incluyen en el análisis y generan una advertencia si forman un ciclo.
- Los destinos de navegación definidos en opciones de Menú se muestran con enlaces discontinuos. La validación comprueba que el destino exista y considera estos enlaces al detectar ciclos.
- Las salidas sin conectar se muestran como advertencias. Marca el nodo como final solo si ninguna de sus ramas continúa; para terminar una rama específica, conéctala a un nodo final separado.
- Los retornos por navegación (por ejemplo, reintentar una entrada o volver a un menú) son ciclos posibles e intencionales; revísalos como advertencias y define una salida de recuperación clara.
- Si eliminas una opción de Menú o una regla de Condición, revisa sus conexiones: las ramas se identifican por esos elementos y pueden desaparecer al editar.

## Claridad y recuperación

- Usa títulos de nodo que expliquen su función, y etiquetas que distingan las ramas.
- Separa el contenido que informa del menú que espera una respuesta cuando el canal lo requiera.
- Para cada operación externa, diseña rutas de éxito, lista vacía y error.
- Limita los reintentos y define qué ocurre después del último intento en el runtime.
- Mantén caminos de retorno explícitos a un punto útil, sin dejar al usuario en una espera sin contexto.

## Validación antes de entregar

Importa el flujo y resuelve las alertas del nodo o de las variables. Comprueba que:

- cada variable usada tenga un productor o una declaración externa;
- los formatos y valores de condición cubran los casos esperados;
- las consultas tengan rutas para sus tres resultados;
- las ramas importantes estén conectadas y los destinos de navegación existan;
- exista un solo nodo inicial y las terminaciones intencionales estén marcadas.

La validación estática no ejecuta el diálogo ni confirma que los datos, servicios o respuestas del canal existan.
