import { Text, type TextProps, type TextStyle } from 'react-native';
import { color } from '@/tema';

const VARIANTES = {
  titulo: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  subtitulo: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
  cuerpo: { fontSize: 15, lineHeight: 21 },
  fuerte: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  detalle: { fontSize: 13, lineHeight: 18, color: color.tintaSuave },
  precio: { fontSize: 19, lineHeight: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
} as const satisfies Record<string, TextStyle>;

type Props = TextProps & { variante?: keyof typeof VARIANTES };

/** Texto con la escala tipográfica de la app y un tope de ampliación que no rompe las filas. */
export function Texto({ variante = 'cuerpo', style, ...resto }: Props) {
  return (
    <Text maxFontSizeMultiplier={1.3} {...resto} style={[{ color: color.tinta }, VARIANTES[variante], style]} />
  );
}
