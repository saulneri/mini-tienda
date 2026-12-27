import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pluralizar } from '@/dominio/formato';
import { useCarrito } from '@/estado/CarritoContexto';
import { useIrA } from '@/navegacion';
import { ANCHO_MAXIMO, color, espacio } from '@/tema';
import { BotonIcono } from './BotonIcono';
import { InsigniaCarrito } from './InsigniaCarrito';
import { Texto } from './Texto';

export function BotonCarrito() {
  const irA = useIrA();
  const { piezas, recuperado } = useCarrito();
  return (
    <View>
      <BotonIcono
        icono="carrito"
        etiqueta={piezas > 0 ? `Ver carrito, ${pluralizar(piezas, 'pieza', 'piezas')}` : 'Ver carrito, vacío'}
        onPress={irA.carrito}
      />
      {recuperado && <InsigniaCarrito piezas={piezas} />}
    </View>
  );
}

type Props = { titulo: string; conRegreso?: boolean; acciones?: ReactNode; children?: ReactNode };

export function Encabezado({ titulo, conRegreso = false, acciones, children }: Props) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  // Al entrar por un link compartido no hay pantalla previa: «atrás» lleva al catálogo.
  const regresar = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={[estilos.barra, { paddingTop: top }]}>
      <View style={estilos.columna}>
        <View style={estilos.fila}>
          {conRegreso && <BotonIcono icono="atras" etiqueta="Regresar" onPress={regresar} />}
          <Texto variante="subtitulo" role="heading" numberOfLines={1} style={[estilos.titulo, !conRegreso && estilos.tituloInicio]}>
            {titulo}
          </Texto>
          {acciones}
        </View>
        {children}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    backgroundColor: color.superficie,
    borderBottomWidth: 1,
    borderBottomColor: color.borde,
    alignItems: 'center',
    zIndex: 1,
  },
  columna: { width: '100%', maxWidth: ANCHO_MAXIMO },
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: espacio.xs },
  titulo: { flex: 1 },
  tituloInicio: { paddingLeft: espacio.m, fontSize: 20 },
});
