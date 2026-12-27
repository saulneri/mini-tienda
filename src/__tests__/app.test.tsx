import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { crearItem, instalarApi } from './apiFalsa';

const CLAVE = 'mini-tienda/carrito/v1';
/** Deja pasar el margen que protege contra dobles toques. */
const esperarToque = () => act(async () => jest.advanceTimersByTime(400));
const abrir = (initialUrl: string) => renderRouter('src/app', { initialUrl });
const lineaGuardada = (id: string, precio: number, existencias: number, cantidad: number) => ({
  producto: { id, nombre: `Guardado ${id}`, marca: 'M', precio, existencias, imagen: null },
  cantidad,
});

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('catálogo', () => {
  it('[CAT-05] muestra error, y Reintentar recupera el catálogo', async () => {
    instalarApi([crearItem(1)]);
    await abrir('/?simulate=error');
    expect(await screen.findByText('El catálogo no está respondiendo')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Reintentar'));
    expect(await screen.findByText('Marca1 Modelo1')).toBeTruthy();
  });

  it('[CAT-04] distingue el catálogo vacío', async () => {
    instalarApi([crearItem(1)]);
    await abrir('/?simulate=empty');
    expect(await screen.findByText('Todavía no hay productos')).toBeTruthy();
  });

  it('sugiere la marca bien escrita y la busca con un toque', async () => {
    instalarApi([crearItem(1, { title: 'SSD Kingston A400, 1TB' }), crearItem(2)]);
    await abrir('/');
    await screen.findByText('2 productos');
    await fireEvent.changeText(screen.getByLabelText('Buscar productos'), 'kingstn');
    await fireEvent.press(await screen.findByLabelText('Buscar «Kingston»'));
    expect(await screen.findByText('1 producto')).toBeTruthy();
    expect(screen.getByText('Kingston A400')).toBeTruthy();
  });

  it('[PAG-04] si falla una página conserva el resto y reintenta solo la faltante', async () => {
    const rotas = new Set([2]);
    const api = instalarApi(Array.from({ length: 120 }, (_, i) => crearItem(i + 1)), rotas);
    await abrir('/');
    expect(await screen.findByText('Solo cargamos 100 de 120 productos.')).toBeTruthy();
    rotas.clear();
    api.mockClear();
    await fireEvent.press(screen.getByLabelText('Reintentar'));
    expect(await screen.findByText('120 productos')).toBeTruthy();
    expect(api).toHaveBeenCalledTimes(1);
    expect(String(api.mock.calls[0][0])).toContain('page=2');
  });

  it('[CAT-02, SEG-01] muestra títulos con HTML como texto', async () => {
    instalarApi([crearItem(1, { title: 'SSD <b>Oferta</b> & "Especial", 1TB' })]);
    await abrir('/');
    expect(await screen.findByText('<b>Oferta</b> & "Especial"')).toBeTruthy();
  });

  it('[EXP-03] busca y ofrece salida cuando no hay resultados', async () => {
    instalarApi([crearItem(1), crearItem(2)]);
    await abrir('/');
    await screen.findByText('2 productos');
    await fireEvent.changeText(screen.getByLabelText('Buscar productos'), 'modelo2');
    expect(await screen.findByText('1 producto')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Buscar productos'), 'zzz');
    expect(await screen.findByText('Sin resultados')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Quitar búsqueda y filtros'));
    expect(await screen.findByText('2 productos')).toBeTruthy();
  });

  it('filtra por marca desde la hoja', async () => {
    instalarApi([crearItem(1), crearItem(2)]);
    await abrir('/');
    await screen.findByText('2 productos');
    await fireEvent.press(screen.getByText('Filtros'));
    await fireEvent.press(await screen.findByText('Marca2'));
    expect(await screen.findByText('Ver 1 producto')).toBeTruthy();
    expect(screen.getByText('Filtros · 1')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Cerrar filtros'));
    await fireEvent.press(await screen.findByLabelText('Quitar filtro Marca2'));
    expect(await screen.findByText('2 productos')).toBeTruthy();
  });

  it('«En stock» oculta los agotados con un toque', async () => {
    instalarApi([crearItem(1), crearItem(2, { stock: 0 })]);
    await abrir('/');
    await screen.findByText('2 productos');
    await fireEvent.press(screen.getByText('En stock'));
    expect(await screen.findByText('1 producto')).toBeTruthy();
    expect(screen.queryByText('Marca2 Modelo2')).toBeNull();
  });
});

describe('inventario y carrito', () => {
  it('[INV-02] no deja rebasar existencias, ni con toques repetidos', async () => {
    instalarApi([crearItem(1, { stock: 2 })]);
    await abrir('/producto/p1');
    await fireEvent.press(await screen.findByLabelText('Agregar Marca1 Modelo1 al carrito'));
    await esperarToque();
    await fireEvent.press(screen.getByLabelText('Agregar otra pieza de Marca1 Modelo1'));
    await fireEvent.press(screen.getByLabelText('No hay más existencias de Marca1 Modelo1'));
    expect(screen.getByLabelText('2 en el carrito')).toBeTruthy();
    const [clave, valor] = jest.mocked(AsyncStorage.setItem).mock.lastCall!;
    expect(clave).toBe(CLAVE);
    expect(JSON.parse(valor)[0].cantidad).toBe(2);
  });

  it('[INV-03] el segundo toque de un doble toque no alcanza al control que aparece', async () => {
    instalarApi([crearItem(1, { stock: 5 })]);
    await abrir('/producto/p1');
    await fireEvent.press(await screen.findByLabelText('Agregar Marca1 Modelo1 al carrito'));
    await fireEvent.press(screen.getByLabelText('Quitar Marca1 Modelo1 del carrito'));
    await fireEvent.press(screen.getByLabelText('Ver carrito'));
    expect(screen).toHavePathname('/producto/p1');
    expect(screen.getByLabelText('1 en el carrito')).toBeTruthy();
    await esperarToque();
    await fireEvent.press(screen.getByLabelText('Ver carrito'));
    expect(screen).toHavePathname('/carrito');
  });

  it('[INV-03] insistir con una sola pieza deja exactamente una', async () => {
    instalarApi([crearItem(1, { stock: 1 })]);
    await abrir('/producto/p1');
    const boton = await screen.findByLabelText('Agregar Marca1 Modelo1 al carrito');
    await fireEvent.press(boton);
    await fireEvent.press(screen.getByLabelText('No hay más existencias de Marca1 Modelo1'));
    expect(screen.getByLabelText('1 en el carrito')).toBeTruthy();
  });

  it('[CAR-02, CAR-03] suma varios productos con centavos', async () => {
    instalarApi([crearItem(1, { price: 899.9, stock: 3 }), crearItem(2, { price: 249.5, stock: 2 })]);
    await AsyncStorage.setItem(CLAVE, JSON.stringify([lineaGuardada('p1', 899.9, 3, 2), lineaGuardada('p2', 249.5, 2, 1)]));
    await abrir('/carrito');
    expect(await screen.findByText('$2,049.30')).toBeTruthy();
    await esperarToque();
    await fireEvent.press(await screen.findByLabelText('Agregar otra pieza de Marca2 Modelo2'));
    expect(screen.getByText('$2,298.80')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Quitar una pieza de Marca1 Modelo1'));
    expect(screen.getByText('$1,398.90')).toBeTruthy();
  });

  it('[INV-01] un agotado se ve como tal y no se puede agregar', async () => {
    instalarApi([crearItem(1, { stock: 0 })]);
    await abrir('/producto/p1');
    expect(await screen.findByText('Agotado')).toBeTruthy();
    expect(screen.queryByLabelText(/^Agregar/)).toBeNull();
  });

  it('[INV-05, PER-04, PER-05, SEG-03] recupera el carrito y lo ajusta al catálogo vigente', async () => {
    await AsyncStorage.setItem(
      CLAVE,
      JSON.stringify([lineaGuardada('p1', 500, 9, 5), lineaGuardada('retirado', 99, 9, 1)]),
    );
    instalarApi([crearItem(1, { price: 1000, stock: 3 })]);
    await abrir('/carrito');
    expect(await screen.findByText('Subtotal · 3 piezas')).toBeTruthy();
    expect(screen.getAllByText('$3,000')).toHaveLength(2);
    expect(screen.getByText('Agotado')).toBeTruthy();
    expect(screen.getByText(/ajustamos a 3/)).toBeTruthy();
  });

  it('[CAR-04, PER-03] quita, deshace y sobrevive a un almacenamiento corrupto', async () => {
    await AsyncStorage.setItem(CLAVE, JSON.stringify([lineaGuardada('p1', 1000, 10, 2)]));
    instalarApi([crearItem(1, { price: 1000 })]);
    const { unmount } = await abrir('/carrito');
    await fireEvent.press(await screen.findByLabelText('Quitar Marca1 Modelo1 del carrito'));
    expect(await screen.findByText('Tu carrito está vacío')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Deshacer'));
    expect(screen.getByText('Tu carrito está vacío')).toBeTruthy(); // segundo toque de un doble toque
    await esperarToque();
    await fireEvent.press(screen.getByLabelText('Deshacer'));
    expect(await screen.findByText('Subtotal · 2 piezas')).toBeTruthy();
    await unmount();
    await AsyncStorage.setItem(CLAVE, '{corrupto');
    await abrir('/carrito');
    expect(await screen.findByText('Tu carrito está vacío')).toBeTruthy();
  });
});

describe('haz equipo', () => {
  const rapido = crearItem(1, { title: 'SSD Rapido Uno, 1TB', price: 3000 });
  rapido.attributes = [
    { title: 'Capacidad', value: '1TB' },
    { title: 'Interface', value: 'PCI Express 4.0' },
    { title: 'Factor de Forma', value: 'M.2' },
    { title: 'Velocidad de lectura', value: '6000 MB/s' },
  ];
  const amplio = crearItem(2, { title: 'SSD Amplio Dos, 2TB', price: 4000 });
  amplio.attributes = [
    { title: 'Capacidad', value: '2TB' },
    { title: 'Interface', value: 'SATA III' },
    { title: 'Factor de Forma', value: '2.5"' },
  ];

  it('agrega los dos con un toque y un doble toque no saca de la pantalla', async () => {
    instalarApi([rapido, amplio]);
    await abrir('/producto/p1');
    await fireEvent.press(await screen.findByLabelText('Agregar los dos · $7,000'));
    await fireEvent.press(screen.getByLabelText('Los dos están en tu carrito'));
    expect(screen).toHavePathname('/producto/p1');
    await esperarToque();
    await fireEvent.press(screen.getByLabelText('Los dos están en tu carrito'));
    expect(await screen.findByText('Subtotal · 2 piezas')).toBeTruthy();
    expect(screen.getByText('$7,000')).toBeTruthy();
  });

  it('si uno ya está en el carrito, solo cobra y agrega el otro', async () => {
    instalarApi([rapido, amplio]);
    await abrir('/producto/p1');
    await fireEvent.press(await screen.findByLabelText('Agregar Rapido Uno al carrito'));
    await fireEvent.press(await screen.findByLabelText('Agregar el que falta · $4,000'));
    expect(screen.getByLabelText('1 en el carrito')).toBeTruthy();
    expect(screen.getByLabelText('Los dos están en tu carrito')).toBeTruthy();
  });
});

describe('links y navegación', () => {
  it('[LNK-03] abre un producto que no viene en la primera página', async () => {
    instalarApi(Array.from({ length: 237 }, (_, i) => crearItem(i + 1)));
    await abrir('/producto/p237');
    expect(await screen.findByText('Marca237 Modelo237')).toBeTruthy();
    expect(screen.queryByText('Este producto no existe')).toBeNull();
  });

  it('[LNK-02, LNK-04] avisa que un producto no existe solo con el catálogo completo', async () => {
    instalarApi(Array.from({ length: 120 }, (_, i) => crearItem(i + 1)), new Set([2]));
    const { unmount } = await abrir('/producto/p110');
    expect(await screen.findByText('No pudimos buscar en todo el catálogo')).toBeTruthy();
    await unmount();
    instalarApi([crearItem(1)]);
    await abrir('/producto/inventado');
    expect(await screen.findByText('Este producto no existe')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Ver catálogo'));
    expect(await screen.findByText('Marca1 Modelo1')).toBeTruthy();
    expect(screen).toHavePathname('/');
  });

  it('[EXP-02] volver al catálogo desde el carrito conserva la búsqueda', async () => {
    instalarApi([crearItem(1), crearItem(2)]);
    await abrir('/');
    await screen.findByText('2 productos');
    await fireEvent.changeText(screen.getByLabelText('Buscar productos'), 'modelo2');
    await screen.findByText('1 producto');
    await fireEvent.press(screen.getByLabelText('Ver carrito, vacío'));
    await fireEvent.press(await screen.findByLabelText('Ver catálogo'));
    expect(await screen.findByText('1 producto')).toBeTruthy();
    expect(screen).toHavePathname('/');
  });
});
