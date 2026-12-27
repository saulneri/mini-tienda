import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { compartirLink, urlDeProducto } from '@/compartir';
import { Alternativas } from '@/componentes/Alternativas';
import { AvisoBarra } from '@/componentes/AvisoBarra';
import { Boton } from '@/componentes/Boton';
import { BotonIcono } from '@/componentes/BotonIcono';
import { Calificacion } from '@/componentes/Calificacion';
import { ControlCantidad } from '@/componentes/ControlCantidad';
import { BotonCarrito, Encabezado } from '@/componentes/Encabezado';
import { ErrorDeCatalogo } from '@/componentes/ErrorDeCatalogo';
import { EtiquetaDistincion } from '@/componentes/EtiquetaDistincion';
import { Existencias } from '@/componentes/Existencias';
import { FotoProducto } from '@/componentes/FotoProducto';
import { Mensaje } from '@/componentes/Mensaje';
import { ResumenTecnico } from '@/componentes/ResumenTecnico';
import { Texto } from '@/componentes/Texto';
import { TituloPagina } from '@/componentes/TituloPagina';
import { useIgnorarDobleToque } from '@/componentes/useIgnorarDobleToque';
import { cantidadDe } from '@/dominio/carrito';
import { formatearEntero, formatearPrecio } from '@/dominio/formato';
import { estaAgotado, precioPorTB, type Producto } from '@/dominio/producto';
import { useCarrito } from '@/estado/CarritoContexto';
import { useCatalogo } from '@/estado/CatalogoContexto';
import { useIrA } from '@/navegacion';
import { ANCHO_MAXIMO, color, espacio } from '@/tema';

export default function PantallaProducto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { fase, porId, total, faltantes, cargandoResto, reintentar } = useCatalogo();
  const irA = useIrA();
  const producto = porId.get(id);

  const cuerpo = () => {
    if (producto) return <Detalle producto={producto} />;
    if (fase === 'error') return <ErrorDeCatalogo />;
    if (fase === 'cargando' || cargandoResto) {
      return <ActivityIndicator style={estilos.espera} size="large" color={color.acento} aria-label="Cargando producto" />;
    }
    // Con el catálogo vacío o páginas sin recibir no se puede afirmar que el producto no exista.
    if (total === 0 || faltantes.length > 0) {
      return (
        <Mensaje icono="buscar" titulo="No pudimos buscar en todo el catálogo" detalle="Falta información por cargar. Inténtalo de nuevo para encontrar este producto.">
          <Boton titulo="Reintentar" onPress={reintentar} />
        </Mensaje>
      );
    }
    return (
      <Mensaje icono="buscar" titulo="Este producto no existe" detalle="El link puede estar incompleto o el producto ya no forma parte del catálogo.">
        <Boton titulo="Ver catálogo" onPress={irA.catalogo} />
      </Mensaje>
    );
  };

  return (
    <View style={estilos.pantalla}>
      <TituloPagina>{producto?.nombre ?? 'Producto'}</TituloPagina>
      <Encabezado
        titulo={producto?.marca ?? 'Producto'}
        conRegreso
        acciones={
          <>
            {producto && <BotonCompartir producto={producto} />}
            <BotonCarrito />
          </>
        }
      />
      {cuerpo()}
    </View>
  );
}

const MENSAJES_COMPARTIR = { copiado: 'Link copiado', fallido: 'No se pudo copiar' } as const;

function BotonCompartir({ producto }: { producto: Producto }) {
  const [mensaje, setMensaje] = useState<string | null>(null);
  useEffect(() => {
    if (!mensaje) return;
    const temporizador = setTimeout(() => setMensaje(null), 2500);
    return () => clearTimeout(temporizador);
  }, [mensaje]);

  const compartir = async () => {
    const resultado = await compartirLink(producto.nombre, urlDeProducto(producto.id));
    if (resultado !== 'compartido') setMensaje(MENSAJES_COMPARTIR[resultado]);
  };
  return (
    <>
      {mensaje && <Texto variante="detalle" role="status">{mensaje}</Texto>}
      <BotonIcono icono="compartir" etiqueta="Compartir producto" onPress={() => void compartir()} />
    </>
  );
}

function Detalle({ producto }: { producto: Producto }) {
  const agotado = estaAgotado(producto);
  const costoTB = precioPorTB(producto);
  const { distinciones } = useCatalogo();
  const distincion = distinciones.get(producto.id);
  return (
    <>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.foto}>
          <FotoProducto uri={producto.imagen} tamano={168} atenuada={agotado} prioridad="high" />
        </View>
        <View style={estilos.bloque}>
          {distincion && <EtiquetaDistincion>{distincion.explicacion}</EtiquetaDistincion>}
          <Texto variante="titulo" role="heading">{producto.nombre}</Texto>
          <ResumenTecnico producto={producto} />
          <Calificacion {...producto.calificacion} />
          <View style={estilos.precioFila}>
            <Texto style={estilos.precio}>{formatearPrecio(producto.precio)}</Texto>
            {producto.descuento > 0 && (
              <>
                <Texto variante="detalle" style={estilos.precioAnterior}>{formatearPrecio(producto.precioLista)}</Texto>
                <Texto variante="fuerte" style={estilos.descuento}>−{producto.descuento}%</Texto>
              </>
            )}
          </View>
          {costoTB !== null && <Texto variante="detalle">{formatearPrecio(Math.round(costoTB))} por TB</Texto>}
          <Existencias cantidad={producto.existencias} mostrarSiempre />
        </View>
        <Alternativas producto={producto} />
        <View style={estilos.bloque}>
          <Texto variante="subtitulo" role="heading">Especificaciones</Texto>
          <View>
            {[...producto.atributos, { titulo: 'SKU', valor: producto.sku }].map(({ titulo, valor }) => (
              <View key={titulo} style={estilos.especificacion}>
                <Texto style={estilos.especificacionTitulo}>{titulo === 'Interface' ? 'Interfaz' : titulo}</Texto>
                <Texto variante="fuerte" style={estilos.especificacionValor}>{valor}</Texto>
              </View>
            ))}
          </View>
          <Texto variante="detalle">{producto.titulo}</Texto>
        </View>
      </ScrollView>
      <BarraCompra producto={producto} />
    </>
  );
}

function BarraCompra({ producto }: { producto: Producto }) {
  const irA = useIrA();
  const { bottom } = useSafeAreaInsets();
  const { lineas } = useCarrito();
  const cantidad = cantidadDe(lineas, producto.id);

  if (estaAgotado(producto)) {
    return <AvisoBarra texto="Agotado por ahora. No se puede agregar al carrito." accion="Ver otros" onAccion={irA.catalogo} />;
  }
  return (
    <View style={[estilos.barra, { paddingBottom: espacio.m + bottom }]}>
      <View style={estilos.barraColumna}>
        {cantidad >= producto.existencias && (
          <Texto variante="detalle" role="status">
            {producto.existencias === 1
              ? 'Ya tienes la única pieza disponible.'
              : `Ya tienes las ${formatearEntero(producto.existencias)} piezas disponibles.`}
          </Texto>
        )}
        <View style={estilos.barraFila}>
          <ControlCantidad producto={producto} titulo="Agregar al carrito" expandir />
          {cantidad > 0 && <BotonVerCarrito />}
        </View>
      </View>
    </View>
  );
}

function BotonVerCarrito() {
  const irA = useIrA();
  const protegido = useIgnorarDobleToque();
  return <Boton titulo="Ver carrito" onPress={protegido(irA.carrito)} style={estilos.expandir} />;
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  espera: { flex: 1 },
  contenido: { width: '100%', maxWidth: ANCHO_MAXIMO, alignSelf: 'center', gap: espacio.s, paddingBottom: espacio.xl },
  foto: { alignItems: 'center', paddingVertical: espacio.m, backgroundColor: color.superficie },
  bloque: { padding: espacio.l, gap: espacio.s, backgroundColor: color.superficie },
  precioFila: { flexDirection: 'row', alignItems: 'baseline', gap: espacio.s, marginTop: espacio.xs },
  precio: { fontSize: 28, lineHeight: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  precioAnterior: { textDecorationLine: 'line-through' },
  descuento: { color: color.peligro },
  especificacion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espacio.l,
    paddingVertical: espacio.s + 2,
    borderBottomWidth: 1,
    borderBottomColor: color.borde,
  },
  especificacionTitulo: { color: color.tintaSuave },
  especificacionValor: { flexShrink: 1, textAlign: 'right' },
  barra: {
    alignItems: 'center',
    paddingTop: espacio.m,
    paddingHorizontal: espacio.l,
    backgroundColor: color.superficie,
    borderTopWidth: 1,
    borderTopColor: color.borde,
  },
  barraColumna: { width: '100%', maxWidth: ANCHO_MAXIMO, gap: espacio.s },
  barraFila: { flexDirection: 'row', gap: espacio.s },
  expandir: { flex: 1 },
});
