# Mini Tienda

Mini app de e-commerce móvil hecha con React Native (Expo 58) y publicada en web.

**App:** https://mini-tienda-saul.pages.dev

## Qué hace

- **Catálogo** de 247 productos con estados de carga, vacío, error y carga parcial, todos con salida.
- **Exploración** por texto, capacidad, marca, interfaz, formato y disponibilidad, con orden por precio, costo por TB, velocidad o calificación.
- **Ayuda para decidir:** alternativas con su ventaja concreta («$300 menos», «2 TB por $600 más») y distinciones por capacidad, calculadas solo con datos reales.
- **Haz equipo:** un SSD rápido para el sistema y uno amplio para archivos, que se agregan con un toque. No dice «otros compraron» porque la API no trae ventas.
- **Carrito** persistente que respeta existencias, avisa si algo cambió desde la última visita y permite deshacer.
- **Links directos** a cada producto, incluido el caso de uno que no existe.

Para ver los estados en producción, agrega `?simulate=slow`, `?simulate=empty` o `?simulate=error` a la URL. Solo afecta a la primera carga: «Reintentar» consulta el catálogo real, para poder comprobar también la recuperación.

## Arquitectura

```
src/
  app/          Pantallas y rutas (Expo Router)
  componentes/  Interfaz reutilizable
  estado/       Contextos de catálogo y carrito, con reductores puros
  dominio/      Reglas de negocio sin React: lectura de productos, filtros, carrito
  datos/        API y almacenamiento del dispositivo
```

```mermaid
flowchart TB
  subgraph RN["Esta app · React Native"]
    A["app/ y componentes/<br/>pantallas"] -->|acción| B["estado/<br/>contexto + reductor"]
    B -->|estado| A
    B --> C["dominio/<br/>funciones puras"]
    B --> D["datos/catalogoApi"]
    B --> E["datos/carritoAlmacen"]
    D --> F(("API del catálogo"))
    E --> G[("Almacenamiento del dispositivo")]
  end
  subgraph AN["Equivalente · Android con MVI"]
    A2["Pantallas Compose + NavHost"] -->|intent| B2["ViewModel compartido<br/>+ reducer"]
    B2 -->|StateFlow| A2
    B2 --> C2["Casos de uso y modelos"]
    B2 --> D2["Retrofit + mapper"]
    B2 --> E2["DataStore"]
  end
```

| Aquí | En Android |
|---|---|
| `FlatList` con altura fija | `LazyColumn` con `key` |
| `useReducer` + contexto | `ViewModel` + `StateFlow` |
| `useDeferredValue` en la búsqueda | `debounce` sobre un `Flow` (mismo fin, otro mecanismo) |
| Expo Router (`producto/[id]`) | Navigation Compose con deep links |
| `leerProducto` | Mapper de DTO a dominio |

Las dependencias van hacia `dominio/`, que no conoce React ni la red; por eso concentra la mayoría de las pruebas.

## Decisiones

| Decisión | Por qué |
|---|---|
| Traer todo el catálogo en 3 peticiones de 100 | Filtrar solo lo ya cargado daría resultados falsos. La primera página se muestra sin esperar al resto. |
| Filas de altura fija y virtualizadas | La lista conoce cada posición sin medirla: no salta y mantiene pocas filas montadas. |
| Solo el control de cantidad lee el carrito | Agregar un producto no vuelve a pintar el listado. |
| Corregir marcas mal escritas, nunca modelos | «980» y «990» son productos distintos; una búsqueda flexible los confundiría. |
| Capacidades en 6 rangos | La API trae 16 valores casi iguales (240, 250 y 256 GB). |
| Costo por TB | Es lo que permite comparar dos SSD de distinta capacidad. |
| Calificación con promedio bayesiano | Un 5.0 con una reseña no le gana a un 4.9 con cientos. |
| Alternativas del mismo formato y conexión | Un SSD SATA no reemplaza a uno PCIe aunque ambos sean M.2. |
| Sin urgencia falsa ni prueba social inventada | Las existencias y calificaciones que se muestran son las de la API. |
| Agotados al final y visibles | Informan sin estorbar la compra. |
| Un producto agotado conserva su línea en cero | Quien compra ve qué pasó, en lugar de que desaparezca. |

## Pruebas

`npm test` ejecuta pruebas unitarias del dominio y de integración, que montan la app real con su router contra una API falsa. Los identificadores entre corchetes (`[PAG-04]`, `[INV-03]`…) remiten a la [matriz de pruebas](docs/matriz-de-pruebas.md), escrita por Codex a partir del enunciado, sin ver el código.

## Límites conocidos

- Con el teléfono en horizontal solo cabe un producto completo por pantalla.
- No hay pago ni cuentas; el carrito termina en el subtotal.
- Las existencias se consultan al abrir la app, no en tiempo real.
- Solo se probó en web; el código evita APIs exclusivas del navegador, pero no se generó un APK.

## Desarrollo

```bash
npm install
npm run web        # servidor de desarrollo
npm test           # pruebas
npx tsc --noEmit   # tipos
npx expo export --platform web
```
