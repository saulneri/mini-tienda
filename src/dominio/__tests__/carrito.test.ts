import { avisoDeTope, calcularSubtotal, cantidadDe, contarPiezas, fijarCantidad, leerCarrito, quitar, reconciliar, restaurar, type Carrito } from '../carrito';
import type { Producto } from '../producto';
import { crearProducto } from './datosDePrueba';

const a = crearProducto({ id: 'a', price: 1000, stock: 3 });
const b = crearProducto({ id: 'b', price: 250.5, stock: 10 });
const con = (...pares: [Producto, number][]) =>
  pares.reduce<Carrito>((carrito, [producto, n]) => fijarCantidad(carrito, producto, n), []);
const catalogo = (...productos: Producto[]) => new Map(productos.map((p) => [p.id, p]));

describe('cantidades', () => {
  it('suma piezas y subtotal', () => {
    const carrito = con([a, 2], [b, 2]);
    expect(contarPiezas(carrito)).toBe(4);
    expect(calcularSubtotal(carrito)).toBe(2501);
  });

  it('nunca rebasa existencias ni agrega agotados', () => {
    expect(cantidadDe(con([a, 99]), 'a')).toBe(3);
    expect(con([crearProducto({ stock: 0 }), 1])).toEqual([]);
  });

  it('quita la línea al llegar a cero y la restaura en su lugar', () => {
    const carrito = con([a, 1], [b, 1]);
    expect(fijarCantidad(carrito, a, 0)).toEqual(quitar(carrito, 'a'));
    expect(restaurar(quitar(carrito, 'a'), carrito[0], 0)).toEqual(carrito);
  });
});

it.each([[-1, 0], [0, 0], [1.5, 1], [4, 3], [999_999, 3], [NaN, 0]])('[INV-04] pedir %p piezas de 3 deja %p', (pedidas, quedan) => {
  expect(cantidadDe(fijarCantidad([], a, pedidas), 'a')).toBe(quedan);
});

it.each([
  [0, 3, null],
  [1, 9, null],
  [2, 3, 'Puedes agregar 1 más'],
  [3, 3, 'Ya tienes las 3 piezas disponibles'],
  [1, 1, 'Ya tienes la única pieza disponible'],
  [0, 0, null],
])('con %p en el carrito de %p existencias avisa: %p', (cantidad, existencias, aviso) => {
  expect(avisoDeTope(cantidad, existencias)).toBe(aviso);
});

describe('reconciliar', () => {
  it('baja la cantidad si hay menos existencias y avisa', () => {
    const r = reconciliar(con([a, 3]), catalogo(crearProducto({ id: 'a', price: 1000, stock: 1 })), true);
    expect(cantidadDe(r.carrito, 'a')).toBe(1);
    expect(r.avisos[0]).toContain('ajustamos a 1');
  });

  it('conserva en cero lo agotado o retirado, sin sumar al subtotal', () => {
    const r = reconciliar(con([a, 2], [b, 1]), catalogo(crearProducto({ id: 'a', stock: 0 })), true);
    expect(r.carrito).toHaveLength(2);
    expect(calcularSubtotal(r.carrito)).toBe(0);
    expect(r.avisos).toHaveLength(2);
  });

  it('no da por retirado un producto mientras el catálogo está incompleto', () => {
    const carrito = con([a, 2]);
    expect(reconciliar(carrito, catalogo(b), false)).toEqual({ carrito, avisos: [] });
  });

  it('actualiza el precio, avisa y conserva la referencia si nada cambió', () => {
    const carrito = con([a, 2]);
    const r = reconciliar(carrito, catalogo(crearProducto({ id: 'a', price: 900, stock: 3 })), true);
    expect(calcularSubtotal(r.carrito)).toBe(1800);
    expect(r.avisos[0]).toContain('cambió de precio');
    expect(reconciliar(carrito, catalogo(a), true).carrito).toBe(carrito);
  });
});

describe('leerCarrito', () => {
  it('recupera lo guardado', () => {
    const carrito = con([a, 2]);
    expect(leerCarrito(JSON.stringify(carrito))).toEqual(carrito);
  });
  it.each([null, '', '{roto', '{"no":"lista"}', '[{"cantidad":1}]', '[null]', JSON.stringify([{ producto: crearProducto(), cantidad: -7 }])])('ignora datos inválidos: %s', (dato) => {
    expect(leerCarrito(dato)).toEqual([]);
  });
});
