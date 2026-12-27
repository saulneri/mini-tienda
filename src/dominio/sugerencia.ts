import { menorPor } from './menorPor';
import { normalizarTexto, OTROS_NOMBRES, type Producto } from './producto';

const LARGO_MINIMO = 4;
const LARGO_PARA_DOS_ERRORES = 6;

/** Distancia de Levenshtein: letras que hay que agregar, quitar o cambiar para igualar dos palabras. */
export function distancia(a: string, b: string): number {
  const primera = Array.from({ length: b.length + 1 }, (_, j) => j);
  return [...a].reduce<number[]>(
    (anterior, letra, i) =>
      [...b].reduce<number[]>(
        (fila, otra, j) => [...fila, Math.min(anterior[j + 1] + 1, fila[j] + 1, anterior[j] + Number(letra !== otra))],
        [i + 1],
      ),
    primera,
  )[b.length];
}

const palabrasDeMarca = (productos: readonly Producto[]) => [
  ...new Set(productos.flatMap(({ marca }) => `${marca} ${OTROS_NOMBRES[marca] ?? ''}`.split(' ')).filter(Boolean)),
];

/**
 * Corrige marcas mal escritas («kingstn» → «Kingston»). Devuelve null si no hay nada que corregir.
 * Solo toca palabras sin números: en los modelos un carácter distingue productos («980» y «990»).
 */
export function corregirMarcas(texto: string, productos: readonly Producto[]): string | null {
  const marcas = palabrasDeMarca(productos);
  const palabras = texto.trim().split(/\s+/);
  const corregidas = palabras.map((palabra) => {
    const buscada = normalizarTexto(palabra);
    if (buscada.length < LARGO_MINIMO || !/^[a-z]+$/.test(buscada)) return palabra;
    if (productos.some((p) => p.indice.includes(buscada))) return palabra;
    const permitida = buscada.length >= LARGO_PARA_DOS_ERRORES ? 2 : 1;
    const parecida = menorPor(marcas, (marca) => distancia(buscada, normalizarTexto(marca)));
    return parecida && distancia(buscada, normalizarTexto(parecida)) <= permitida ? parecida : palabra;
  });
  const resultado = corregidas.join(' ');
  return resultado === palabras.join(' ') ? null : resultado;
}
