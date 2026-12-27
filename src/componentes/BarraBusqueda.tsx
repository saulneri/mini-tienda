import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { color, espacio, radio } from '@/tema';
import { BotonIcono } from './BotonIcono';
import { Icono } from './Icono';

export function BarraBusqueda({ valor, onCambio }: { valor: string; onCambio: (texto: string) => void }) {
  return (
    <View style={estilos.barra}>
      <Icono nombre="buscar" tamano={20} color={color.tintaSuave} />
      <TextInput
        value={valor}
        onChangeText={onCambio}
        placeholder="Marca, modelo o capacidad"
        placeholderTextColor={color.tintaSuave}
        aria-label="Buscar productos"
        inputMode="search"
        enterKeyHint="search"
        autoCorrect={false}
        autoCapitalize="none"
        style={estilos.campo}
      />
      {valor !== '' && <BotonIcono icono="cerrar" etiqueta="Borrar búsqueda" onPress={() => onCambio('')} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    height: 46,
    marginHorizontal: espacio.l,
    paddingLeft: espacio.m,
    borderRadius: radio.m,
    backgroundColor: color.fondo,
    borderWidth: 1,
    borderColor: color.borde,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.s,
  },
  // 16 px como mínimo: con menos, Safari en iPhone hace zoom al enfocar el campo.
  campo: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    fontSize: 16,
    color: color.tinta,
    ...Platform.select({ web: { outlineStyle: 'none' } as object, default: {} }),
  },
});
