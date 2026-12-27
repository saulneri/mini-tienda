import { Link } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatearPrecio } from '@/dominio/formato';
import { estaAgotado, type Producto } from '@/dominio/producto';
import { buscarAlternativas } from '@/dominio/recomendaciones';
import { useCatalogo } from '@/estado/CatalogoContexto';
import { color, espacio } from '@/tema';
import { FotoProducto } from './FotoProducto';
import { Texto } from './Texto';

/** Mantiene viva la búsqueda cuando el producto está agotado, es caro o se queda corto. */
export function Alternativas({ producto }: { producto: Producto }) {
  const { productos } = useCatalogo();
  const alternativas = useMemo(() => buscarAlternativas(producto, productos), [producto, productos]);
  if (alternativas.length === 0) return null;
  return (
    <View style={estilos.bloque}>
      <Texto variante="subtitulo" role="heading">
        {estaAgotado(producto) ? 'Disponibles ahora' : 'Compara antes de decidir'}
      </Texto>
      {alternativas.map(({ producto: otro, ventaja }) => (
        <Link key={otro.id} push href={{ pathname: '/producto/[id]', params: { id: otro.id } }} asChild>
          <Pressable style={estilos.fila} aria-label={`${otro.nombre}, ${ventaja}, ${formatearPrecio(otro.precio)}`}>
            <FotoProducto uri={otro.imagen} tamano={52} />
            <View style={estilos.datos}>
              <Texto variante="fuerte" numberOfLines={1}>{otro.nombre}</Texto>
              <Texto variante="detalle" style={estilos.ventaja}>{ventaja}</Texto>
            </View>
            <Texto variante="fuerte">{formatearPrecio(otro.precio)}</Texto>
          </Pressable>
        </Link>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { padding: espacio.l, gap: espacio.s, backgroundColor: color.superficie },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: color.borde,
    paddingTop: espacio.s,
  },
  datos: { flex: 1 },
  ventaja: { color: color.acento, fontWeight: '600' },
});
