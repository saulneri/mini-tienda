import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { color, espacio, radio, tactil, transicionDePresion } from '@/tema';
import { Icono, type NombreIcono } from './Icono';
import { useMovimientoReducido } from './movimiento';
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
  const movimientoReducido = useMovimientoReducido();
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
        pressed && (movimientoReducido ? estilos.atenuado : estilos.hundido),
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
    ...transicionDePresion,
  },
  primario: { backgroundColor: color.acento },
  secundario: { backgroundColor: color.superficie },
  hundido: { opacity: 0.9, transform: [{ scale: 0.96 }] },
  atenuado: { opacity: 0.75 },
});
