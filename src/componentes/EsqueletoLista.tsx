import { StyleSheet, View } from 'react-native';
import { ANCHO_MAXIMO, color, espacio, radio } from '@/tema';
import { ALTO_FILA } from './FilaProducto';

/** Ocupa lo mismo que las filas reales: al llegar los datos nada cambia de lugar. */
export function EsqueletoLista({ filas = 6 }: { filas?: number }) {
  return (
    <View role="progressbar" aria-label="Cargando productos" style={estilos.lista}>
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} style={estilos.fila}>
          <View style={estilos.superior}>
            <View style={[estilos.bloque, estilos.foto]} />
            <View style={estilos.lineas}>
              <View style={[estilos.bloque, { width: '85%' }]} />
              <View style={[estilos.bloque, { width: '60%' }]} />
            </View>
          </View>
          <View style={[estilos.bloque, { width: '35%', height: 24 }]} />
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { flex: 1, overflow: 'hidden', width: '100%', maxWidth: ANCHO_MAXIMO, alignSelf: 'center' },
  fila: {
    height: ALTO_FILA,
    flexShrink: 0,
    paddingHorizontal: espacio.l,
    paddingVertical: espacio.m,
    justifyContent: 'space-between',
    backgroundColor: color.superficie,
    borderBottomWidth: 1,
    borderBottomColor: color.borde,
  },
  superior: { flexDirection: 'row', gap: espacio.m, alignItems: 'center' },
  lineas: { flex: 1, gap: espacio.s },
  bloque: { height: 14, borderRadius: radio.s, backgroundColor: color.borde },
  foto: { width: 80, height: 80 },
});
