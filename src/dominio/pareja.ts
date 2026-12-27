import { menorPor } from './menorPor';
import { estaAgotado, precioPorTB, type Producto } from './producto';

/** Dos SSD que se complementan: uno rápido para el sistema y otro amplio para archivos. */
export type Pareja = { rapido: Producto; espacio: Producto };

const CAPACIDAD_PARA_ARCHIVOS_GB = 960;
const CAPACIDAD_PARA_SISTEMA_GB = 480;
const LECTURA_RAPIDA_MBS = 3000;
/** La sugerencia acompaña a la compra; no debe costar mucho más que ella. */
const PROPORCION_MAXIMA_DE_PRECIO = 1.5;

const esPcie = (p: Producto) => p.formato === 'M.2' && !!p.interfaz?.startsWith('PCI Express');
const esSata = (p: Producto) => p.formato === '2.5"' && p.interfaz === 'SATA III';
const sirveParaArchivos = (p: Producto) => esSata(p) && (p.capacidadGB ?? 0) >= CAPACIDAD_PARA_ARCHIVOS_GB;
const sirveParaSistema = (p: Producto) =>
  esPcie(p) && (p.capacidadGB ?? 0) >= CAPACIDAD_PARA_SISTEMA_GB && (p.lecturaMBs ?? 0) >= LECTURA_RAPIDA_MBS;

/**
 * Van en conexiones distintas (M.2 y 2.5"), así que uno no sustituye al otro. Elige el de menor costo
 * por TB. No usa historial de compras porque la API no lo ofrece: con ese dato, solo cambiaría esta
 * función.
 */
export function buscarPareja(producto: Producto, catalogo: readonly Producto[]): Pareja | null {
  if (estaAgotado(producto)) return null;
  const candidatos = catalogo.filter(
    (p) => !estaAgotado(p) && p.precio <= producto.precio * PROPORCION_MAXIMA_DE_PRECIO,
  );
  const economico = (lista: Producto[]) => menorPor(lista, (p) => precioPorTB(p) ?? Infinity);

  if (sirveParaSistema(producto)) {
    const capacidad = producto.capacidadGB ?? 0;
    // 960 GB y 1 TB son la misma capacidad comercial.
    const espacio = economico(
      candidatos.filter((p) => sirveParaArchivos(p) && (p.capacidadGB ?? 0) >= capacidad * 0.95),
    );
    return espacio ? { rapido: producto, espacio } : null;
  }
  if (sirveParaArchivos(producto)) {
    const rapido = economico(candidatos.filter(sirveParaSistema));
    return rapido ? { rapido, espacio: producto } : null;
  }
  return null;
}
