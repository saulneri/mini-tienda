import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { leerCarrito, type Carrito } from '@/dominio/carrito';

/** Con versión: ante un cambio incompatible, una clave nueva evita malinterpretar datos viejos. */
const CLAVE = 'mini-tienda/carrito/v1';

/** Si el almacenamiento está bloqueado se sigue con un carrito en memoria: se puede usar igual. */
export async function cargarCarrito(): Promise<Carrito> {
  try {
    return leerCarrito(await AsyncStorage.getItem(CLAVE));
  } catch (error) {
    console.warn('No se pudo leer el carrito guardado', error);
    return [];
  }
}

export async function guardarCarrito(carrito: Carrito): Promise<void> {
  try {
    await AsyncStorage.setItem(CLAVE, JSON.stringify(carrito));
  } catch (error) {
    console.warn('No se pudo guardar el carrito', error);
  }
}

/**
 * En web, otra pestaña puede cambiar el carrito (por ejemplo, al abrir un link compartido).
 * Sin esto, la última pestaña en escribir borraría lo que agregó la otra.
 */
export function escucharOtrasPestanas(alCambiar: (carrito: Carrito) => void): () => void {
  if (Platform.OS !== 'web') return () => {};
  const manejar = (evento: StorageEvent) => {
    if (evento.key === CLAVE) alCambiar(leerCarrito(evento.newValue));
  };
  window.addEventListener('storage', manejar);
  return () => window.removeEventListener('storage', manejar);
}
