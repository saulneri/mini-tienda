import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvisoBarra } from '@/componentes/AvisoBarra';
import { Boton } from '@/componentes/Boton';
import { BotonIcono } from '@/componentes/BotonIcono';
import { ControlCantidad } from '@/componentes/ControlCantidad';
import { Encabezado } from '@/componentes/Encabezado';
import { Existencias } from '@/componentes/Existencias';
import { FotoProducto } from '@/componentes/FotoProducto';
import { Mensaje } from '@/componentes/Mensaje';
import { ResumenTecnico } from '@/componentes/ResumenTecnico';
import { Texto } from '@/componentes/Texto';
import { TituloPagina } from '@/componentes/TituloPagina';
import type { Linea } from '@/dominio/carrito';
import { formatearPrecio, pluralizar } from '@/dominio/formato';
import { useCarrito } from '@/estado/CarritoContexto';
import { useIrA } from '@/navegacion';
import { ANCHO_MAXIMO, color, espacio } from '@/tema';

export default function PantallaCarrito() {
  const { lineas, recuperado, avisos, ultimoQuitado, deshacer, descartarAvisos } = useCarrito();
  const irA = useIrA();

  const cuerpo = () => {
    if (!recuperado) return <ActivityIndicator style={estilos.espera} size="large" color={color.acento} />;
    if (lineas.length === 0) {
      return (
        <Mensaje icono="carrito" titulo="Tu carrito está vacío" detalle="Lo que agregues se guarda en este dispositivo, aunque cierres la app.">
          <Boton titulo="Ver catálogo" onPress={irA.catalogo} />
        </Mensaje>
      );
    }
    return (
      <>
        <ScrollView contentContainerStyle={estilos.lista}>
          {lineas.map((linea) => (
            <FilaCarrito key={linea.producto.id} linea={linea} />
          ))}
        </ScrollView>
        <Resumen />
      </>
    );
  };

  return (
    <View style={estilos.pantalla}>
      <TituloPagina>Tu carrito</TituloPagina>
      <Encabezado titulo="Tu carrito" conRegreso />
      {avisos.length > 0 && <AvisoBarra texto={avisos.join(' ')} accion="Entendido" onAccion={descartarAvisos} />}
      {ultimoQuitado && (
        <AvisoBarra texto={`Quitaste ${ultimoQuitado.linea.producto.nombre}.`} accion="Deshacer" onAccion={deshacer} />
      )}
      {cuerpo()}
    </View>
  );
}

function FilaCarrito({ linea: { producto, cantidad } }: { linea: Linea }) {
  const { quitar } = useCarrito();
  const agotado = producto.existencias <= 0;
  return (
    <View style={estilos.fila}>
      <View style={estilos.superior}>
        <Link href={{ pathname: '/producto/[id]', params: { id: producto.id } }} asChild>
          <Pressable style={estilos.enlace} aria-label={`Ver ${producto.nombre}${agotado ? ', agotado' : ''}`}>
            <FotoProducto uri={producto.imagen} tamano={72} atenuada={agotado} />
            <View style={estilos.datos}>
              <Texto variante="fuerte" numberOfLines={2}>{producto.nombre}</Texto>
              <ResumenTecnico producto={producto} />
              <Texto variante="detalle">{formatearPrecio(producto.precio)} c/u</Texto>
              {cantidad >= producto.existencias && !agotado ? (
                <Texto variante="detalle" style={estilos.tope}>Máximo disponible: {producto.existencias}</Texto>
              ) : (
                <Existencias cantidad={producto.existencias} />
              )}
            </View>
          </Pressable>
        </Link>
        <BotonIcono icono="cerrar" etiqueta={`Quitar ${producto.nombre} del carrito`} onPress={() => quitar(producto.id)} tinte={color.tintaSuave} />
      </View>
      {!agotado && (
        <View style={estilos.inferior}>
          <View style={estilos.control}>
            <ControlCantidad producto={producto} />
          </View>
          <Texto variante="precio">{formatearPrecio(producto.precio * cantidad)}</Texto>
        </View>
      )}
    </View>
  );
}

function Resumen() {
  const { piezas, subtotal } = useCarrito();
  const irA = useIrA();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[estilos.resumen, { paddingBottom: espacio.l + bottom }]}>
      <View style={estilos.resumenFila}>
        <Texto variante="fuerte" style={estilos.datos}>Subtotal · {pluralizar(piezas, 'pieza', 'piezas')}</Texto>
        <Texto style={estilos.subtotal} aria-live="polite">{formatearPrecio(subtotal)}</Texto>
      </View>
      <Boton titulo="Seguir comprando" variante="secundario" onPress={irA.catalogo} style={estilos.seguir} />
      <Texto variante="detalle">No incluye envío. El pago no forma parte de esta demo.</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  espera: { flex: 1 },
  lista: { width: '100%', maxWidth: ANCHO_MAXIMO, alignSelf: 'center', paddingBottom: espacio.xl },
  fila: {
    padding: espacio.l,
    gap: espacio.m,
    backgroundColor: color.superficie,
    borderBottomWidth: 1,
    borderBottomColor: color.borde,
  },
  superior: { flexDirection: 'row', alignItems: 'flex-start' },
  enlace: { flex: 1, flexDirection: 'row', gap: espacio.m },
  datos: { flex: 1, gap: 2 },
  tope: { color: color.aviso, fontWeight: '600' },
  inferior: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  control: { width: 136 },
  resumen: {
    alignItems: 'center',
    gap: espacio.s,
    padding: espacio.l,
    backgroundColor: color.superficie,
    borderTopWidth: 1,
    borderTopColor: color.borde,
  },
  resumenFila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, width: '100%', maxWidth: ANCHO_MAXIMO },
  seguir: { width: '100%', maxWidth: ANCHO_MAXIMO },
  subtotal: { fontSize: 24, lineHeight: 30, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
