import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { color, espacio, radio, tactil } from '@/tema';
import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  titulo: string;
  onPress: () => void;
  icono?: NombreIcono;
  variante?: 'primario' | 'secundario';
  /** Nombre completo para lectores de pantalla cuando el título visible es corto. */
  etiqueta?: string;
  style?: StyleProp<ViewStyle>;
};

export function Boton({ titulo, onPress, icono, variante = 'primario', etiqueta, style }: Props) {
  const primario = variante === 'primario';
  const tinte = primario ? color.sobreAcento : color.acento;
  return (
    <Pressable
      role="button"
      aria-label={etiqueta ?? titulo}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.base,
        tactil,
        primario ? estilos.primario : estilos.secundario,
        pressed && estilos.presionado,
        style,
      ]}
    >
      {icono && <Icono nombre={icono} tamano={18} color={tinte} />}
      <Texto variante="fuerte" style={{ color: tinte }} numberOfLines={1}>
        {titulo}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: 44,
    paddingHorizontal: espacio.l,
    borderRadius: radio.m,
    borderWidth: 1,
    borderColor: color.acento,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacio.s,
  },
  primario: { backgroundColor: color.acento },
  secundario: { backgroundColor: color.superficie },
  presionado: { opacity: 0.75 },
});
