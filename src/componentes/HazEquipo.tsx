import { Link } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { cantidadDe } from '@/dominio/carrito';
import { formatearCapacidad, formatearPrecio } from '@/dominio/formato';
import { buscarPareja } from '@/dominio/pareja';
import type { Producto } from '@/dominio/producto';
import { useCarrito } from '@/estado/CarritoContexto';
import { useCatalogo } from '@/estado/CatalogoContexto';
import { estaCompleto } from '@/estado/catalogoReductor';
import { color, espacio } from '@/tema';
import { Boton } from './Boton';
import { BotonVerCarrito } from './BotonVerCarrito';
import { FotoProducto } from './FotoProducto';
import { Texto } from './Texto';

/** Sugiere un complemento por compatibilidad, sin afirmar qué compraron otros: la API no lo dice. */
export function HazEquipo({ producto }: { producto: Producto }) {
  const catalogo = useCatalogo();
  const { productos } = catalogo;
  // Con el catálogo a medias la sugerencia cambiaría frente a la persona.
  const completo = estaCompleto(catalogo);
  const pareja = useMemo(() => (completo ? buscarPareja(producto, productos) : null), [completo, producto, productos]);
  if (!pareja) return null;
  const { rapido, espacio: amplio } = pareja;
  return (
    <View style={estilos.bloque}>
      <Texto variante="subtitulo" role="heading">Haz equipo: rapidez + espacio</Texto>
      <Integrante producto={rapido} papel="Rápido: sistema y juegos" actual={rapido.id === producto.id} />
      <Integrante producto={amplio} papel="Espacio: archivos y respaldos" actual={amplio.id === producto.id} />
      <AgregarPareja integrantes={[rapido, amplio]} />
      <Texto variante="detalle">Revisa que tu equipo admita M.2 y 2.5&quot;.</Texto>
    </View>
  );
}

function Integrante({ producto, papel, actual }: { producto: Producto; papel: string; actual: boolean }) {
  const capacidad = producto.capacidadGB ? ` · ${formatearCapacidad(producto.capacidadGB)}` : '';
  const contenido = (
    <>
      <FotoProducto uri={producto.imagen} tamano={52} />
      <View style={estilos.datos}>
        <Texto variante="fuerte" numberOfLines={1}>{producto.nombre}{capacidad}</Texto>
        <Texto variante="detalle" style={estilos.papel}>{actual ? `${papel} (este)` : papel}</Texto>
      </View>
      <Texto variante="fuerte">{formatearPrecio(producto.precio)}</Texto>
    </>
  );
  if (actual) return <View style={estilos.fila}>{contenido}</View>;
  return (
    <Link push href={{ pathname: '/producto/[id]', params: { id: producto.id } }} asChild>
      <Pressable style={estilos.fila} aria-label={`Ver ${producto.nombre}${capacidad}, ${formatearPrecio(producto.precio)}`}>
        {contenido}
      </Pressable>
    </Link>
  );
}

function AgregarPareja({ integrantes }: { integrantes: Producto[] }) {
  const { lineas, fijar } = useCarrito();
  // Lo que ya está en el carrito no se vuelve a sumar ni a cobrar en el total del botón.
  const faltantes = integrantes.filter((p) => cantidadDe(lineas, p.id) === 0);
  if (faltantes.length === 0) return <BotonVerCarrito titulo="Los dos están en tu carrito" variante="secundario" />;
  const total = formatearPrecio(faltantes.reduce((suma, p) => suma + p.precio, 0));
  return (
    <Boton
      titulo={faltantes.length === 2 ? `Agregar los dos · ${total}` : `Agregar el que falta · ${total}`}
      onPress={() => faltantes.forEach((p) => fijar(p, 1))}
    />
  );
}

const estilos = StyleSheet.create({
  bloque: { padding: espacio.l, gap: espacio.s, backgroundColor: color.superficie },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: color.borde,
    paddingTop: espacio.s,
  },
  datos: { flex: 1 },
  papel: { color: color.acento, fontWeight: '600' },
});
