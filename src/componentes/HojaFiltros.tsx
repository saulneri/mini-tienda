import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alternarOpcion, contarFiltros, FACETAS, FILTROS_VACIOS, opcionesDeFaceta, ORDENES, type Filtros, type Orden } from '@/dominio/exploracion';
import { pluralizar } from '@/dominio/formato';
import type { Producto } from '@/dominio/producto';
import { ANCHO_MAXIMO, color, espacio, radio } from '@/tema';
import { Boton } from './Boton';
import { BotonIcono } from './BotonIcono';
import { Chip } from './Chip';
import { useMovimientoReducido } from './movimiento';
import { Texto } from './Texto';

type Props = {
  visible: boolean;
  productos: readonly Producto[];
  filtros: Filtros;
  orden: Orden;
  resultados: number;
  onFiltros: (filtros: Filtros) => void;
  onOrden: (orden: Orden) => void;
  onCerrar: () => void;
};

/** Los cambios se aplican al momento y el botón dice cuántos productos quedan. */
export function HojaFiltros({ visible, onCerrar, ...contenido }: Props) {
  const movimientoReducido = useMovimientoReducido();
  return (
    <Modal visible={visible} transparent animationType={movimientoReducido ? 'none' : 'slide'} onRequestClose={onCerrar}>
      <View style={estilos.fondo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} aria-hidden tabIndex={-1} />
        <Contenido {...contenido} onCerrar={onCerrar} />
      </View>
    </Modal>
  );
}

function Contenido({ productos, filtros, orden, resultados, onFiltros, onOrden, onCerrar }: Omit<Props, 'visible'>) {
  const { bottom } = useSafeAreaInsets();
  const limpiar = () => onFiltros({ ...FILTROS_VACIOS, texto: filtros.texto });
  return (
    <View style={estilos.hoja}>
      <View style={estilos.cabecera}>
        <Texto variante="subtitulo" role="heading">Ordenar y filtrar</Texto>
        <BotonIcono icono="cerrar" etiqueta="Cerrar filtros" onPress={onCerrar} />
      </View>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <Grupo titulo="Ordenar por" rol="radiogroup">
          {ORDENES.map(({ id, titulo }) => (
            <Chip key={id} rol="radio" titulo={titulo} activo={id === orden} onPress={() => onOrden(id)} />
          ))}
        </Grupo>
        <Grupo titulo="Disponibilidad">
          <Chip
            titulo="En stock"
            activo={filtros.soloDisponibles}
            onPress={() => onFiltros({ ...filtros, soloDisponibles: !filtros.soloDisponibles })}
          />
        </Grupo>
        {FACETAS.map(({ id, titulo }) => (
          <Grupo key={id} titulo={titulo}>
            {opcionesDeFaceta(productos, filtros, id).map(({ valor, cantidad }) => (
              <Chip
                key={valor}
                titulo={valor}
                cuenta={cantidad}
                activo={filtros.seleccion[id].includes(valor)}
                onPress={() => onFiltros(alternarOpcion(filtros, id, valor))}
              />
            ))}
          </Grupo>
        ))}
      </ScrollView>
      <View style={[estilos.pie, { paddingBottom: espacio.m + bottom }]}>
        {contarFiltros(filtros) > 0 && <Boton titulo="Limpiar" variante="secundario" onPress={limpiar} />}
        <Boton
          titulo={resultados > 0 ? `Ver ${pluralizar(resultados, 'producto', 'productos')}` : 'Sin resultados'}
          onPress={onCerrar}
          style={estilos.ver}
        />
      </View>
    </View>
  );
}

function Grupo({ titulo, rol = 'group', children }: { titulo: string; rol?: 'group' | 'radiogroup'; children: React.ReactNode }) {
  return (
    <View role={rol} aria-label={titulo} style={estilos.grupo}>
      <Texto variante="fuerte">{titulo}</Texto>
      <View style={estilos.opciones}>{children}</View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: color.velo },
  hoja: {
    width: '100%',
    maxWidth: ANCHO_MAXIMO,
    maxHeight: '88%',
    backgroundColor: color.superficie,
    borderTopLeftRadius: radio.l,
    borderTopRightRadius: radio.l,
    overflow: 'hidden',
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: espacio.l,
    paddingRight: espacio.xs,
    paddingVertical: espacio.xs,
  },
  contenido: { paddingHorizontal: espacio.l, paddingBottom: espacio.xl, gap: espacio.xl },
  grupo: { gap: espacio.s },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  pie: {
    flexDirection: 'row',
    gap: espacio.s,
    paddingTop: espacio.m,
    paddingHorizontal: espacio.l,
    borderTopWidth: 1,
    borderTopColor: color.borde,
  },
  ver: { flex: 1 },
});
