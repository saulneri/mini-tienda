import Svg, { Path } from 'react-native-svg';
import { color as colores } from '@/tema';

const TRAZOS = {
  atras: 'M15 5l-7 7 7 7',
  buscar: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16.2 16.2L21 21',
  carrito: 'M3 4h2.5l2.3 11h10.4l2-8H6.3M9.5 20a.6.6 0 1 0 0-.01M17 20a.6.6 0 1 0 0-.01',
  cerrar: 'M6 6l12 12M18 6L6 18',
  compartir: 'M12 15V4M8 7.5L12 3.5l4 4M6 11H5v9h14v-9h-1',
  estrella: 'M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.8l5.6-.7z',
  filtros: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',
  foto: 'M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17',
  mas: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  quitar: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5',
} as const;

export type NombreIcono = keyof typeof TRAZOS;
type Props = { nombre: NombreIcono; tamano?: number; color?: string; relleno?: boolean };

export function Icono({ nombre, tamano = 22, color = colores.tinta, relleno = false }: Props) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d={TRAZOS[nombre]}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={relleno ? color : 'none'}
      />
    </Svg>
  );
}
