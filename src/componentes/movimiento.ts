import { useCallback, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';

const DURACION_MS = 220;

let reducido = false;
const oyentes = new Set<() => void>();
const actualizar = (valor: boolean) => {
  reducido = valor;
  oyentes.forEach((avisar) => avisar());
};
AccessibilityInfo.isReduceMotionEnabled().then(actualizar, () => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', actualizar);

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
};

/** Preferencia «reducir movimiento» del sistema. */
export const useMovimientoReducido = () => useSyncExternalStore(suscribir, () => reducido, () => false);

/**
 * Animación breve que se dispara a propósito. `progreso` va de 0 a 1 y no provoca renderizados;
 * en reposo vale 1, así que montar el componente no anima nada.
 */
export function useImpulso() {
  const movimientoReducido = useMovimientoReducido();
  const [progreso] = useState(() => new Animated.Value(1));
  const lanzar = useCallback(() => {
    if (movimientoReducido) return;
    progreso.setValue(0);
    Animated.timing(progreso, {
      toValue: 1,
      duration: DURACION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [movimientoReducido, progreso]);
  return { progreso, lanzar };
}
