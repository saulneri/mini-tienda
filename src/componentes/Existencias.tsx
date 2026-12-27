import { StyleSheet, View } from 'react-native';
import { formatearEntero } from '@/dominio/formato';
import { color, espacio, radio } from '@/tema';
import { Texto } from './Texto';

const POCAS = 5;

/** Agotado y pocas piezas se distinguen por texto y color, no solo por color. */
export function Existencias({ cantidad, mostrarSiempre = false }: { cantidad: number; mostrarSiempre?: boolean }) {
  if (cantidad <= 0) {
    return (
      <View style={[estilos.etiqueta, estilos.agotado]}>
        <Texto variante="detalle" style={estilos.textoAgotado}>Agotado</Texto>
      </View>
    );
  }
  if (cantidad <= POCAS) {
    return (
      <View style={[estilos.etiqueta, estilos.pocas]}>
        <Texto variante="detalle" style={estilos.textoPocas}>
          {cantidad === 1 ? 'Última pieza' : `Últimas ${cantidad} piezas`}
        </Texto>
      </View>
    );
  }
  return mostrarSiempre ? <Texto variante="detalle">{formatearEntero(cantidad)} disponibles</Texto> : null;
}

const estilos = StyleSheet.create({
  etiqueta: { alignSelf: 'flex-start', paddingHorizontal: espacio.s, paddingVertical: 2, borderRadius: radio.s },
  agotado: { backgroundColor: color.tinta },
  pocas: { backgroundColor: color.avisoSuave },
  textoAgotado: { color: color.superficie, fontWeight: '600' },
  textoPocas: { color: color.aviso, fontWeight: '600' },
});
