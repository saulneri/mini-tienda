import { Link } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatearCapacidad, formatearEntero, formatearPrecio } from '@/dominio/formato';
import { estaAgotado, precioPorTB, type Producto } from '@/dominio/producto';
import { ANCHO_MAXIMO, color, espacio } from '@/tema';
import { Calificacion } from './Calificacion';
import { ControlCantidad } from './ControlCantidad';
import { Existencias } from './Existencias';
import { FotoProducto } from './FotoProducto';
import { Texto } from './Texto';

/** Altura fija: el listado conoce la posición de cada fila sin medirla y no salta al desplazarse. */
export const ALTO_FILA = 172;

function resumenTecnico({ capacidadGB, formato, interfaz, lecturaMBs }: Producto): string {
  return [
    capacidadGB && formatearCapacidad(capacidadGB),
    formato,
    interfaz?.replace('PCI Express', 'PCIe'),
    lecturaMBs && `${formatearEntero(lecturaMBs)} MB/s`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export const FilaProducto = memo(function FilaProducto({ producto }: { producto: Producto }) {
  const agotado = estaAgotado(producto);
  const costoTB = precioPorTB(producto);
  return (
    <View style={estilos.fila}>
      <Link href={{ pathname: '/producto/[id]', params: { id: producto.id } }} asChild>
        <Pressable style={estilos.enlace} aria-label={`${producto.nombre}, ${resumenTecnico(producto)}, ${formatearPrecio(producto.precio)}${agotado ? ', agotado' : ''}`}>
          <FotoProducto uri={producto.imagen} tamano={96} atenuada={agotado} />
          <View style={estilos.datos}>
            <Texto variante="fuerte" numberOfLines={2}>{producto.nombre}</Texto>
            <Texto variante="detalle" numberOfLines={1}>{resumenTecnico(producto)}</Texto>
            <View style={estilos.senales}>
              <Existencias cantidad={producto.existencias} />
              <Calificacion {...producto.calificacion} />
            </View>
          </View>
        </Pressable>
      </Link>
      <View style={estilos.compra}>
        <View style={estilos.precios}>
          <View style={estilos.precioFila}>
            <Texto variante="precio" style={agotado && estilos.apagado}>{formatearPrecio(producto.precio)}</Texto>
            {producto.descuento > 0 && (
              <Texto variante="detalle" style={estilos.descuento}>−{producto.descuento}%</Texto>
            )}
          </View>
          {costoTB !== null && <Texto variante="detalle">{formatearPrecio(Math.round(costoTB))} por TB</Texto>}
        </View>
        {!agotado && (
          <View style={estilos.control}>
            <ControlCantidad producto={producto} />
          </View>
        )}
      </View>
    </View>
  );
});

const estilos = StyleSheet.create({
  fila: {
    height: ALTO_FILA,
    width: '100%',
    maxWidth: ANCHO_MAXIMO,
    alignSelf: 'center',
    paddingHorizontal: espacio.l,
    paddingVertical: espacio.m,
    backgroundColor: color.superficie,
    borderBottomWidth: 1,
    borderBottomColor: color.borde,
    justifyContent: 'space-between',
  },
  enlace: { flexDirection: 'row', gap: espacio.m, height: 96 },
  datos: { flex: 1, gap: espacio.xs, justifyContent: 'center' },
  senales: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, minHeight: 22 },
  compra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44 },
  precios: { flexShrink: 1 },
  precioFila: { flexDirection: 'row', alignItems: 'baseline', gap: espacio.s },
  descuento: { color: color.peligro, fontWeight: '700' },
  apagado: { color: color.tintaSuave },
  control: { width: 128 },
});
