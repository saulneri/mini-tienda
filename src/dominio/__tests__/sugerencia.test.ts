import { corregirMarcas, distancia } from '../sugerencia';
import { crearProducto } from './datosDePrueba';

const productos = [
  crearProducto({ id: '1', title: 'SSD Kingston SNV3S NVMe, 1TB' }),
  crearProducto({ id: '2', title: 'SSD Samsung 990 PRO, 1TB' }),
  crearProducto({ id: '3', title: 'SSD WD Black SN850X, 1TB' }),
  crearProducto({ id: '4', title: 'SSD Acer FA100, 1TB' }),
];

it('mide cuántas letras separan dos palabras', () => {
  expect([distancia('kingstn', 'kingston'), distancia('acer', 'acer'), distancia('', 'wd')]).toEqual([1, 0, 2]);
});

it.each([
  ['kingstn', 'Kingston'],
  ['KIGNSTON 1 tb', 'Kingston 1 tb'],
  ['samsumg 990', 'Samsung 990'],
  ['westren digital', 'Western digital'],
])('corrige «%s» como «%s»', (texto, corregido) => {
  expect(corregirMarcas(texto, productos)).toBe(corregido);
});

it.each(['kingston', 'king', '980', 'snv4s', 'acr', 'teclado', '', '   ', '(.*['])('no inventa una corrección para «%s»', (texto) => {
  expect(corregirMarcas(texto, productos)).toBeNull();
});
