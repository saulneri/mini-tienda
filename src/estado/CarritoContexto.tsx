import { createContext, use, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { cargarCarrito, escucharOtrasPestanas, guardarCarrito } from '@/datos/carritoAlmacen';
import { calcularSubtotal, contarPiezas, type ProductoEnCarrito } from '@/dominio/carrito';
import { useCatalogo } from './CatalogoContexto';
import { CARRITO_INICIAL, reducirCarrito, type EstadoCarrito } from './carritoReductor';
import { estaCompleto } from './catalogoReductor';

type CarritoCompartido = EstadoCarrito & {
  piezas: number;
  subtotal: number;
  fijar: (producto: ProductoEnCarrito, cantidad: number) => void;
  quitar: (id: string) => void;
  deshacer: () => void;
  descartarAvisos: () => void;
};

const Contexto = createContext<CarritoCompartido | null>(null);

export function CarritoProveedor({ children }: { children: ReactNode }) {
  const [estado, despachar] = useReducer(reducirCarrito, CARRITO_INICIAL);
  const { lineas, recuperado } = estado;
  const catalogo = useCatalogo();
  const { porId } = catalogo;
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

  useEffect(() => {
    if (recuperado) void guardarCarrito(lineas);
  }, [lineas, recuperado]);

  useEffect(() => {
    if (recuperado && porId.size > 0) despachar({ tipo: 'reconciliar', catalogo: porId, completo });
  }, [completo, porId, recuperado]);

  const valor = useMemo<CarritoCompartido>(
    () => ({
      ...estado,
      piezas: contarPiezas(estado.lineas),
      subtotal: calcularSubtotal(estado.lineas),
      fijar: (producto, cantidad) => despachar({ tipo: 'fijar', producto, cantidad }),
      quitar: (id) => despachar({ tipo: 'quitar', id }),
      deshacer: () => {
        despachar({ tipo: 'deshacer' });
        // La línea pudo quitarse antes de conocer las existencias vigentes.
        if (porId.size > 0) despachar({ tipo: 'reconciliar', catalogo: porId, completo });
      },
      descartarAvisos: () => despachar({ tipo: 'descartarAvisos' }),
    }),
    [completo, estado, porId],
  );
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useCarrito(): CarritoCompartido {
  const carrito = use(Contexto);
  if (!carrito) throw new Error('useCarrito necesita CarritoProveedor');
  return carrito;
}
