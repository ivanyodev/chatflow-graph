# Chatflow Graph

Chatflow Graph es un editor visual para diseñar conversaciones guiadas con nodos reutilizables. Permite organizar interacciones, lógica y operaciones de datos en un grafo, validarlo e importar o exportar su definición. No contiene un motor que converse con usuarios ni un backend de datos.

## Inicio rápido

La aplicación usa módulos JavaScript del navegador; sírvela desde un servidor HTTP local:

- **XAMPP:** inicia Apache y abre `http://localhost/flow-builder/`.
- **Python:** desde la carpeta del proyecto ejecuta `python -m http.server 8000` y abre `http://localhost:8000`.

No hay un proceso de compilación ni dependencias JavaScript instalables configurados en el proyecto.

## Uso del editor

1. Arrastra un nodo desde el panel **Componentes** al lienzo, o usa el botón `+` del nodo.
2. Haz clic derecho en el nodo para editar sus propiedades.
3. Arrastra desde una salida hasta otra tarjeta para crear una conexión. Varias salidas pueden converger en el mismo nodo.
4. Usa el lienzo para mover nodos, desplazar el grafo y controlar el zoom.
5. Marca el nodo inicial y las terminaciones intencionales desde las propiedades. El primer nodo nuevo se marca inicialmente.
6. Administra variables externas con el botón **Variables** de la barra superior.
7. Importa una definición existente o exporta el trabajo actual. Los archivos exportados usan el nombre `export_AAAA-MM-DD_HH-mm-ss_milisegundos.json` para evitar colisiones. La importación muestra errores y advertencias; la exportación bloquea errores y permite advertencias por salidas pendientes o ciclos de navegación. El estado se mantiene en memoria; el editor advierte de cambios sin guardar, pero no los guarda automáticamente.

Las opciones de Menú con acción de navegación se representan como enlaces directos discontinuos, no como conexiones visuales. El editor bloquea ciclos visuales y advierte sobre ciclos que incluyen navegación; un retorno intencional puede importarse y exportarse con advertencia.

La paleta se genera a partir del registro de tipos en `assets/js/nodes/registry.js`. La [guía de nodos](./docs/nodos.md) describe sus propiedades, datos, salidas y escenarios de uso.

## Nodos disponibles

| Nodo | Rol general |
|---|---|
| Mensaje | Comunicar texto al usuario y mostrar datos del contexto. |
| Entrada | Recibir y validar una respuesta. |
| Menú | Ofrecer opciones y dirigir la conversación según la selección. |
| Condición | Evaluar reglas sobre una variable y ramificar. |
| Consulta de datos | Describir una consulta y distinguir resultados, lista vacía y error. |
| Resultados | Preparar una lista de resultados para presentarla. |
| Seleccionar ítem | Obtener un elemento de una lista según una posición. |
| Transformación | Derivar un valor mediante operaciones predefinidas. |
| Plantilla | Formatear los elementos de una lista como texto. |

## Arquitectura

- `index.html`: estructura de la interfaz y puntos de montaje.
- `assets/js/main.js`: inicializa paleta, lienzo, controles y modales.
- `assets/js/nodes/registry.js`: fachada pública del catálogo; definiciones por tipo, normalización y validadores están separados en `assets/js/nodes/registry/`.
- `assets/js/core/store.js`: estado en memoria y suscripciones.
- `assets/js/core/actions.js`: fachada pública compatible para acciones del editor; la lógica está separada en `assets/js/core/graph/`, `viewActions.js` y `constants.js`.
- `assets/js/core/variables.js`: análisis estático de declaraciones y referencias a variables.
- `assets/js/core/externalVariables.js`: validación compartida de variables externas frente a sus declaraciones y salidas.
- `assets/js/canvas/`: representación y manipulación visual de nodos y conexiones.
- `assets/js/ui/`: paleta, propiedades, menú contextual, importación/exportación y controles.
- `assets/js/ui/properties/`: campos comunes y editores de configuración especializados por tipo de nodo.
- `assets/js/ui/variablesModal.js`: edición de variables externas.
- `assets/js/utils/`: utilidades de DOM, IDs e importación/exportación.
- `assets/css/`: tema, distribución, nodos y overlays.
- `assets/images/`: iconos e imágenes estáticas.
- `data/`: ejemplos y archivos de datos.

El editor valida estructura, conexiones y parte de la configuración, pero no ejecuta las reglas conversacionales ni las consultas. Para crear grafos nuevos, consulta [Diseño de flujos](./docs/diseno-de-flujos.md); para implementar un ejecutor compatible, consulta la [Guía de runtime](./docs/guia-runtime.md).
