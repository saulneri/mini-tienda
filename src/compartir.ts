import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

const URL_PRODUCCION = 'https://mini-tienda-saul.pages.dev';

/** En web usa el dominio actual, para que el link también sirva en pruebas locales. */
export const urlDeProducto = (id: string) => {
  const origen = Platform.OS === 'web' ? window.location.origin : URL_PRODUCCION;
  return `${origen}/producto/${encodeURIComponent(id)}`;
};

/** Abre el menú del sistema; si no existe, copia el link. */
export async function compartirLink(titulo: string, url: string): Promise<'compartido' | 'copiado' | 'fallido'> {
  const hayMenu = Platform.OS !== 'web' || typeof navigator.share === 'function';
  if (hayMenu) {
    try {
      await Share.share(Platform.OS === 'web' ? { title: titulo, url } : { message: `${titulo}\n${url}` });
      return 'compartido';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'compartido';
    }
  }
  try {
    return (await Clipboard.setStringAsync(url)) ? 'copiado' : 'fallido';
  } catch {
    return 'fallido';
  }
}
