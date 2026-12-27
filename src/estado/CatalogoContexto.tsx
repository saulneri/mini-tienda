import { useGlobalSearchParams } from 'expo-router';
import { createContext, use, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { ErrorCatalogo, obtenerPagina, SIMULACIONES, type Simulacion } from '@/datos/catalogoApi';
import type { Producto } from '@/dominio/producto';
import { distinguir, type Distincion } from '@/dominio/recomendaciones';
import { ESTADO_INICIAL, estaCompleto, reducirCatalogo, type EstadoCatalogo } from './catalogoReductor';

type Catalogo = EstadoCatalogo & {
  porId: ReadonlyMap<string, Producto>;
  /** Productos que destacan en su capacidad; vacío hasta recibir todo el catálogo. */
  distinciones: ReadonlyMap<string, Distincion>;
  /** Reintenta todo si no hay nada en pantalla, o solo las páginas que faltaron. */
  reintentar: () => void;
};

const Contexto = createContext<Catalogo | null>(null);

/** Lee `?simulate=` solo al abrir: la URL cambia al navegar y no debe provocar otra carga. */
function useSimulacionInicial(): Simulacion | undefined {
  const { simulate } = useGlobalSearchParams<{ simulate?: string }>();
  const [inicial] = useState(() => SIMULACIONES.find((opcion) => opcion === simulate));
  return inicial;
}

/**
 * Dueño del catálogo para toda la app. Lo trae completo: la primera página se muestra en cuanto llega
 * y el resto se pide en paralelo. Las transiciones de estado viven en `reducirCatalogo`; aquí solo
 * están las peticiones.
 */
export function CatalogoProveedor({ children }: { children: ReactNode }) {
  const [estado, despachar] = useReducer(reducirCatalogo, ESTADO_INICIAL);
  const simulacion = useSimulacionInicial();
  const peticion = useRef<AbortController | null>(null);

  // `allSettled` y no `all`: si una página falla, las demás se conservan y solo se reintenta esa.
  const cargarPaginas = useCallback(async (paginas: readonly number[], senal: AbortSignal, simulada?: Simulacion) => {
    const resultados = await Promise.allSettled(
      paginas.map((pagina) => obtenerPagina(pagina, { senal, simulacion: simulada })),
    );
    // Otra carga la reemplazó: escribir esta respuesta pisaría datos más nuevos.
    if (senal.aborted) return;
    const recibidas = resultados.flatMap((r) => (r.status === 'fulfilled' ? r.value.productos : []));
    const faltantes = paginas.filter((_, i) => resultados[i].status === 'rejected');
    despachar({ tipo: 'resto', productos: recibidas, faltantes });
  }, []);

  const cargarTodo = useCallback(
    async (senal: AbortSignal, simulada?: Simulacion) => {
      despachar({ tipo: 'inicio' });
      try {
        const primera = await obtenerPagina(1, { senal, simulacion: simulada });
        if (senal.aborted) return;
        const faltantes = Array.from({ length: Math.max(0, primera.totalPaginas - 1) }, (_, i) => i + 2);
        despachar({ tipo: 'primera', productos: primera.productos, total: primera.total, faltantes });
        if (faltantes.length > 0) await cargarPaginas(faltantes, senal, simulada);
      } catch (error) {
        if (senal.aborted) return;
        console.warn('No se pudo cargar el catálogo', error);
        despachar({ tipo: 'fallo', error: error instanceof ErrorCatalogo ? error.tipo : 'servidor' });
      }
    },
    [cargarPaginas],
  );

  // Solo hay una carga vigente; empezar otra cancela la anterior.
  const nuevaPeticion = useCallback(() => {
    peticion.current?.abort();
    peticion.current = new AbortController();
    return peticion.current.signal;
  }, []);

  useEffect(() => {
    void cargarTodo(nuevaPeticion(), simulacion);
    return () => peticion.current?.abort();
  }, [cargarTodo, nuevaPeticion, simulacion]);

  const { fase, faltantes, productos } = estado;
  const reintentar = useCallback(() => {
    // La simulación solo aplica a la primera carga: así también se puede comprobar la recuperación.
    if (fase === 'listo' && faltantes.length > 0) {
      despachar({ tipo: 'reintentoParcial' });
      void cargarPaginas(faltantes, nuevaPeticion());
    } else {
      void cargarTodo(nuevaPeticion());
    }
  }, [cargarPaginas, cargarTodo, faltantes, fase, nuevaPeticion]);

  const porId = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos]);
  const completo = estaCompleto(estado);
  const distinciones = useMemo(() => distinguir(completo ? productos : []), [completo, productos]);
  const valor = useMemo(
    () => ({ ...estado, porId, distinciones, reintentar }),
    [distinciones, estado, porId, reintentar],
  );
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useCatalogo(): Catalogo {
  const catalogo = use(Contexto);
  if (!catalogo) throw new Error('useCatalogo necesita CatalogoProveedor');
  return catalogo;
}
