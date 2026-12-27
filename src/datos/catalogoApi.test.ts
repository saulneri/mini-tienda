import { obtenerPagina } from './catalogoApi';

const responder = (cuerpo: unknown, ok = true, status = 200) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok, status, json: async () => cuerpo } as Response);
afterEach(() => jest.restoreAllMocks());

const item = { id: 'a', title: 'SSD WD Green, 1TB', price: 100, stock: 1 };

it('pide páginas de 100 y descarta productos sin lo indispensable', async () => {
  const fetch = responder({ items: [item, { id: 'roto' }], meta: { total: 2, totalPages: 1 } });
  const pagina = await obtenerPagina(2, { simulacion: 'slow' });
  expect(pagina.productos.map((p) => p.id)).toEqual(['a']);
  expect(fetch.mock.calls[0][0]).toContain('page=2&pageSize=100&simulate=slow');
});

it('distingue un fallo del servidor de uno de conexión', async () => {
  responder({}, false, 500);
  await expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'servidor' });
  responder({ algo: 'inesperado' });
  await expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'servidor' });
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'conexion' });
});

it.each([{ items: null, meta: {} }, { items: 'error' }, null])('[CAT-06] rechaza la respuesta malformada %j', async (cuerpo) => {
  responder(cuerpo);
  await expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'servidor' });
});

it('[CAT-07] abandona a los 15 segundos', async () => {
  jest.useFakeTimers();
  jest.spyOn(globalThis, 'fetch').mockImplementation(
    (_, opciones) =>
      new Promise((_resolver, rechazar) => {
        opciones?.signal?.addEventListener('abort', () => rechazar(new Error('Abortada')));
      }),
  );
  const resultado = expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'conexion' });
  await jest.advanceTimersByTimeAsync(15_000);
  await resultado;
  jest.useRealTimers();
});

it('[CAT-06] trata un 200 que no es JSON como fallo del servidor', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true, status: 200, json: async () => { throw new SyntaxError('Unexpected token <'); },
  } as unknown as Response);
  await expect(obtenerPagina(1)).rejects.toMatchObject({ tipo: 'servidor' });
});
