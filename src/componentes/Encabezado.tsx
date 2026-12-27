import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pluralizar } from '@/dominio/formato';
import { useCarrito } from '@/estado/CarritoContexto';
import { useIrA } from '@/navegacion';
import { ANCHO_MAXIMO, color, espacio, radio } from '@/tema';
import { BotonIcono } from './BotonIcono';
import { Texto } from './Texto';

export function BotonCarrito() {
  const irA = useIrA();
  const { piezas } = useCarrito();
  return (
    <View>
      <BotonIcono
        icono="carrito"
        etiqueta={piezas > 0 ? `Ver carrito, ${pluralizar(piezas, 'pieza', 'piezas')}` : 'Ver carrito, vacío'}
        onPress={irA.carrito}
      />
      {piezas > 0 && (
        <View style={estilos.insignia} pointerEvents="none" aria-hidden>
          <Texto style={estilos.insigniaTexto}>{piezas > 99 ? '99+' : piezas}</Texto>
        </View>
      )}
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
  insignia: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radio.total,
    backgroundColor: color.acento,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insigniaTexto: { color: color.sobreAcento, fontSize: 12, lineHeight: 16, fontWeight: '700' },
});
