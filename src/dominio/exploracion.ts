import { estaAgotado, normalizarTexto, precioPorTB, type Producto } from './producto';

export type Faceta = 'capacidad' | 'marca' | 'interfaz' | 'formato';
export type Orden = 'sugerido' | 'precio-asc' | 'precio-desc' | 'costo-tb' | 'velocidad' | 'calificacion';

export type Filtros = {
  texto: string;
  soloDisponibles: boolean;
  seleccion: Record<Faceta, readonly string[]>;
};

export const FILTROS_VACIOS: Filtros = {
  texto: '',
  soloDisponibles: false,
  seleccion: { capacidad: [], marca: [], interfaz: [], formato: [] },
};

export const FACETAS: readonly { id: Faceta; titulo: string }[] = [
  { id: 'capacidad', titulo: 'Capacidad' },
  { id: 'marca', titulo: 'Marca' },
  { id: 'interfaz', titulo: 'Interfaz' },
  { id: 'formato', titulo: 'Formato' },
];

export const ORDENES: readonly { id: Orden; titulo: string }[] = [
  { id: 'sugerido', titulo: 'Sugeridos' },
  { id: 'precio-asc', titulo: 'Menor precio' },
  { id: 'precio-desc', titulo: 'Mayor precio' },
  { id: 'costo-tb', titulo: 'Menor costo por TB' },
  { id: 'velocidad', titulo: 'Más rápidos' },
  { id: 'calificacion', titulo: 'Mejor calificados' },
];

/** El catálogo trae 16 capacidades casi iguales (240/250/256 GB); se agrupan como las busca la gente. */
export const RANGOS_CAPACIDAD: readonly { titulo: string; hastaGB: number }[] = [
  { titulo: 'Hasta 256 GB', hastaGB: 256 },
  { titulo: '500 GB', hastaGB: 512 },
  { titulo: '1 TB', hastaGB: 1000 },
  { titulo: '2 TB', hastaGB: 2000 },
  { titulo: '4 TB', hastaGB: 4000 },
  { titulo: 'Más de 4 TB', hastaGB: Infinity },
];

export function rangoDeCapacidad(capacidadGB: number | null): string | null {
  if (capacidadGB === null) return null;
  return RANGOS_CAPACIDAD.find((rango) => capacidadGB <= rango.hastaGB)?.titulo ?? null;
}

function valorDeFaceta(producto: Producto, faceta: Faceta): string | null {
  return faceta === 'capacidad' ? rangoDeCapacidad(producto.capacidadGB) : producto[faceta];
}

function cumple(producto: Producto, filtros: Filtros, palabras: string[], omitir?: Faceta): boolean {
  if (filtros.soloDisponibles && estaAgotado(producto)) return false;
  if (!palabras.every((palabra) => producto.indice.includes(palabra))) return false;
  return FACETAS.every(({ id }) => {
    const elegidos = filtros.seleccion[id];
    if (id === omitir || elegidos.length === 0) return true;
    const valor = valorDeFaceta(producto, id);
    return valor !== null && elegidos.includes(valor);
  });
}

const enPalabras = (texto: string) => normalizarTexto(texto).split(' ').filter(Boolean);

/** Los productos sin el dato van al final, sea cual sea el sentido del orden. */
const ascendente = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity) || 0;
const descendente = (a: number | null, b: number | null) => (b ?? -Infinity) - (a ?? -Infinity) || 0;

const COMPARADORES: Record<Orden, (a: Producto, b: Producto) => number> = {
  sugerido: () => 0,
  'precio-asc': (a, b) => ascendente(a.precio, b.precio),
  'precio-desc': (a, b) => descendente(a.precio, b.precio),
  'costo-tb': (a, b) => ascendente(precioPorTB(a), precioPorTB(b)),
  velocidad: (a, b) => descendente(a.lecturaMBs, b.lecturaMBs),
  calificacion: (a, b) =>
    descendente(a.calificacion.promedio, b.calificacion.promedio) ||
    descendente(a.calificacion.total, b.calificacion.total),
};

/** Filtra y ordena. Los agotados quedan siempre al final para no estorbar la compra. */
export function explorar(productos: readonly Producto[], filtros: Filtros, orden: Orden): Producto[] {
  const palabras = enPalabras(filtros.texto);
  return productos
    .filter((producto) => cumple(producto, filtros, palabras))
    .sort((a, b) => Number(estaAgotado(a)) - Number(estaAgotado(b)) || COMPARADORES[orden](a, b));
}

export type OpcionFaceta = { valor: string; cantidad: number };

/**
 * Cuenta cada opción respetando los demás filtros, para no ofrecer combinaciones vacías.
 * El orden depende del catálogo entero, no del conteo: si no, las opciones cambiarían de lugar
 * justo al tocarlas.
 */
export function opcionesDeFaceta(
  productos: readonly Producto[],
  filtros: Filtros,
  faceta: Faceta,
): OpcionFaceta[] {
  const palabras = enPalabras(filtros.texto);
  const conteo = new Map<string, number>(filtros.seleccion[faceta].map((valor) => [valor, 0]));
  const frecuencia = new Map<string, number>();
  for (const producto of productos) {
    const valor = valorDeFaceta(producto, faceta);
    if (valor === null) continue;
    frecuencia.set(valor, (frecuencia.get(valor) ?? 0) + 1);
    if (cumple(producto, filtros, palabras, faceta)) {
      conteo.set(valor, (conteo.get(valor) ?? 0) + 1);
    }
  }
  const opciones = [...conteo].map(([valor, cantidad]) => ({ valor, cantidad }));
  if (faceta === 'capacidad') {
    const posicion = (valor: string) => RANGOS_CAPACIDAD.findIndex((rango) => rango.titulo === valor);
    return opciones.sort((a, b) => posicion(a.valor) - posicion(b.valor));
  }
  const peso = (valor: string) => frecuencia.get(valor) ?? 0;
  return opciones.sort((a, b) => peso(b.valor) - peso(a.valor) || a.valor.localeCompare(b.valor, 'es'));
}

export function alternarOpcion(filtros: Filtros, faceta: Faceta, valor: string): Filtros {
  const actuales = filtros.seleccion[faceta];
  const siguientes = actuales.includes(valor)
    ? actuales.filter((actual) => actual !== valor)
    : [...actuales, valor];
  return { ...filtros, seleccion: { ...filtros.seleccion, [faceta]: siguientes } };
}

/** Número de filtros activos, sin contar el texto buscado. */
export function contarFiltros(filtros: Filtros): number {
  const elegidos = FACETAS.reduce((suma, { id }) => suma + filtros.seleccion[id].length, 0);
  return elegidos + Number(filtros.soloDisponibles);
}
