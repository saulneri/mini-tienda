import { leerProducto, type Producto } from '../producto';

type Cambios = { id?: string; title?: string; price?: number; stock?: number; capacidad?: string; lectura?: string; rating?: number; resenas?: number; formato?: string; interfaz?: string };

/** Construye un producto pasando por el mismo lector que usa la app. */
export function crearProducto(cambios: Cambios = {}): Producto {
  const { id = 'a', title = 'SSD Kingston A400, 480GB, 2.5"', price = 1000, stock = 5 } = cambios;
  const producto = leerProducto({
    id, title, price, stock,
    sku: `SKU-${id}`,
    listPrice: price,
    discountPercent: 0,
    picture: 'https://ejemplo.test/foto.jpg',
    rating: { global: cambios.rating ?? 0, total: cambios.resenas ?? (cambios.rating ? 10 : 0) },
    attributes: [
      { title: 'Capacidad', value: cambios.capacidad ?? '480GB' },
      { title: 'Interface', value: cambios.interfaz ?? 'SATA III' },
      { title: 'Velocidad de lectura', value: cambios.lectura ?? '500MB/s' },
      { title: 'Factor de Forma', value: cambios.formato ?? '2.5"' },
    ],
  });
  if (!producto) throw new Error('Producto de prueba inválido');
  return producto;
}
