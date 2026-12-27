import { formatearCapacidad, formatearEntero } from './formato';
import type { Producto } from './producto';

type Datos = Pick<Producto, 'capacidadGB' | 'formato' | 'interfaz'> & { lecturaMBs?: number | null };

/** Lo que distingue a un SSD de otro, en orden de importancia para elegir. */
export function resumenTecnico({ capacidadGB, formato, interfaz, lecturaMBs }: Datos): string[] {
  return [
    capacidadGB ? formatearCapacidad(capacidadGB) : null,
    formato,
    interfaz?.replace('PCI Express', 'PCIe') ?? null,
    lecturaMBs ? `${formatearEntero(lecturaMBs)} MB/s` : null,
  ].filter((dato) => dato !== null);
}
