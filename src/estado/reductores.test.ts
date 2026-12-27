import type { Carrito } from '@/dominio/carrito';
import { crearProducto } from '@/dominio/__tests__/datosDePrueba';
import { CARRITO_INICIAL, reducirCarrito, type EstadoCarrito } from './carritoReductor';
import { ESTADO_INICIAL, estaCompleto, reducirCatalogo } from './catalogoReductor';

const a = crearProducto({ id: 'a' });
const b = crearProducto({ id: 'b' });
const linea = (producto: typeof a, cantidad: number): Carrito[number] => ({ producto, cantidad });

describe('carrito', () => {
  it('conserva lo agregado antes de terminar de leer lo guardado', () => {
    const tocado = reducirCarrito(CARRITO_INICIAL, { tipo: 'fijar', producto: a, cantidad: 2 });
    const { lineas, recuperado } = reducirCarrito(tocado, { tipo: 'recuperar', guardado: [linea(a, 1), linea(b, 1)] });
    expect(recuperado).toBe(true);
    expect(lineas.map((l) => [l.producto.id, l.cantidad])).toEqual([['b', 1], ['a', 2]]);
  });

  it('deshace la última línea quitada', () => {
    const estado: EstadoCarrito = { ...CARRITO_INICIAL, recuperado: true, lineas: [linea(a, 3), linea(b, 1)] };
    const sinA = reducirCarrito(estado, { tipo: 'quitar', id: 'a' });
    expect(sinA.lineas).toHaveLength(1);
    expect(reducirCarrito(sinA, { tipo: 'deshacer' }).lineas).toEqual(estado.lineas);
  });
});

describe('catálogo', () => {
  const primera = reducirCatalogo(ESTADO_INICIAL, { tipo: 'primera', productos: [a], total: 2, faltantes: [2] });

  it('no se da por completo hasta recibir todas las páginas, y no duplica', () => {
    expect(estaCompleto(primera)).toBe(false);
    const fin = reducirCatalogo(primera, { tipo: 'resto', productos: [a, b], faltantes: [] });
    expect(fin.productos).toHaveLength(2);
    expect(estaCompleto(fin)).toBe(true);
  });

  it('conserva lo cargado si falla el resto', () => {
    const parcial = reducirCatalogo(primera, { tipo: 'resto', productos: [], faltantes: [2] });
    expect(parcial).toMatchObject({ fase: 'listo', faltantes: [2], cargandoResto: false });
    expect(parcial.productos).toHaveLength(1);
  });
});
