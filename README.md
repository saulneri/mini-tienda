# Mini Tienda

Mini app de e-commerce móvil hecha con React Native (Expo 58) y publicada en web.

**App:** https://mini-tienda-saul.pages.dev

## Qué hace

- **Catálogo** de 247 productos con estados de carga, vacío, error y carga parcial, todos con salida.
- **Exploración** por texto, capacidad, marca, interfaz, formato y disponibilidad, con orden por precio, costo por TB, velocidad o calificación.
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

Las dependencias van hacia `dominio/`, que no conoce React ni la red; por eso concentra la mayoría de las pruebas.

## Decisiones

| Decisión | Por qué |
|---|---|
| Traer todo el catálogo en 3 peticiones de 100 | Filtrar solo lo ya cargado daría resultados falsos. La primera página se muestra sin esperar al resto. |
| Filas de altura fija y virtualizadas | La lista conoce cada posición sin medirla: no salta y mantiene pocas filas montadas. |
| Solo el control de cantidad lee el carrito | Agregar un producto no vuelve a pintar el listado. |
| Capacidades en 6 rangos | La API trae 16 valores casi iguales (240, 250 y 256 GB). |
| Costo por TB | Es lo que permite comparar dos SSD de distinta capacidad. |
| Agotados al final y visibles | Informan sin estorbar la compra. |
| Un producto agotado conserva su línea en cero | Quien compra ve qué pasó, en lugar de que desaparezca. |

## Límites conocidos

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
