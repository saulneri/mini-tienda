import { StyleSheet, View } from 'react-native';
import { formatearEntero } from '@/dominio/formato';
import type { Producto } from '@/dominio/producto';
import { color, espacio } from '@/tema';
import { Icono } from './Icono';
import { Texto } from './Texto';

/** Más de la mitad del catálogo no tiene reseñas: en ese caso no se pinta un «0» engañoso. */
export function Calificacion({ promedio, total }: Producto['calificacion']) {
  if (total <= 0) return null;
  return (
    <View style={estilos.fila} aria-label={`${promedio} de 5, ${total} reseñas`}>
      <Icono nombre="estrella" tamano={14} color={color.aviso} relleno />
      <Texto variante="detalle">
        {promedio.toFixed(1)} ({formatearEntero(total)})
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.xs },
});
