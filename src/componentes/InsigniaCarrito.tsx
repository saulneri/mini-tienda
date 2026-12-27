import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { color, radio } from '@/tema';
import { useImpulso } from './movimiento';
import { Texto } from './Texto';

/** Da un pulso solo cuando aumenta: confirma lo agregado sin insistir al cambiar de pantalla. */
export function InsigniaCarrito({ piezas }: { piezas: number }) {
  const { progreso, lanzar } = useImpulso();
  const anteriores = useRef(piezas);

  useEffect(() => {
    if (piezas > anteriores.current) lanzar();
    anteriores.current = piezas;
  }, [lanzar, piezas]);

  if (piezas === 0) return null;
  const scale = progreso.interpolate({ inputRange: [0, 0.45, 1], outputRange: [1, 1.3, 1] });
  return (
    <Animated.View style={[estilos.insignia, { transform: [{ scale }] }]} pointerEvents="none" aria-hidden>
      <Texto style={estilos.texto}>{piezas > 99 ? '99+' : piezas}</Texto>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  insignia: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radio.total,
    backgroundColor: color.acento,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { color: color.sobreAcento, fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
