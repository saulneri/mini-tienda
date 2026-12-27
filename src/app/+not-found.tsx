import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Boton } from '@/componentes/Boton';
import { BotonCarrito, Encabezado } from '@/componentes/Encabezado';
import { Mensaje } from '@/componentes/Mensaje';

export default function PantallaNoEncontrada() {
  const router = useRouter();
  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Mini Tienda" conRegreso acciones={<BotonCarrito />} />
      <Mensaje icono="buscar" titulo="Esta página no existe" detalle="Revisa el link o vuelve al catálogo.">
        <Boton titulo="Ver catálogo" onPress={() => router.replace('/')} />
      </Mensaje>
    </View>
  );
}

const estilos = StyleSheet.create({ pantalla: { flex: 1 } });
