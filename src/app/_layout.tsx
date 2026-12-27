import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Boton } from '@/componentes/Boton';
import { Mensaje } from '@/componentes/Mensaje';
import { CarritoProveedor } from '@/estado/CarritoContexto';
import { CatalogoProveedor } from '@/estado/CatalogoContexto';
import { color } from '@/tema';

/** Último recurso: ningún fallo inesperado debe dejar la pantalla en blanco. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Mensaje icono="cerrar" titulo="Algo salió mal" detalle="Tu carrito sigue guardado en este dispositivo.">
      <Boton titulo="Volver a intentar" onPress={() => void retry()} />
    </Mensaje>
  );
}

export default function Raiz() {
  return (
    <CatalogoProveedor>
      <CarritoProveedor>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.fondo } }} />
      </CarritoProveedor>
    </CatalogoProveedor>
  );
}
