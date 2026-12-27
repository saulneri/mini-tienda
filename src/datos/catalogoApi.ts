import { leerProducto, type Producto } from '@/dominio/producto';

const URL_CATALOGO = 'https://www.cyberpuerta.mx/api-internal/hiring/catalog';
/** Máximo que acepta la API; con 247 productos bastan tres peticiones. */
const TAMANO_PAGINA = 100;
const ESPERA_MAXIMA_MS = 15_000;

/** Modos de prueba de la API; en la app se activan con `?simulate=`. */
export const SIMULACIONES = ['slow', 'empty', 'error'] as const;
export type Simulacion = (typeof SIMULACIONES)[number];

export type Pagina = { productos: Producto[]; total: number; totalPaginas: number };

/** Distingue lo que la persona puede resolver (su conexión) de lo que no (el servidor). */
export class ErrorCatalogo extends Error {
  constructor(
    readonly tipo: 'conexion' | 'servidor',
    detalle: string,
  ) {
    super(detalle);
    this.name = 'ErrorCatalogo';
  }
}

function leerPagina(dato: unknown): Pagina {
  const { items, meta } = (dato ?? {}) as { items?: unknown; meta?: { total?: unknown; totalPages?: unknown } };
  if (!Array.isArray(items) || typeof meta?.total !== 'number' || typeof meta.totalPages !== 'number') {
    throw new ErrorCatalogo('servidor', 'La respuesta del catálogo no tiene el formato esperado');
  }
  return {
    productos: items.map(leerProducto).filter((producto) => producto !== null),
    total: meta.total,
    totalPaginas: meta.totalPages,
  };
}

/**
 * Pide una página y la valida. Cancela a los 15 segundos o cuando lo indique `senal`; todo fallo sale
 * como `ErrorCatalogo`.
 */
export async function obtenerPagina(
  pagina: number,
  { simulacion, senal }: { simulacion?: Simulacion; senal?: AbortSignal } = {},
): Promise<Pagina> {
  const parametros = new URLSearchParams({ page: String(pagina), pageSize: String(TAMANO_PAGINA) });
  if (simulacion) parametros.set('simulate', simulacion);

  const control = new AbortController();
  const cancelar = () => control.abort();
  const temporizador = setTimeout(cancelar, ESPERA_MAXIMA_MS);
  senal?.addEventListener('abort', cancelar);
  try {
    const respuesta = await fetch(`${URL_CATALOGO}?${parametros}`, { signal: control.signal });
    if (!respuesta.ok) throw new ErrorCatalogo('servidor', `El catálogo respondió ${respuesta.status}`);
    return leerPagina(await respuesta.json());
  } catch (error) {
    if (error instanceof ErrorCatalogo) throw error;
    // Un 200 que no es JSON (portal cautivo, CDN) no significa que falte internet.
    if (error instanceof SyntaxError) throw new ErrorCatalogo('servidor', error.message);
    throw new ErrorCatalogo('conexion', error instanceof Error ? error.message : 'Fallo de red');
  } finally {
    clearTimeout(temporizador);
    senal?.removeEventListener('abort', cancelar);
  }
}
