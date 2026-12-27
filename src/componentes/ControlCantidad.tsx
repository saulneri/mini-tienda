import { Animated, StyleSheet } from 'react-native';
import { cantidadDe, type ProductoEnCarrito } from '@/dominio/carrito';
import { formatearEntero } from '@/dominio/formato';
import { useCarrito } from '@/estado/CarritoContexto';
import { color, radio } from '@/tema';
import { Boton } from './Boton';
import { BotonIcono } from './BotonIcono';
import { useImpulso } from './movimiento';
import { Texto } from './Texto';
import { useIgnorarDobleToque } from './useIgnorarDobleToque';

type Props = { producto: ProductoEnCarrito; titulo?: string; expandir?: boolean };

/**
 * Botón «Agregar» que se convierte en − cantidad +. Es el único que lee el carrito dentro de una
 * fila: al cambiar una cantidad no se vuelve a pintar el resto del listado.
 */
export function ControlCantidad({ producto, titulo = 'Agregar', expandir = false }: Props) {
  const { lineas, fijar } = useCarrito();
  const cantidad = cantidadDe(lineas, producto.id);
  // Vive aquí y no en el contador: así no se anima al volver a montar filas que ya tenían piezas.
  const { progreso, lanzar } = useImpulso();

  if (cantidad > 0) {
    return <Contador producto={producto} cantidad={cantidad} expandir={expandir} entrada={progreso} />;
  }
  return (
    <Boton
      titulo={titulo}
      etiqueta={`Agregar ${producto.nombre} al carrito`}
      icono="mas"
      onPress={() => {
        fijar(producto, 1);
        lanzar();
      }}
      style={expandir && estilos.expandir}
    />
  );
}

type PropsContador = { producto: ProductoEnCarrito; cantidad: number; expandir: boolean; entrada: Animated.Value };

function Contador({ producto, cantidad, expandir, entrada }: PropsContador) {
  const { fijar } = useCarrito();
  const protegido = useIgnorarDobleToque();
  const { nombre, existencias } = producto;
  const aparicion = {
    opacity: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
    transform: [{ scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
  };
  return (
    <Animated.View style={[estilos.control, expandir && estilos.expandir, aparicion]}>
      <BotonIcono
        icono={cantidad === 1 ? 'quitar' : 'menos'}
        etiqueta={cantidad === 1 ? `Quitar ${nombre} del carrito` : `Quitar una pieza de ${nombre}`}
        onPress={protegido(() => fijar(producto, cantidad - 1))}
        tinte={color.acento}
      />
      <Texto variante="fuerte" style={estilos.cantidad} aria-live="polite" aria-label={`${cantidad} en el carrito`}>
        {formatearEntero(cantidad)}
      </Texto>
      <BotonIcono
        icono="mas"
        etiqueta={cantidad >= existencias ? `No hay más existencias de ${nombre}` : `Agregar otra pieza de ${nombre}`}
        onPress={protegido(() => fijar(producto, cantidad + 1))}
        deshabilitado={cantidad >= existencias}
        tinte={color.acento}
      />
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  control: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: color.acentoSuave,
    borderRadius: radio.m,
  },
  cantidad: { minWidth: 28, textAlign: 'center', fontVariant: ['tabular-nums'] },
  expandir: { flex: 1 },
});
