import { RANGOS_CAPACIDAD, rangoDeCapacidad } from './exploracion';
import { formatearCapacidad, formatearEntero, formatearPrecio } from './formato';
import { estaAgotado, precioPorTB, type Producto } from './producto';

export type Distincion = { corta: string; explicacion: string };
export type Alternativa = { producto: Producto; ventaja: string };

/** Con menos opciones, «el mejor» no dice nada. */
const MINIMO_PARA_COMPARAR = 3;
const MAXIMO_ALTERNATIVAS = 3;
/** Una alternativa más rápida deja de serlo si cuesta mucho más. */
const SOBREPRECIO_TOLERADO = 1.25;
const DIFERENCIA_PARA_SER_SIMILAR = 0.3;
const MEJORA_MINIMA_DE_VELOCIDAD = 1.1;

const enMinuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1);
const menorPor = <T>(lista: readonly T[], valor: (elemento: T) => number): T | undefined =>
  lista.reduce<T | undefined>(
    (mejor, actual) => (mejor === undefined || valor(actual) < valor(mejor) ? actual : mejor),
    undefined,
  );

/**
 * Señala, en cada rango de capacidad, el disponible con menor costo por TB y el más rápido.
 * Sale solo de datos del catálogo: necesita recibirlo completo para no afirmar algo falso.
 */
export function distinguir(catalogo: readonly Producto[]): ReadonlyMap<string, Distincion> {
  const disponibles = catalogo.filter((p) => !estaAgotado(p));
  const distinciones = new Map<string, Distincion>();
  for (const { titulo: rango } of RANGOS_CAPACIDAD) {
    const productos = disponibles.filter((p) => rangoDeCapacidad(p.capacidadGB) === rango);
    if (productos.length < MINIMO_PARA_COMPARAR) continue;
    const donde = rango.startsWith('Hasta') ? enMinuscula(rango) : `en ${enMinuscula(rango)}`;
    const entre = `entre los de ${enMinuscula(rango)} disponibles`;
    // A igual velocidad gana el más barato.
    const rapido = menorPor(productos, (p) => p.precio / 1e9 - (p.lecturaMBs ?? 0));
    const barato = menorPor(productos, (p) => precioPorTB(p) ?? Infinity);
    if (rapido?.lecturaMBs) {
      distinciones.set(rapido.id, { corta: `Más veloz ${donde}`, explicacion: `Mayor velocidad de lectura ${entre}` });
    }
    if (barato) {
      distinciones.set(barato.id, { corta: `Mejor valor ${donde}`, explicacion: `Menor costo por TB ${entre}` });
    }
  }
  return distinciones;
}

/** SATA y PCIe no son intercambiables aunque compartan formato M.2; las versiones de PCIe sí. */
const conexion = ({ interfaz }: Producto) => (interfaz?.startsWith('PCI Express') ? 'PCIe' : interfaz);

const diferenciaDePrecio = (de: Producto, a: Producto) => {
  const diferencia = a.precio - de.precio;
  if (diferencia === 0) return 'al mismo precio';
  return `por ${formatearPrecio(Math.abs(diferencia))} ${diferencia > 0 ? 'más' : 'menos'}`;
};

/**
 * Hasta tres opciones disponibles del mismo formato y conexión, cada una con su ventaja concreta:
 * más barata, más rápida o de mayor capacidad. Completa con las de precio más cercano.
 */
export function buscarAlternativas(producto: Producto, catalogo: readonly Producto[]): Alternativa[] {
  const rango = rangoDeCapacidad(producto.capacidadGB);
  const comparables = catalogo.filter(
    (p) =>
      p.id !== producto.id &&
      !estaAgotado(p) &&
      p.formato === producto.formato &&
      conexion(p) === conexion(producto),
  );
  const mismaCapacidad = comparables.filter((p) => rangoDeCapacidad(p.capacidadGB) === rango);
  const elegidas: Alternativa[] = [];
  const libres = (lista: Producto[]) => lista.filter((p) => !elegidas.some((e) => e.producto.id === p.id));
  const agregar = (candidato: Producto | undefined, ventaja: (p: Producto) => string) => {
    if (candidato) elegidas.push({ producto: candidato, ventaja: ventaja(candidato) });
  };

  agregar(
    menorPor(mismaCapacidad.filter((p) => p.precio < producto.precio), (p) => p.precio),
    (p) => `${formatearPrecio(producto.precio - p.precio)} menos`,
  );

  const lectura = producto.lecturaMBs;
  if (lectura !== null) {
    const rapidas = libres(mismaCapacidad).filter(
      (p) =>
        (p.lecturaMBs ?? 0) >= lectura * MEJORA_MINIMA_DE_VELOCIDAD &&
        p.precio <= producto.precio * SOBREPRECIO_TOLERADO,
    );
    agregar(
      menorPor(rapidas, (p) => -(p.lecturaMBs ?? 0)),
      (p) => `${formatearEntero((p.lecturaMBs ?? 0) - lectura)} MB/s más ${diferenciaDePrecio(producto, p)}`,
    );
  }

  const capacidad = producto.capacidadGB;
  if (capacidad !== null) {
    const mayores = comparables.filter((p) => (p.capacidadGB ?? 0) >= capacidad * 1.8);
    agregar(
      menorPor(mayores, (p) => p.precio),
      (p) => `${formatearCapacidad(p.capacidadGB ?? 0)} ${diferenciaDePrecio(producto, p)}`,
    );
  }

  const distancia = (p: Producto) => Math.abs(p.precio - producto.precio);
  const cercanas = mismaCapacidad.filter((p) => distancia(p) <= producto.precio * DIFERENCIA_PARA_SER_SIMILAR);
  while (elegidas.length < MAXIMO_ALTERNATIVAS) {
    const cercana = menorPor(libres(cercanas), distancia);
    if (!cercana) break;
    agregar(cercana, (p) => `Similar ${diferenciaDePrecio(producto, p)}`);
  }
  return elegidas;
}
