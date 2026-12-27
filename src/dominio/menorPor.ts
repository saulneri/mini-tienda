/** El elemento con el valor más bajo; en empate, el primero. */
export const menorPor = <T>(lista: readonly T[], valor: (elemento: T) => number): T | undefined =>
  lista.reduce<T | undefined>(
    (mejor, actual) => (mejor === undefined || valor(actual) < valor(mejor) ? actual : mejor),
    undefined,
  );
