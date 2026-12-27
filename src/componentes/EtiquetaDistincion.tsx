import { StyleSheet } from 'react-native';
import { color } from '@/tema';
import { Texto } from './Texto';

export function EtiquetaDistincion({ children }: { children: string }) {
  return (
    <Texto variante="detalle" numberOfLines={1} style={estilos.etiqueta}>
      {children}
    </Texto>
  );
}

const estilos = StyleSheet.create({ etiqueta: { color: color.acento, fontWeight: '700' } });
