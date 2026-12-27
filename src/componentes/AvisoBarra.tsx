import { StyleSheet, View } from 'react-native';
import { ANCHO_MAXIMO, color, espacio } from '@/tema';
import { Boton } from './Boton';
import { Texto } from './Texto';

type Props = { texto: string; accion: string; onAccion: () => void };

export function AvisoBarra({ texto, accion, onAccion }: Props) {
  return (
    <View style={estilos.aviso} role="status">
      <Texto variante="detalle" style={estilos.texto}>{texto}</Texto>
      <Boton titulo={accion} variante="secundario" onPress={onAccion} />
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    width: '100%',
    maxWidth: ANCHO_MAXIMO,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    paddingHorizontal: espacio.l,
    paddingVertical: espacio.s,
    backgroundColor: color.avisoSuave,
  },
  texto: { flex: 1, color: color.aviso },
});
