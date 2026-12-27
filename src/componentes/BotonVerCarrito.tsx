import type { StyleProp, ViewStyle } from 'react-native';
import { useIrA } from '@/navegacion';
import { Boton } from './Boton';
import { useIgnorarDobleToque } from './useIgnorarDobleToque';

type Props = { titulo?: string; variante?: 'primario' | 'secundario'; style?: StyleProp<ViewStyle> };

/** Aparece donde estaba «Agregar»: ignora el segundo toque de un doble toque. */
export function BotonVerCarrito({ titulo = 'Ver carrito', variante, style }: Props) {
  const irA = useIrA();
  const protegido = useIgnorarDobleToque();
  return <Boton titulo={titulo} variante={variante} onPress={protegido(irA.carrito)} style={style} />;
}
