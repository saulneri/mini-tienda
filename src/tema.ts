import { Platform } from 'react-native';

export const color = {
  fondo: '#F3F5F4',
  superficie: '#FFFFFF',
  tinta: '#14201C',
  tintaSuave: '#55635D',
  borde: '#DCE2DF',
  acento: '#0B5D4B',
  acentoSuave: '#E1EFEA',
  sobreAcento: '#FFFFFF',
  aviso: '#8A4B00',
  avisoSuave: '#FDF0DC',
  peligro: '#A3261B',
  velo: 'rgba(10, 20, 16, 0.45)',
} as const;

export const espacio = { xs: 4, s: 8, m: 12, l: 16, xl: 24 } as const;
export const radio = { s: 6, m: 10, l: 16, total: 999 } as const;

/** La app es móvil: en pantallas anchas el contenido se queda en una columna legible. */
export const ANCHO_MAXIMO = 640;

/** Quita el parpadeo de selección y el retraso de doble toque en navegadores móviles. */
export const tactil = Platform.select({
  web: { userSelect: 'none', touchAction: 'manipulation' } as object,
  default: {},
});

/** Suaviza el hundimiento de los botones en web; en nativo el cambio es inmediato. */
export const transicionDePresion = Platform.select({
  web: {
    transitionProperty: 'transform, opacity',
    transitionDuration: '110ms',
    transitionTimingFunction: 'ease-out',
  } as object,
  default: {},
});
