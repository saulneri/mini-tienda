import { StyleSheet, View } from 'react-native';
import { Boton } from '@/componentes/Boton';
import { BotonCarrito, Encabezado } from '@/componentes/Encabezado';
import { Mensaje } from '@/componentes/Mensaje';
import { useIrA } from '@/navegacion';

export default function PantallaNoEncontrada() {
  const irA = useIrA();
  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Mini Tienda" conRegreso acciones={<BotonCarrito />} />
      <Mensaje icono="buscar" titulo="Esta página no existe" detalle="Revisa el link o vuelve al catálogo.">
        <Boton titulo="Ver catálogo" onPress={irA.catalogo} />
      </Mensaje>
    </View>
  );
}

const estilos = StyleSheet.create({ pantalla: { flex: 1 } });
