import { useState } from 'react';
import { MARGEN_DOBLE_TOQUE_MS } from '@/dobleToque';

/**
 * Para controles que aparecen justo donde se acaba de tocar: descarta el segundo toque de un doble
 * toque, que iba dirigido al botón anterior y no a este.
 */
export function useIgnorarDobleToque() {
  const [aparicion] = useState(() => Date.now());
  return (accion: () => void) => () => {
    if (Date.now() - aparicion >= MARGEN_DOBLE_TOQUE_MS) accion();
  };
}
