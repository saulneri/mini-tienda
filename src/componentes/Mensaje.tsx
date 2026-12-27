import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { color, espacio, radio } from '@/tema';
import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = { icono: NombreIcono; titulo: string; detalle: string; children?: ReactNode };

/** Estado de pantalla completa: vacío, error o producto inexistente. */
export function Mensaje({ icono, titulo, detalle, children }: Props) {
  return (
    <View style={estilos.contenedor} role="status">
      <View style={estilos.circulo}>
        <Icono nombre={icono} tamano={30} color={color.acento} />
      </View>
      <Texto variante="subtitulo" style={estilos.centrado}>{titulo}</Texto>
      <Texto style={[estilos.centrado, estilos.detalle]}>{detalle}</Texto>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espacio.xl, gap: espacio.m },
  circulo: {
    width: 64,
    height: 64,
    borderRadius: radio.total,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.acentoSuave,
  },
  centrado: { textAlign: 'center' },
  detalle: { color: color.tintaSuave, maxWidth: 320, marginBottom: espacio.s },
});
