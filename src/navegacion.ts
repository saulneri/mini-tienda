import { useNavigation, useRouter } from 'expo-router';

/**
 * Navegación entre pantallas principales sin duplicarlas en la pila. `router.navigate` siempre apila,
 * así que «Ver catálogo» abriría otro listado sin los filtros ni la posición del original.
 */
export function useIrA() {
  const router = useRouter();
  const navegacion = useNavigation();
  return {
    /** Vuelve al catálogo que ya está abierto, o reemplaza la pantalla si se entró por un link. */
    catalogo: () => router.dismissTo('/'),
    /** Vuelve al carrito si está debajo; si no, lo abre encima para que «atrás» regrese aquí. */
    carrito: () => {
      const abierto = navegacion.getState()?.routes.some((ruta) => ruta.name === 'carrito');
      if (abierto) router.dismissTo('/carrito');
      else router.push('/carrito');
    },
  };
}
