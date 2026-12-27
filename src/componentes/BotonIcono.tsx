import { Pressable, StyleSheet } from 'react-native';
import { color, radio, tactil } from '@/tema';
import { Icono, type NombreIcono } from './Icono';

type Props = {
  icono: NombreIcono;
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
  tinte?: string;
};

export function BotonIcono({ icono, etiqueta, onPress, deshabilitado = false, tinte = color.tinta }: Props) {
  return (
    <Pressable
      role="button"
      aria-label={etiqueta}
      aria-disabled={deshabilitado}
      disabled={deshabilitado}
      onPress={onPress}
      style={({ pressed }) => [estilos.base, tactil, pressed && estilos.presionado, deshabilitado && estilos.apagado]}
    >
      <Icono nombre={icono} color={tinte} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radio.m },
  presionado: { backgroundColor: color.acentoSuave },
  apagado: { opacity: 0.5 },
});
