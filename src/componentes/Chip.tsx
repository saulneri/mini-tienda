import { Platform, Pressable, StyleSheet } from 'react-native';
import { color, espacio, radio, tactil } from '@/tema';
import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  titulo: string;
  onPress: () => void;
  activo?: boolean;
  cuenta?: number;
  icono?: NombreIcono;
  /** Muestra una × para indicar que al tocarlo se quita. */
  quitable?: boolean;
  /** «radio» para elegir una sola opción; «checkbox» para varias; «button» si abre otra cosa. */
  rol?: 'radio' | 'checkbox' | 'button';
};

/** React Native Web solo activa con Espacio los botones; casillas y opciones también lo necesitan. */
const activarConEspacio = (activar: () => void) =>
  Platform.select({
    web: {
      onKeyDown: (evento: { key: string; preventDefault: () => void }) => {
        if (evento.key !== ' ') return;
        evento.preventDefault();
        activar();
      },
    } as object,
    default: {},
  });

export function Chip({ titulo, onPress, activo = false, cuenta, icono, quitable = false, rol = 'checkbox' }: Props) {
  const tinte = activo ? color.sobreAcento : color.tinta;
  return (
    <Pressable
      role={rol}
      aria-label={quitable ? `Quitar filtro ${titulo}` : undefined}
      aria-checked={rol === 'button' ? undefined : activo}
      onPress={onPress}
      {...(rol !== 'button' && activarConEspacio(onPress))}
      style={({ pressed }) => [estilos.chip, tactil, activo && estilos.activo, pressed && estilos.presionado]}
    >
      {icono && <Icono nombre={icono} tamano={18} color={tinte} />}
      <Texto style={[estilos.texto, { color: tinte }]}>{titulo}</Texto>
      {cuenta !== undefined && (
        <Texto variante="detalle" style={activo && { color: tinte }}>{cuenta}</Texto>
      )}
      {quitable && <Icono nombre="cerrar" tamano={16} color={tinte} />}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: espacio.m,
    borderRadius: radio.total,
    borderWidth: 1,
    borderColor: color.borde,
    backgroundColor: color.superficie,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activo: { backgroundColor: color.acento, borderColor: color.acento },
  presionado: { opacity: 0.7 },
  texto: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
});
