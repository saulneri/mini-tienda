type Item = { id: string; title: string; price: number; stock: number };

export const crearItem = (n: number, cambios: Partial<Item> = {}) => ({
  id: `p${n}`,
  title: `SSD Marca${n} Modelo${n}, 1TB, M.2`,
  price: 1000 + n,
  stock: 10,
  sku: `SKU${n}`,
  listPrice: 1000 + n,
  discountPercent: 0,
  picture: 'https://ejemplo.test/foto.jpg',
  rating: { global: 0, total: 0 },
  attributes: [{ title: 'Capacidad', value: '1TB' }],
  ...cambios,
});

/** Imita la API real: pagina, acepta `simulate` y puede fallar en las páginas indicadas. */
export function instalarApi(items: ReturnType<typeof crearItem>[], paginasRotas = new Set<number>()) {
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async (entrada) => {
    const { searchParams } = new URL(String(entrada));
    const page = Number(searchParams.get('page'));
    const pageSize = Number(searchParams.get('pageSize'));
    const simulate = searchParams.get('simulate');
    if (simulate === 'error' || paginasRotas.has(page)) {
      return { ok: false, status: 500, json: async () => ({}) } as Response;
    }
    const todos = simulate === 'empty' ? [] : items;
    const cuerpo = {
      items: todos.slice((page - 1) * pageSize, page * pageSize),
      meta: { page, pageSize, total: todos.length, totalPages: Math.ceil(todos.length / pageSize) },
    };
    return { ok: true, status: 200, json: async () => cuerpo } as Response;
  });
}
