# Matriz de pruebas — Mini app de e-commerce

**Total de casos:** 44 · **P0:** 19 · **P1:** 19 · **P2:** 6

### Convenciones

| Marca | Significado |
|---|---|
| **[E]** | Exigencia explícita del enunciado o del contexto adicional. |
| **[QA]** | Criterio propuesto por QA para evaluar calidad, robustez o experiencia de usuario. |
| **[E+QA]** | Requisito explícito con un comportamiento o umbral de aceptación definido por QA. |
| **P0** | Crítico. Su fallo compromete una función esencial, la integridad del carrito o el acceso a la aplicación. |
| **P1** | Alto. Su fallo afecta significativamente la experiencia o la confiabilidad. |
| **P2** | Medio. Su fallo afecta el pulido, la compatibilidad o una situación secundaria. |

### Datos de prueba

Usar respuestas controladas de la API para los escenarios que requieran datos deterministas. Los productos siguientes son ficticios y no presuponen datos reales del catálogo.

| Alias | id | title | sku | price | listPrice | discountPercent | stock |
|---|---:|---|---|---:|---:|---:|---:|
| A | 101 | Teclado mecánico | TEC-101 | 899.90 | 999.90 | 10 | 3 |
| B | 102 | Ratón inalámbrico | RAT-102 | 249.50 | 249.50 | 0 | 2 |
| C | 103 | Monitor 27 pulgadas | MON-103 | 4599.00 | 4599.00 | 0 | 0 |
| D | 104 | Cable USB-C | USB-104 | 0.10 | 0.10 | 0 | 10 |
| E | 105 | Adaptador HDMI | HDMI-105 | 0.20 | 0.20 | 0 | 1 |
| F | 106 | Audífonos con cancelación de ruido | AUD-106 | 1299.99 | 1299.99 | 0 | 1 |

Completar cada producto con una imagen válida, `rating: {"global":4.5,"total":12}` y `attributes: [{"title":"Marca","value":"Prueba"}]`, salvo indicación contraria.

- **API base:** `GET https://www.cyberpuerta.mx/api-internal/hiring/catalog`
- **Catálogo completo controlado:** 247 productos con identificadores únicos del 1 al 247, ordenados por identificador e incluyendo los productos A–F.
- **Estado inicial:** carrito vacío, almacenamiento limpio y conexión disponible, salvo indicación contraria.
- **Importes:** expresados con dos decimales para facilitar su verificación. Se acepta el formato monetario equivalente de la interfaz.
- Las pruebas son de diseño y no representan resultados de ejecución.

## 1. Catálogo y estados

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| CAT-01 | [E] Acceso público móvil | e2e | P0 | Abrir la URL de producción en una ventana privada de un celular, con viewport de 390 × 844 px y sin sesión iniciada. | La aplicación abre directamente, permite consultar el catálogo y no solicita autenticación. |
| CAT-02 | [E] Mostrar productos | integración | P0 | Responder HTTP 200 con `items: [A,B,C]` y `meta: {"page":1,"pageSize":20,"total":3,"totalPages":1}`. | Se muestran exactamente los tres productos, con sus títulos y precios correctos. A muestra 899.90 como precio vigente y C aparece agotado. |
| CAT-03 | [E] Comunicar carga | e2e | P1 | Usar `simulate=slow` o retrasar 5 segundos la primera respuesta HTTP 200. | Durante la espera se muestra un indicador de carga reconocible. No aparece prematuramente un mensaje de catálogo vacío o error. El indicador desaparece al recibir los productos. |
| CAT-04 | [E] Catálogo vacío | integración | P1 | Usar `simulate=empty` o responder HTTP 200 con `items: []` y `meta: {"page":1,"pageSize":20,"total":0,"totalPages":0}`. | Se comunica que no hay productos. No quedan tarjetas anteriores, indicadores de carga permanentes ni errores técnicos. |
| CAT-05 | [E] Error y reintento | e2e | P0 | Primera solicitud con `simulate=error` o HTTP 500. Pulsar reintentar y responder HTTP 200 con A y B. | Se muestra un mensaje comprensible de error y una acción de reintento. Después se visualizan A y B una sola vez y desaparece el error. |
| CAT-06 | [E+QA] Respuesta malformada | integración | P0 | Probar por separado HTTP 200 con cuerpo `{"items":null,"meta":{}}`, con `{"items":"error"}` y con JSON truncado `{"items":[`. | La aplicación permanece operativa, comunica el fallo y permite reintentar. No muestra un catálogo vacío engañoso, una pantalla en blanco ni una excepción sin controlar. |
| CAT-07 | [E+QA] Tiempo de espera agotado | integración | P1 | Mantener abierta la primera solicitud durante 30 segundos sin entregar datos. Al reintentar, devolver HTTP 200 con A en 500 ms. | En un máximo de 15 segundos se comunica el problema y se ofrece reintentar. El reintento carga A y una eventual respuesta tardía no sobrescribe el resultado vigente. |

## 2. Paginado

Los escenarios de esta sección utilizan `pageSize=20`, salvo indicación contraria. Si la aplicación elige otro tamaño válido, se recalculan las páginas y cantidades correspondientes sin imponer un mecanismo concreto de navegación.

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| PAG-01 | [E] Primera página válida | integración | P0 | Solicitar `?page=1&pageSize=20`. Responder con los ID 1–20 y `meta: {"page":1,"pageSize":20,"total":247,"totalPages":13}`. | Los 20 productos son accesibles, la navegación comienza en la página 1 y no se solicita la página 0. |
| PAG-02 | [E] Acceso al catálogo completo | e2e | P0 | Recorrer las 13 páginas del catálogo controlado. Entregar 20 productos por página y 7 en la última. | Se puede acceder a los 247 identificadores únicos. No faltan productos, no se duplican y no se solicita una página 14. |
| PAG-03 | [E+QA] Límites de tamaño de página | integración | P1 | Verificar las solicitudes generadas. Evaluar respuestas válidas con `pageSize=1`, `totalPages=247` y con `pageSize=100`, `totalPages=3`, usando el tamaño correspondiente en cada escenario controlado. | Las solicitudes de la aplicación utilizan tamaños entre 1 y 100. Con los tamaños evaluados, se reconoce correctamente el final del catálogo, con 1 y 47 productos en las respectivas últimas páginas. |
| PAG-04 | [E+QA] Fallo de una sola página | integración | P0 | Entregar páginas 1 y 2 correctamente. Responder HTTP 500 para la página 3. Reintentar y devolver ID 41–60. | Los primeros 40 productos siguen disponibles. Se comunica el fallo de carga adicional. Tras reintentar se puede acceder a los 60 productos sin duplicados ni saltos. |
| PAG-05 | [QA] Solicitudes simultáneas y respuestas desordenadas | integración | P1 | Activar cinco veces la carga adicional en 300 ms. Retrasar la página 2 durante 3 segundos y, si se solicita, entregar la página 3 en 200 ms. | Cada producto aparece una sola vez. Se conserva el orden lógico de páginas, no se omite la página 2 y no queda una carga bloqueada. |

## 3. Exploración

La búsqueda, los filtros, el ordenamiento y el detalle quedan a criterio del producto. Los casos condicionales se marcan como no aplicables si la función correspondiente no existe.

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| EXP-01 | [E+QA] Exploración mobile-first | manual | P1 | Explorar el catálogo en viewports de 320 × 568, 390 × 844 y 430 × 932 px. Intentar consultar A, distinguir C y agregar B. | Los títulos, precios, disponibilidad y acciones esenciales son legibles y utilizables. No existe desplazamiento horizontal involuntario ni controles esenciales recortados. |
| EXP-02 | [E+QA] Localización de un producto lejano | manual | P1 | Con 247 productos, localizar el producto ID 237 mediante las herramientas de exploración disponibles. Abrir el carrito y regresar al catálogo. | El producto es alcanzable y se distingue de los demás. Al regresar se conserva el contexto de exploración o existe una forma directa de recuperarlo sin repetir todo el recorrido. |
| EXP-03 | [QA] Búsqueda con acentos y mayúsculas | integración | P2 | Si existe búsqueda, introducir `ratón`, `RATON`, `  raton  `, `audifonos` y `mecanico`, una consulta a la vez. | Las tres primeras consultas encuentran B, `audifonos` encuentra F y `mecanico` encuentra A. Los espacios exteriores, mayúsculas y acentos no impiden coincidencias. |
| EXP-04 | [QA] Texto largo e imagen inaccesible | manual | P2 | Sustituir el título de A por una cadena de 180 caracteres que empiece con `Teclado mecánico inalámbrico edición especial`. Hacer que `picture` responda HTTP 404. | La presentación mantiene sus dimensiones útiles. El precio y la acción de agregar siguen accesibles. La imagen fallida tiene una presentación alternativa y el producto continúa siendo identificable. |

## 4. Carrito y subtotal

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| CAR-01 | [E] Agregar un producto | e2e | P0 | Desde el carrito vacío, agregar A una vez y abrir el carrito. | Aparece A con cantidad 1, precio unitario 899.90 y subtotal 899.90. |
| CAR-02 | [E] Agregar varias unidades y productos | e2e | P0 | Agregar A dos veces y B una vez. | El carrito representa 2 unidades de A y 1 de B. El subtotal es 2049.30. No aparecen unidades adicionales. |
| CAR-03 | [E] Cambiar cantidades | e2e | P0 | Partir de A × 2 y B × 1. Incrementar B a 2 y después reducir A a 1. | El subtotal cambia primero a 2298.80 y después a 1398.90. Las cantidades visibles coinciden con cada operación. |
| CAR-04 | [E] Quitar productos y vaciar carrito | e2e | P0 | Partir de A × 1 y B × 2. Quitar A y después eliminar B completamente. | Tras quitar A, el subtotal es 499.00. Tras quitar B, el carrito queda vacío y el subtotal es cero o deja de mostrarse. |
| CAR-05 | [E+QA] Precisión monetaria | unitaria | P1 | Calcular D × 1 + E × 1, D × 3 y A × 3 + B × 2. | Los subtotales monetarios son respectivamente 0.30, 0.30 y 3198.70. La interfaz no presenta residuos de coma flotante. |
| CAR-06 | [E] Aplicar el precio vigente sin duplicar descuentos | unitaria | P1 | Calcular A × 2 con `price=899.90`, `listPrice=999.90` y `discountPercent=10`. | El subtotal es 1799.80. No se usa el precio de lista ni se vuelve a descontar el 10 % sobre el precio vigente. |

## 5. Inventario

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| INV-01 | [E] Producto agotado | e2e | P0 | Mostrar C con `stock=0`. Intentar agregarlo desde el catálogo y desde cualquier otra vista disponible. | El estado de agotado es explícito. Ninguna acción incorpora C al carrito y el subtotal permanece sin cambios. |
| INV-02 | [E] Límite exacto de inventario | e2e | P0 | Agregar A tres veces. Intentar una cuarta unidad desde el catálogo y desde el carrito. | A permanece en cantidad 3 y el subtotal en 2699.70. La interfaz impide claramente superar las existencias. |
| INV-03 | [E+QA] Doble toque con una unidad disponible | e2e | P0 | Con F en `stock=1`, efectuar dos toques sobre agregar separados por 50 ms. Repetir 10 veces restableciendo el carrito en cada ejecución. | En las 10 ejecuciones queda exactamente una unidad de F y subtotal 1299.99. No existe sobreventa ni duplicación. |
| INV-04 | [E+QA] Cantidades inválidas | unitaria | P1 | Intentar establecer para A las cantidades `-1`, `0`, `1.5`, `4`, `999999` y el texto `abc`. | Nunca queda una cantidad negativa, fraccionaria, no numérica o superior a 3. El cero elimina la línea o se rechaza de forma coherente. El subtotal siempre corresponde a las cantidades válidas. |
| INV-05 | [E+QA] Reducción de existencias con carrito guardado | integración | P0 | Guardar A × 3 y B × 1. Cerrar la aplicación. Cambiar A de `stock=3` a `stock=1` y volver a abrir con una respuesta actualizada. | Después de validar el inventario, A queda en una unidad y B permanece en una. El subtotal se actualiza a 1149.40 y se informa al usuario del ajuste. |

## 6. Persistencia

Los criterios de reconciliación con precios e inventario actuales, recuperación de datos corruptos y coordinación entre pestañas son propuestas de QA. El enunciado exige expresamente conservar el carrito al cerrar y reabrir.

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| PER-01 | [E] Restaurar carrito después del cierre | e2e | P0 | Agregar A × 2 y B × 1. Cerrar todas las pestañas de la aplicación, cerrar el navegador y volver a abrir la misma URL con el mismo perfil. | Se recuperan A × 2 y B × 1, con subtotal 2049.30. No se requiere iniciar sesión ni volver a agregar productos. |
| PER-02 | [E] Persistir modificaciones y eliminaciones | e2e | P1 | Guardar A × 2 y B × 1. Reducir A a 1 y quitar B. Recargar. Después quitar A y volver a recargar. | La primera recarga conserva únicamente A × 1 por 899.90. La segunda conserva el carrito vacío. Ningún producto eliminado reaparece. |
| PER-03 | [QA] Almacenamiento corrupto | integración | P1 | Sustituir los datos persistidos del carrito por `{"items":[` y, en otra ejecución, por un valor válido sintácticamente con cantidad `-7` para A. Abrir la aplicación y agregar B. | La aplicación abre sin bloquearse. Los datos inválidos se descartan o recuperan de forma segura. B puede agregarse, el subtotal es 249.50 y la siguiente apertura conserva un estado válido. |
| PER-04 | [E+QA] Producto guardado que se agota | integración | P0 | Guardar A × 2 y B × 1. Cerrar. Cambiar A a `stock=0`. Reabrir y entregar el catálogo actualizado. | A se identifica como agotado y deja de computar como unidad comprable. B conserva cantidad 1 y el subtotal vigente es 249.50. Se comunica el cambio. |
| PER-05 | [QA] Cambio de precio con carrito guardado | integración | P1 | Guardar A × 2 a 899.90 y B × 1 a 249.50. Cerrar. Cambiar el precio de A a 949.90 y reabrir con conexión. | Tras recibir la información vigente, el carrito muestra A a 949.90, conserva las cantidades y actualiza el subtotal de 2049.30 a 2149.30. El cambio de precio es reconocible. |
| PER-06 | [QA] Dos pestañas con el mismo carrito | e2e | P1 | Abrir dos pestañas del mismo origen y perfil. En la primera agregar A × 1. En la segunda agregar B × 1 después de recibir el cambio. En la primera quitar A. Recargar ambas. | Ambas terminan mostrando únicamente B × 1 y subtotal 249.50. Los cambios se reflejan en un máximo de 2 segundos o al recuperar el foco. No se pierde B ni reaparece A. |

## 7. Link compartido

El contexto adicional confirma que se eligió compartir un producto por link. Por ello, la apertura directa y el caso de producto inexistente forman parte del alcance exigible.

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| LNK-01 | [E] Compartir un producto existente | e2e | P0 | Compartir A y copiar la URL generada. Abrirla en una ventana privada sin estado previo. | El enlace abre directamente una vista que identifica inequívocamente A, con título, precio vigente y disponibilidad correctos. No requiere autenticación ni búsqueda manual. |
| LNK-02 | [E] Producto inexistente | e2e | P0 | Tomar un enlace válido y sustituir su identificador de producto por `999999`, ausente del catálogo controlado. Abrir en una sesión nueva. | Se comunica que el producto no existe o no está disponible. La aplicación permanece operativa y permite volver al catálogo. No muestra otro producto por error. |
| LNK-03 | [E+QA] Producto fuera de la primera página | e2e | P1 | Generar un enlace al producto ID 237. Abrirlo directamente sin caché ni navegación anterior, con páginas de 20 productos. | Se localiza el producto 237 aunque esté en la página 12. No aparece un falso mensaje de producto inexistente mientras se resuelve su información. |
| LNK-04 | [E+QA] Recarga y fallo transitorio del enlace | e2e | P1 | Abrir el enlace de B directamente y recargar la página. Simular HTTP 500 al consultar sus datos. Reintentar con HTTP 200. | La ruta funciona al recargar. El fallo temporal se distingue de un producto inexistente. El reintento conserva el destino y termina mostrando B. |

## 8. Rendimiento

**[E]** La aplicación debe sentirse fluida con más de 200 productos.  
**[QA]** Todos los umbrales numéricos, dispositivos de referencia y protocolos siguientes son criterios propuestos para convertir esa exigencia en mediciones reproducibles.

**Entorno de referencia:** versión web de producción, Chrome móvil, viewport de 390 × 844 px, pantalla de 60 Hz, CPU ralentizada 4× cuando se utilice emulación, conexión de 10 Mbps de descarga, 2 Mbps de subida y latencia de 100 ms. Usar el catálogo controlado de 247 productos, imágenes representativas y respuestas de API de hasta 500 ms. Registrar las métricas mediante herramientas de rendimiento del navegador. Excluir `simulate=slow` de estas mediciones.

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| REN-01 | [E+QA] Carga inicial y estabilidad visual | manual | P1 | Realizar 10 aperturas con caché vacía. Medir LCP, CLS y tiempo hasta que se pueda agregar el primer producto disponible. | En el percentil 75, LCP ≤ 2.5 s, CLS ≤ 0.10 y primera acción de agregar disponible en ≤ 3 s. |
| REN-02 | [E+QA] Fluidez con 247 productos | manual | P1 | Recorrer todo el catálogo y, con los productos ya disponibles, realizar 3 sesiones de desplazamiento continuo de 20 segundos. Registrar fotogramas y tareas del hilo principal. | Cada sesión alcanza una media ≥ 50 FPS, con ≤ 5 % de intervalos entre fotogramas superiores a 33.3 ms y ninguna tarea del hilo principal superior a 200 ms. |
| REN-03 | [E+QA] Respuesta de las interacciones | manual | P1 | Con los 247 productos accesibles, ejecutar 50 ciclos de agregar y quitar A, para un total de 100 interacciones. Medir desde el toque hasta la actualización visual correspondiente. | El percentil 95 de latencia es ≤ 200 ms y ninguna interacción supera 500 ms. Al terminar, el carrito está vacío y no hay actualizaciones pendientes. |

## 9. Accesibilidad

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| ACC-01 | [QA] Lector de pantalla y estados | manual | P1 | Activar VoiceOver o TalkBack. Recorrer A y C, agregar A, incrementar a 2 y consultar el subtotal. Provocar después un HTTP 500. | Se anuncian nombres y funciones comprensibles, el agotamiento de C, la cantidad 2, el subtotal 1799.80 y el error. La acción de reintentar es identificable y operable. |
| ACC-02 | [QA] Navegación con teclado | manual | P2 | En la versión web, usar exclusivamente `Tab`, `Shift+Tab`, `Enter`, espacio y `Escape` cuando corresponda. Agregar B, abrir el carrito, cambiar la cantidad y volver. | Todas las acciones esenciales se completan sin ratón. El foco es visible y sigue un orden coherente. No queda atrapado ni se pierde al cerrar una vista superpuesta. |
| ACC-03 | [QA] Contraste, tamaño táctil y ampliación | manual | P2 | Medir contraste de títulos, precios y mensajes. Medir las áreas activas de agregar, quitar y cambiar cantidad. Ampliar el texto al 200 %. | Contraste ≥ 4.5:1 para texto normal y ≥ 3:1 para texto grande. Las acciones principales tienen áreas táctiles de al menos 44 × 44 px CSS. Al ampliar, no se pierde información ni funcionalidad esencial. |

## 10. Seguridad

| ID | Requisito | Tipo | Prioridad | Entrada o pasos | Salida esperada |
|---|---|---|---|---|---|
| SEG-01 | [QA] Tratamiento seguro del contenido del catálogo | integración | P1 | Responder con `title` igual a `<b>Oferta</b> & "Especial"` y un atributo con valor `<em>Nuevo</em>`. Mostrar el producto y agregarlo al carrito. | El contenido se presenta como texto o se normaliza de manera segura. Las etiquetas no introducen elementos HTML inesperados ni alteran los controles del catálogo o carrito. |
| SEG-02 | [QA] Validación del identificador compartido | e2e | P2 | Sustituir el identificador de un enlace válido por `-1`, `abc`, un valor vacío y una cadena de 500 caracteres `a`, en ejecuciones separadas. | Se proporciona una salida controlada de enlace inválido o producto inexistente. No hay bloqueo, navegación a destinos ajenos, exposición de trazas técnicas ni modificación del carrito. |
| SEG-03 | [QA] Integridad de precios persistidos | integración | P2 | Guardar A × 1. Alterar su precio persistido a `0.01` y su subtotal a `-500`, si estos datos se almacenan. Reabrir con la API devolviendo A a 899.90. | Una vez contrastado el producto con el catálogo vigente, el precio y subtotal son 899.90. Los importes alterados no prevalecen sobre los datos válidos. Si no se persisten importes, verificar que se calculan desde el catálogo. |

## Los 5 casos que más probablemente fallen en una app hecha con IA

Estimación de riesgo basada en la complejidad de los escenarios y en errores frecuentes de desarrollo rápido. No implica que estos defectos existan en la aplicación evaluada.

| Posición | Caso | Por qué es probable que falle | Impacto |
|---:|---|---|---|
| 1 | **PAG-04 — Fallo de una sola página** | Es frecuente que se contemple un único estado de carga y error para todo el catálogo. Un fallo intermedio puede ocultar productos ya cargados, duplicar resultados o impedir continuar. | Pérdida de navegación y acceso incompleto al catálogo. |
| 2 | **PER-04 — Producto guardado que se agota** | Restaurar un carrito guardado es sencillo. Reconciliarlo con inventario actualizado exige contemplar información obsoleta, estados transitorios y comunicación de los cambios. | Carrito con productos imposibles de adquirir y subtotal incorrecto. |
| 3 | **INV-03 — Doble toque con una unidad disponible** | Dos acciones muy próximas pueden validar la misma existencia antes de que se refleje la primera actualización. Las pruebas manuales con toques pausados suelen pasar por alto esta condición. | Incumplimiento directo del límite de inventario. |
| 4 | **LNK-03 — Producto fuera de la primera página** | Un enlace puede funcionar después de navegar por el catálogo y fallar en una sesión nueva si la resolución del producto depende de los artículos previamente cargados. | Enlaces válidos que informan falsamente que el producto no existe. |
| 5 | **PER-06 — Dos pestañas con el mismo carrito** | La persistencia puede funcionar correctamente en una sola pestaña mientras dos vistas mantienen versiones distintas del carrito y sobrescriben cambios entre sí. | Pérdida silenciosa de productos, cantidades inconsistentes y reaparición de artículos eliminados. |