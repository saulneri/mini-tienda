import { buscarPareja } from '../pareja';
import { crearProducto } from './datosDePrueba';

const pcie = (id: string, price: number, capacidad = '1TB', extra = {}) =>
  crearProducto({ id, price, capacidad, lectura: '6000 MB/s', interfaz: 'PCI Express 4.0', formato: 'M.2', ...extra });
const sata = (id: string, price: number, capacidad = '1TB', extra = {}) =>
  crearProducto({ id, price, capacidad, lectura: '550 MB/s', interfaz: 'SATA III', formato: '2.5"', ...extra });

const rapido = pcie('rapido', 3000);

it('acompaña al rápido con el amplio de menor costo por TB, y al revés', () => {
  const barato = sata('barato', 2000, '960GB');
  const catalogo = [rapido, sata('caro', 2900), barato];
  expect(buscarPareja(rapido, catalogo)).toEqual({ rapido, espacio: barato });
  expect(buscarPareja(barato, catalogo)).toEqual({ rapido, espacio: barato });
});

it.each([
  ['agotado', sata('x', 2000, '1TB', { stock: 0 })],
  ['demasiado caro', sata('x', 4600, '4TB')],
  ['de menor capacidad', sata('x', 500, '480GB')],
  ['M.2 SATA, que ocupa la misma ranura', sata('x', 2000, '1TB', { formato: 'M.2' })],
])('no sugiere uno %s', (_, candidato) => {
  expect(buscarPareja(rapido, [rapido, candidato])).toBeNull();
});

it('no arma pareja para un agotado ni para un SATA pequeño', () => {
  expect(buscarPareja(pcie('sin', 3000, '1TB', { stock: 0 }), [sata('s', 2000)])).toBeNull();
  expect(buscarPareja(sata('chico', 3000, '240GB'), [rapido])).toBeNull();
});
