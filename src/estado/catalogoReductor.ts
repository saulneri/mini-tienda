import type { Producto } from '@/dominio/producto';

export type EstadoCatalogo = {
  fase: 'cargando' | 'listo' | 'error';
  productos: readonly Producto[];
  /** Total que anuncia la API, aunque aún no se hayan recibido todos. */
  total: number;
  /** Páginas que todavía no se reciben. */
  faltantes: readonly number[];
  cargandoResto: boolean;
  error: 'conexion' | 'servidor' | null;
};

export type AccionCatalogo =
  | { tipo: 'inicio' }
  | { tipo: 'primera'; productos: Producto[]; total: number; faltantes: number[] }
  | { tipo: 'resto'; productos: Producto[]; faltantes: number[] }
  | { tipo: 'reintentoParcial' }
  | { tipo: 'fallo'; error: 'conexion' | 'servidor' };

export const ESTADO_INICIAL: EstadoCatalogo = {
  fase: 'cargando',
  productos: [],
  total: 0,
  faltantes: [],
  cargandoResto: false,
  error: null,
};

/** Si el catálogo cambia entre peticiones, un producto puede venir en dos páginas. */
function unir(actuales: readonly Producto[], nuevos: readonly Producto[]): Producto[] {
  return [...new Map([...actuales, ...nuevos].map((producto) => [producto.id, producto])).values()];
}

/** Transiciones del catálogo: cargando → listo o error, y listo → listo al recibir lo que falta. */
export function reducirCatalogo(estado: EstadoCatalogo, accion: AccionCatalogo): EstadoCatalogo {
  switch (accion.tipo) {
    case 'inicio':
      return ESTADO_INICIAL;
    case 'primera':
      return {
        fase: 'listo',
        productos: unir([], accion.productos),
        total: accion.total,
        faltantes: accion.faltantes,
        cargandoResto: accion.faltantes.length > 0,
        error: null,
      };
    case 'resto':
      return {
        ...estado,
        productos: unir(estado.productos, accion.productos),
        faltantes: accion.faltantes,
        cargandoResto: false,
      };
    case 'reintentoParcial':
      return { ...estado, cargandoResto: true };
    case 'fallo':
      return { ...ESTADO_INICIAL, fase: 'error', error: accion.error };
  }
}

/** Solo con todas las páginas se puede afirmar que algo no existe o que es lo mejor. */
export const estaCompleto = (estado: EstadoCatalogo) =>
  estado.fase === 'listo' && estado.faltantes.length === 0;
