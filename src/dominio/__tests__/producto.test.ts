import { leerCapacidadGB, leerProducto, precioPorTB } from '../producto';
import { crearProducto } from './datosDePrueba';

describe('leerProducto', () => {
  it.each([
    ['SSD Patriot P220, 2TB, 2.5"', 'Patriot', 'Patriot P220'],
    ['SSD Externo Adata SE880, 2TB, USB-C 3.2, Azul', 'Adata', 'Adata SE880'],
    ['SSD Team Group GX2, 256GB', 'Team Group', 'Team Group GX2'],
    ['SSD WD WD Black SN8100 NVMe, 1TB', 'WD', 'WD Black SN8100 NVMe'],
    ['Disco Duro para NAS Synology SAT5221-960G 2.5", 960GB', 'Synology', 'Synology SAT5221-960G 2.5"'],
  ])('separa marca y nombre de «%s»', (title, marca, nombre) => {
    expect(crearProducto({ title })).toMatchObject({ marca, nombre });
  });

  it('acepta velocidades con y sin espacio y descarta «No disponible»', () => {
    expect(crearProducto({ lectura: '550MB/s' }).lecturaMBs).toBe(550);
    expect(crearProducto({ lectura: '7400 MB/s' }).lecturaMBs).toBe(7400);
    const sinDato = crearProducto({ lectura: 'No disponible' });
    expect(sinDato.lecturaMBs).toBeNull();
    expect(sinDato.atributos.map((a) => a.titulo)).not.toContain('Velocidad de lectura');
  });

  it('rechaza datos sin identificador, título o precio válido', () => {
    expect(leerProducto(null)).toBeNull();
    expect(leerProducto({ id: 'x', title: 'Algo', price: 0 })).toBeNull();
    expect(leerProducto({ title: 'Algo', price: 10 })).toBeNull();
  });

  it('trata existencias negativas o ausentes como agotado', () => {
    expect(crearProducto({ stock: -3 }).existencias).toBe(0);
    expect(leerProducto({ id: 'x', title: 'Algo', price: 10 })?.existencias).toBe(0);
  });
});

it('convierte capacidades y calcula el costo por TB', () => {
  expect(leerCapacidadGB('1.92TB')).toBe(1920);
  expect(leerCapacidadGB('960 GB')).toBe(960);
  expect(leerCapacidadGB('desconocida')).toBeNull();
  expect(precioPorTB(crearProducto({ price: 1000, capacidad: '500GB' }))).toBe(2000);
});
