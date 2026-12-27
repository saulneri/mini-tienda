import { createContext, use, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { cargarCarrito, escucharOtrasPestanas, guardarCarrito } from '@/datos/carritoAlmacen';
import { MARGEN_DOBLE_TOQUE_MS } from '@/dobleToque';
import { calcularSubtotal, contarPiezas, type ProductoEnCarrito } from '@/dominio/carrito';
import { useCatalogo } from './CatalogoContexto';
import { CARRITO_INICIAL, reducirCarrito, type EstadoCarrito } from './carritoReductor';
import { estaCompleto } from './catalogoReductor';

type CarritoCompartido = EstadoCarrito & {
  piezas: number;
  subtotal: number;
  /** Deja el producto en esa cantidad, sin rebasar existencias; cero lo quita. */
  fijar: (producto: ProductoEnCarrito, cantidad: number) => void;
  quitar: (id: string) => void;
  /** Devuelve a su lugar lo último que se quitó. */
  deshacer: () => void;
  descartarAvisos: () => void;
};

const Contexto = createContext<CarritoCompartido | null>(null);

/**
 * Dueño del carrito. Conecta `reducirCarrito` con el mundo exterior: recupera lo guardado, guarda cada
 * cambio y lo contrasta con el catálogo vigente. Las reglas de negocio están en `dominio/carrito`.
 */
export function CarritoProveedor({ children }: { children: ReactNode }) {
  const [estado, despachar] = useReducer(reducirCarrito, CARRITO_INICIAL);
  const { lineas, recuperado } = estado;
  const catalogo = useCatalogo();
  const { porId } = catalogo;
  // Un catálogo vacío es más probablemente una falla que 247 productos retirados a la vez.
  const completo = estaCompleto(catalogo) && catalogo.total > 0;

  useEffect(() => {
    let vigente = true;
    void cargarCarrito().then((guardado) => {
      if (vigente) despachar({ tipo: 'recuperar', guardado });
    });
    const dejarDeEscuchar = escucharOtrasPestanas((nuevas) => despachar({ tipo: 'reemplazar', lineas: nuevas }));
    return () => {
      vigente = false;
      dejarDeEscuchar();
    };
  }, []);

  // Antes de recuperar no se guarda: el carrito vacío inicial borraría el que está en el dispositivo.
  useEffect(() => {
    if (recuperado) void guardarCarrito(lineas);
  }, [lineas, recuperado]);

  // No depende de `lineas`: con dos pestañas y catálogos distintos se reescribirían sin fin.
  useEffect(() => {
    if (recuperado && porId.size > 0) despachar({ tipo: 'reconciliar', catalogo: porId, completo });
  }, [completo, porId, recuperado]);

  const ultimaQuita = useRef(0);
  const valor = useMemo<CarritoCompartido>(() => {
    // Al quitar algo, «Deshacer» o «Agregar» aparecen bajo el dedo: el segundo toque de un doble
    // toque anularía lo que la persona acaba de hacer.
    const siNoEsDobleToque = (accion: () => void) => {
      if (Date.now() - ultimaQuita.current >= MARGEN_DOBLE_TOQUE_MS) accion();
    };
    const quitar = (id: string) => {
      ultimaQuita.current = Date.now();
      despachar({ tipo: 'quitar', id });
    };
    return {
      ...estado,
      piezas: contarPiezas(estado.lineas),
      subtotal: calcularSubtotal(estado.lineas),
      fijar: (producto, cantidad) =>
        siNoEsDobleToque(() => {
          if (cantidad <= 0) quitar(producto.id);
          else despachar({ tipo: 'fijar', producto, cantidad });
        }),
      quitar: (id) => siNoEsDobleToque(() => quitar(id)),
      deshacer: () =>
        siNoEsDobleToque(() => {
          despachar({ tipo: 'deshacer' });
          // La línea pudo quitarse antes de conocer las existencias vigentes.
          if (porId.size > 0) despachar({ tipo: 'reconciliar', catalogo: porId, completo });
        }),
      descartarAvisos: () => despachar({ tipo: 'descartarAvisos' }),
    };
  }, [completo, estado, porId]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useCarrito(): CarritoCompartido {
  const carrito = use(Contexto);
  if (!carrito) throw new Error('useCarrito necesita CarritoProveedor');
  return carrito;
}
