import { alternarOpcion, contarFiltros, explorar, FILTROS_VACIOS, opcionesDeFaceta, rangoDeCapacidad } from '../exploracion';
import { crearProducto } from './datosDePrueba';

const barato = crearProducto({ id: 'barato', price: 500, capacidad: '240GB', lectura: 'No disponible' });
const agotado = crearProducto({ id: 'agotado', price: 100, stock: 0, capacidad: '256GB' });
const rapido = crearProducto({ id: 'rapido', title: 'SSD Samsung 990 PRO, 2TB, M.2', price: 4000, capacidad: '2TB', lectura: '7400 MB/s', rating: 5 });
const productos = [agotado, barato, rapido];
const ids = (lista: { id: string }[]) => lista.map((p) => p.id);

describe('explorar', () => {
  it('deja los agotados al final en cualquier orden', () => {
    expect(ids(explorar(productos, FILTROS_VACIOS, 'sugerido'))).toEqual(['barato', 'rapido', 'agotado']);
    expect(ids(explorar(productos, FILTROS_VACIOS, 'precio-asc'))).toEqual(['barato', 'rapido', 'agotado']);
  });

  it('ordena por costo por TB y por velocidad, con los sin dato después', () => {
    expect(ids(explorar(productos, FILTROS_VACIOS, 'costo-tb'))).toEqual(['rapido', 'barato', 'agotado']);
    expect(ids(explorar(productos, FILTROS_VACIOS, 'velocidad'))).toEqual(['rapido', 'barato', 'agotado']);
  });

  it.each(['samsung 2 tb', '2TB  SÁMSUNG', '990', 'sku-rapido'])('encuentra «%s»', (texto) => {
    expect(ids(explorar(productos, { ...FILTROS_VACIOS, texto }, 'sugerido'))).toEqual(['rapido']);
  });

  it('combina filtros y no modifica la lista original', () => {
    const filtros = { ...alternarOpcion(FILTROS_VACIOS, 'capacidad', 'Hasta 256 GB'), soloDisponibles: true };
    expect(ids(explorar(productos, filtros, 'sugerido'))).toEqual(['barato']);
    expect(ids(productos)).toEqual(['agotado', 'barato', 'rapido']);
    expect(contarFiltros(filtros)).toBe(2);
  });
});

it.each(['pcie 4.0', 'PCI Express 4.0', '7,400 mb/s', '7400', '2000gb', 'western digital'])('encuentra por lo que muestra la pantalla: «%s»', (texto) => {
  const wd = crearProducto({ id: 'wd', title: 'SSD WD Black, 2TB', capacidad: '2TB', lectura: '7400 MB/s', interfaz: 'PCI Express 4.0' });
  expect(ids(explorar([barato, wd], { ...FILTROS_VACIOS, texto }, 'sugerido'))).toEqual(['wd']);
});

it('agrupa las capacidades por rango', () => {
  expect([120, 256, 480, 512, 960, 1000, 1920, 4000, 7000].map(rangoDeCapacidad)).toEqual([
    'Hasta 256 GB', 'Hasta 256 GB', '500 GB', '500 GB', '1 TB', '1 TB', '2 TB', '4 TB', 'Más de 4 TB',
  ]);
});

it('cuenta opciones respetando los demás filtros pero no la propia faceta', () => {
  const filtros = alternarOpcion(FILTROS_VACIOS, 'marca', 'Samsung');
  expect(opcionesDeFaceta(productos, filtros, 'marca')).toEqual([
    { valor: 'Kingston', cantidad: 2 },
    { valor: 'Samsung', cantidad: 1 },
  ]);
  expect(opcionesDeFaceta(productos, filtros, 'capacidad')).toEqual([{ valor: '2 TB', cantidad: 1 }]);
});

it('mantiene las opciones en su lugar aunque cambie su conteo', () => {
  const filtros = { ...FILTROS_VACIOS, texto: 'samsung' };
  const conMarca = alternarOpcion(alternarOpcion(filtros, 'marca', 'Samsung'), 'marca', 'Kingston');
  expect(opcionesDeFaceta(productos, conMarca, 'marca')).toEqual([
    { valor: 'Kingston', cantidad: 0 },
    { valor: 'Samsung', cantidad: 1 },
  ]);
});

it('un 5.0 con una reseña no le gana a un 4.9 con cientos, y sin reseñas va al final', () => {
  const lista = [
    crearProducto({ id: 'sin' }),
    crearProducto({ id: 'una', rating: 5, resenas: 1 }),
    crearProducto({ id: 'cientos', rating: 4.9, resenas: 300 }),
    crearProducto({ id: 'mala', rating: 3, resenas: 50 }),
  ];
  const ordenados = explorar(lista, FILTROS_VACIOS, 'calificacion');
  expect(ids(ordenados)).toEqual(['cientos', 'una', 'mala', 'sin']);
  expect(ordenados[0]).toBe(lista[2]);
});
