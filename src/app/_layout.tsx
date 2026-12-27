import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CarritoProveedor } from '@/estado/CarritoContexto';
import { CatalogoProveedor } from '@/estado/CatalogoContexto';
import { color } from '@/tema';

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
