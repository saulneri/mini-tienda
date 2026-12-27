import { calcularSubtotal, fijarCantidad } from '../carrito';
import { formatearCapacidad, formatearPrecio, pluralizar } from '../formato';
import { crearProducto } from './datosDePrueba';

it.each([[5799, '$5,799'], [899.9, '$899.90'], [0.1 + 0.2, '$0.30'], [214679, '$214,679']])('formatea %p como %s', (monto, texto) => {
  expect(formatearPrecio(monto)).toBe(texto);
});

it('[CAR-05] el subtotal no muestra residuos de coma flotante', () => {
  const con = (precio: number, piezas: number) => fijarCantidad([], crearProducto({ price: precio, stock: 10 }), piezas);
  expect(formatearPrecio(calcularSubtotal([...con(0.1, 1), ...con(0.2, 1)]))).toBe('$0.30');
  expect(formatearPrecio(calcularSubtotal([...con(899.9, 3), ...con(249.5, 2)]))).toBe('$3,198.70');
});

it('capacidad y plurales', () => {
  expect([formatearCapacidad(512), formatearCapacidad(1920)]).toEqual(['512 GB', '1.92 TB']);
  expect([pluralizar(1, 'pieza', 'piezas'), pluralizar(2, 'pieza', 'piezas')]).toEqual(['1 pieza', '2 piezas']);
});
