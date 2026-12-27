import { useState } from 'react';

const MARGEN_MS = 350;

/**
 * Para controles que aparecen justo donde se acaba de tocar: descarta el segundo toque de un doble
 * toque, que iba dirigido al botón anterior y no a este.
 */
export function useIgnorarDobleToque() {
  const [aparicion] = useState(() => Date.now());
  return (accion: () => void) => () => {
    if (Date.now() - aparicion >= MARGEN_MS) accion();
  };
}
