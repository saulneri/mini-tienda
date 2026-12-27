import type { Producto } from './producto';

/** Copia mínima del producto: permite pintar el carrito guardado antes de que responda la API. */
export type ProductoEnCarrito = Pick<
  Producto,
  'id' | 'nombre' | 'marca' | 'precio' | 'existencias' | 'imagen' | 'capacidadGB' | 'formato' | 'interfaz'
>;
export type Linea = { producto: ProductoEnCarrito; cantidad: number };
export type Carrito = readonly Linea[];

const resumir = (producto: ProductoEnCarrito): ProductoEnCarrito => {
  const { id, nombre, marca, precio, existencias, imagen, capacidadGB, formato, interfaz } = producto;
  return {
  id,
  nombre,
  marca,
  precio,
  existencias,
  imagen,
  capacidadGB,
  formato,
  interfaz,
  };
};

const acotar = (cantidad: number, existencias: number) =>
  Number.isFinite(cantidad) ? Math.max(0, Math.min(Math.floor(cantidad), existencias)) : 0;

export const cantidadDe = (carrito: Carrito, id: string) =>
  carrito.find((linea) => linea.producto.id === id)?.cantidad ?? 0;

export const contarPiezas = (carrito: Carrito) =>
  carrito.reduce((suma, linea) => suma + linea.cantidad, 0);

export const calcularSubtotal = (carrito: Carrito) =>
  carrito.reduce((suma, linea) => suma + linea.cantidad * linea.producto.precio, 0);

const POCAS_RESTANTES = 5;

/** Avisa cuánto falta para el tope solo cuando está cerca; lejos de él sería ruido. */
export function avisoDeTope(cantidad: number, existencias: number): string | null {
  if (cantidad <= 0 || existencias <= 0) return null;
  const restantes = existencias - cantidad;
  if (restantes > POCAS_RESTANTES) return null;
  if (restantes > 0) return `Puedes agregar ${restantes} más`;
  return existencias === 1 ? 'Ya tienes la única pieza disponible' : `Ya tienes las ${existencias} piezas disponibles`;
}

/** Fija la cantidad de un producto sin rebasar existencias. Cero o menos lo quita. */
export function fijarCantidad(carrito: Carrito, producto: ProductoEnCarrito, cantidad: number): Carrito {
  const permitida = acotar(cantidad, producto.existencias);
  const existe = carrito.some((linea) => linea.producto.id === producto.id);
  if (permitida === 0) return existe ? quitar(carrito, producto.id) : carrito;
  const nueva: Linea = { producto: resumir(producto), cantidad: permitida };
  return existe
    ? carrito.map((linea) => (linea.producto.id === producto.id ? nueva : linea))
    : [...carrito, nueva];
}

export const quitar = (carrito: Carrito, id: string): Carrito =>
  carrito.filter((linea) => linea.producto.id !== id);

/** Reinserta una línea recién quitada en el lugar que ocupaba. */
export function restaurar(carrito: Carrito, linea: Linea, posicion: number): Carrito {
  if (carrito.some((actual) => actual.producto.id === linea.producto.id)) return carrito;
  return [...carrito.slice(0, posicion), linea, ...carrito.slice(posicion)];
}

function describirCambio(antes: Linea, despues: Linea): string | null {
  const { nombre } = antes.producto;
  if (antes.cantidad > 0 && despues.cantidad === 0) return `${nombre} se agotó.`;
  if (despues.cantidad < antes.cantidad) {
    return `${nombre}: ajustamos a ${despues.cantidad} por existencias.`;
  }
  if (antes.producto.precio !== despues.producto.precio) return `${nombre} cambió de precio.`;
  return null;
}

/**
 * Compara el carrito guardado con el catálogo vigente. Un producto agotado o retirado conserva su
 * línea en cero (no suma al subtotal) para que la persona vea qué pasó en lugar de que desaparezca.
 */
export function reconciliar(
  carrito: Carrito,
  catalogo: ReadonlyMap<string, Producto>,
  catalogoCompleto: boolean,
): { carrito: Carrito; avisos: string[] } {
  const avisos: string[] = [];
  let huboCambios = false;
  const siguiente = carrito.map((linea) => {
    const vigente = catalogo.get(linea.producto.id);
    if (!vigente && !catalogoCompleto) return linea;
    const producto = vigente ? resumir(vigente) : { ...linea.producto, existencias: 0 };
    const nueva: Linea = { producto, cantidad: acotar(linea.cantidad, producto.existencias) };
    if (JSON.stringify(nueva) === JSON.stringify(linea)) return linea;
    huboCambios = true;
    const aviso = describirCambio(linea, nueva);
    if (aviso) avisos.push(aviso);
    return nueva;
  });
  return { carrito: huboCambios ? siguiente : carrito, avisos };
}

function esLinea(dato: unknown): dato is Linea {
  const linea = dato as Linea | null;
  const producto = linea?.producto;
  return (
    typeof producto?.id === 'string' &&
    typeof producto.nombre === 'string' &&
    typeof producto.marca === 'string' &&
    Number.isFinite(producto.precio) &&
    Number.isInteger(producto.existencias) &&
    (producto.imagen === null || typeof producto.imagen === 'string') &&
    Number.isInteger(linea?.cantidad) &&
    linea!.cantidad >= 0
  );
}

/** Los carritos guardados por versiones anteriores no traían especificaciones. */
const completar = ({ producto, cantidad }: Linea): Linea => ({
  producto: { ...producto, capacidadGB: producto.capacidadGB ?? null, formato: producto.formato ?? null, interfaz: producto.interfaz ?? null },
  cantidad,
});

/** Lee lo guardado en el dispositivo; descarta lo que no tenga la forma esperada. */
export function leerCarrito(serializado: string | null): Carrito {
  if (!serializado) return [];
  try {
    const datos: unknown = JSON.parse(serializado);
    return Array.isArray(datos) ? datos.filter(esLinea).map(completar) : [];
  } catch {
    return [];
  }
}
