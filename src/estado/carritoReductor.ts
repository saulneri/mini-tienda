import { fijarCantidad, quitar, reconciliar, restaurar, type Carrito, type Linea, type ProductoEnCarrito } from '@/dominio/carrito';
import type { Producto } from '@/dominio/producto';

export type EstadoCarrito = {
  lineas: Carrito;
  /** Falso hasta leer lo guardado; antes de eso no se escribe, para no pisarlo. */
  recuperado: boolean;
  avisos: readonly string[];
  /** Con su posición, para que «Deshacer» la regrese al mismo lugar. */
  ultimoQuitado: { linea: Linea; posicion: number } | null;
};

export type AccionCarrito =
  | { tipo: 'recuperar'; guardado: Carrito }
  | { tipo: 'reemplazar'; lineas: Carrito }
  | { tipo: 'fijar'; producto: ProductoEnCarrito; cantidad: number }
  | { tipo: 'quitar'; id: string }
  | { tipo: 'deshacer' }
  | { tipo: 'reconciliar'; catalogo: ReadonlyMap<string, Producto>; completo: boolean }
  | { tipo: 'descartarAvisos' };

export const CARRITO_INICIAL: EstadoCarrito = { lineas: [], recuperado: false, avisos: [], ultimoQuitado: null };

function quitarLinea(estado: EstadoCarrito, id: string): EstadoCarrito {
  const posicion = estado.lineas.findIndex((linea) => linea.producto.id === id);
  if (posicion < 0) return estado;
  return {
    ...estado,
    lineas: quitar(estado.lineas, id),
    ultimoQuitado: { linea: estado.lineas[posicion], posicion },
  };
}

/** Transiciones del carrito, sin efectos: con el mismo estado y acción, el mismo resultado. */
export function reducirCarrito(estado: EstadoCarrito, accion: AccionCarrito): EstadoCarrito {
  switch (accion.tipo) {
    case 'recuperar': {
      // Lo que se haya tocado antes de terminar la lectura gana sobre lo guardado.
      const tocados = new Set(estado.lineas.map((linea) => linea.producto.id));
      const previas = accion.guardado.filter((linea) => !tocados.has(linea.producto.id));
      return { ...estado, recuperado: true, lineas: [...previas, ...estado.lineas] };
    }
    // Llega de otra pestaña, que hizo el último cambio.
    case 'reemplazar':
      return { ...estado, lineas: accion.lineas, ultimoQuitado: null };
    case 'fijar':
      if (accion.cantidad <= 0) return quitarLinea(estado, accion.producto.id);
      return {
        ...estado,
        lineas: fijarCantidad(estado.lineas, accion.producto, accion.cantidad),
        ultimoQuitado: null,
      };
    case 'quitar':
      return quitarLinea(estado, accion.id);
    case 'deshacer':
      if (!estado.ultimoQuitado) return estado;
      return {
        ...estado,
        lineas: restaurar(estado.lineas, estado.ultimoQuitado.linea, estado.ultimoQuitado.posicion),
        ultimoQuitado: null,
      };
    case 'reconciliar': {
      const { carrito, avisos } = reconciliar(estado.lineas, accion.catalogo, accion.completo);
      if (carrito === estado.lineas) return estado;
      return { ...estado, lineas: carrito, avisos: [...estado.avisos, ...avisos] };
    }
    case 'descartarAvisos':
      return { ...estado, avisos: [] };
  }
}
