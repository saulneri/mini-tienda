import { buscarAlternativas, distinguir } from '../recomendaciones';
import { crearProducto } from './datosDePrueba';

const ssd = (id: string, price: number, capacidad: string, lectura: string, extra = {}) =>
  crearProducto({ id, price, capacidad, lectura, interfaz: 'PCI Express 4.0', formato: 'M.2', ...extra });

const base = ssd('base', 2000, '1TB', '5000 MB/s');

describe('buscarAlternativas', () => {
  it('explica una ventaja distinta por cada opción', () => {
    const resultado = buscarAlternativas(base, [
      base,
      ssd('barato', 1700, '1TB', '3500 MB/s'),
      ssd('rapido', 2300, '960GB', '7000 MB/s', { interfaz: 'PCI Express 5.0' }),
      ssd('grande', 2600, '2TB', '5000 MB/s'),
    ]);
    expect(resultado.map((a) => [a.producto.id, a.ventaja])).toEqual([
      ['barato', '$300 menos'],
      ['rapido', '2,000 MB/s más por $300 más'],
      ['grande', '2 TB por $600 más'],
    ]);
  });

  it('no propone agotados, otro formato, SATA en lugar de PCIe ni el mismo producto', () => {
    const incompatibles = [
      base,
      ssd('agotado', 1000, '1TB', '5000 MB/s', { stock: 0 }),
      ssd('otro-formato', 1000, '1TB', '5000 MB/s', { formato: '2.5"' }),
      ssd('sata', 1000, '1TB', '550 MB/s', { interfaz: 'SATA III' }),
    ];
    expect(buscarAlternativas(base, incompatibles)).toEqual([]);
  });

  it('completa con las de precio cercano', () => {
    const resultado = buscarAlternativas(base, [ssd('parecida', 2100, '1TB', '5000 MB/s')]);
    expect(resultado.map((a) => a.ventaja)).toEqual(['Similar por $100 más']);
  });

  it('descarta una más rápida si cuesta mucho más y no repite productos', () => {
    const resultado = buscarAlternativas(base, [ssd('cara', 9000, '1TB', '14000 MB/s'), ssd('unica', 1500, '1TB', '7000 MB/s')]);
    expect(resultado.map((a) => a.producto.id)).toEqual(['unica']);
  });
});

describe('distinguir', () => {
  const grupo = [ssd('valor', 1000, '1TB', '3000 MB/s'), ssd('veloz', 3000, '1TB', '7000 MB/s'), ssd('veloz-caro', 4000, '1TB', '7000 MB/s')];

  it('señala el menor costo por TB y, entre los más rápidos, el más barato', () => {
    const d = distinguir([...grupo, ssd('agotado', 1, '1TB', '9000 MB/s', { stock: 0 })]);
    expect([...d.keys()].sort()).toEqual(['valor', 'veloz']);
    expect(d.get('valor')).toEqual({ corta: 'Mejor valor en 1 TB', explicacion: 'Menor costo por TB entre los de 1 TB disponibles' });
  });

  it('calla si hay menos de tres para comparar', () => {
    expect(distinguir(grupo.slice(0, 2)).size).toBe(0);
  });
});
