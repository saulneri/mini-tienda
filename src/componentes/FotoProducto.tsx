import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { color, radio } from '@/tema';
import { Icono } from './Icono';

type Props = { uri: string | null; tamano: number; atenuada?: boolean; prioridad?: 'normal' | 'high' };

/** Foto contenida sobre blanco: las del catálogo miden de 150 a 270 px y a todo el ancho se ven borrosas. */
export function FotoProducto({ uri, tamano, atenuada = false, prioridad = 'normal' }: Props) {
  const [fallida, setFallida] = useState<string | null>(null);
  const lado = { width: tamano, height: tamano };
  return (
    <View style={[estilos.marco, lado, atenuada && estilos.atenuada]}>
      {uri && uri !== fallida ? (
        <Image
          source={uri}
          style={lado}
          contentFit="contain"
          recyclingKey={uri}
          priority={prioridad}
          onError={() => setFallida(uri)}
          alt=""
        />
      ) : (
        <Icono nombre="foto" tamano={32} color={color.tintaSuave} />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  marco: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.superficie,
    borderRadius: radio.s,
    overflow: 'hidden',
  },
  atenuada: { opacity: 0.75 },
});
