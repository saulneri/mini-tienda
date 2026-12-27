import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvisoBarra } from '@/componentes/AvisoBarra';
import { BarraBusqueda } from '@/componentes/BarraBusqueda';
import { Boton } from '@/componentes/Boton';
import { Chip } from '@/componentes/Chip';
import { BotonCarrito, Encabezado } from '@/componentes/Encabezado';
import { ErrorDeCatalogo } from '@/componentes/ErrorDeCatalogo';
import { EsqueletoLista } from '@/componentes/EsqueletoLista';
import { ALTO_FILA, FilaProducto } from '@/componentes/FilaProducto';
import { HojaFiltros } from '@/componentes/HojaFiltros';
import { Mensaje } from '@/componentes/Mensaje';
import { SinResultados } from '@/componentes/SinResultados';
import { Texto } from '@/componentes/Texto';
import { TituloPagina } from '@/componentes/TituloPagina';
import { alternarOpcion, contarFiltros, explorar, FACETAS, FILTROS_VACIOS, ORDENES, RANGOS_CAPACIDAD, type Orden } from '@/dominio/exploracion';
import { pluralizar } from '@/dominio/formato';
import type { Producto } from '@/dominio/producto';
import { useCatalogo } from '@/estado/CatalogoContexto';
import { color, espacio } from '@/tema';

const clave = (producto: Producto) => producto.id;
const medirFila = (_: unknown, index: number) => ({ length: ALTO_FILA, offset: ALTO_FILA * index, index });

/** Pantalla principal. Los filtros viven aquí porque solo ella los usa y sigue montada al navegar. */
export default function PantallaCatalogo() {
  const { fase, productos, total, faltantes, cargandoResto, distinciones, reintentar } = useCatalogo();
  const { bottom } = useSafeAreaInsets();
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [orden, setOrden] = useState<Orden>('sugerido');
  const [hojaAbierta, setHojaAbierta] = useState(false);
  const lista = useRef<FlatList<Producto>>(null);

  // El campo de texto responde de inmediato; el listado se actualiza con menor prioridad.
  const filtrosDiferidos = useDeferredValue(filtros);
  const visibles = useMemo(() => explorar(productos, filtrosDiferidos, orden), [productos, filtrosDiferidos, orden]);
  const activos = contarFiltros(filtros);
  const tituloOrden = ORDENES.find(({ id }) => id === orden)?.titulo;

  // Estable entre renderizados: si cambiara, la lista volvería a pintar sus filas.
  const pintarFila = useCallback(
    ({ item }: { item: Producto }) => <FilaProducto producto={item} distincion={distinciones.get(item.id)} />,
    [distinciones],
  );

  // Con otros resultados, conservar la posición dejaría a la persona a mitad de una lista distinta.
  useEffect(() => {
    lista.current?.scrollToOffset({ offset: 0, animated: false });
  }, [filtrosDiferidos, orden]);

  const cuerpo = () => {
    if (fase === 'cargando') return <EsqueletoLista />;
    if (fase === 'error') return <ErrorDeCatalogo />;
    if (total === 0) {
      return (
        <Mensaje icono="foto" titulo="Todavía no hay productos" detalle="El catálogo está vacío por ahora. Vuelve a consultarlo en un momento.">
          <Boton titulo="Actualizar" onPress={reintentar} />
        </Mensaje>
      );
    }
    if (visibles.length === 0) {
      // Aún puede aparecer en las páginas que faltan: no se dice «sin resultados» antes de tiempo.
      if (cargandoResto) return <EsqueletoLista />;
      return <SinResultados productos={productos} filtros={filtros} onFiltros={setFiltros} />;
    }
    return (
      <FlatList
        ref={lista}
        data={visibles}
        keyExtractor={clave}
        renderItem={pintarFila}
        getItemLayout={medirFila}
        // Ocho filas llenan un teléfono alto; `windowSize` monta tres pantallas más por lado para que no
        // haya huecos al deslizar rápido.
        initialNumToRender={8}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: bottom + espacio.xl }}
      />
    );
  };

  return (
    <View style={estilos.pantalla}>
      <TituloPagina>SSD y almacenamiento</TituloPagina>
      <Encabezado titulo="Mini Tienda" acciones={<BotonCarrito />}>
        <BarraBusqueda valor={filtros.texto} onCambio={(texto) => setFiltros({ ...filtros, texto })} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={estilos.chips}
        >
          <Chip
            rol="button"
            icono="filtros"
            titulo={activos > 0 ? `Filtros · ${activos}` : 'Filtros'}
            activo={activos > 0}
            onPress={() => setHojaAbierta(true)}
          />
          <Chip
            titulo="En stock"
            activo={filtros.soloDisponibles}
            onPress={() => setFiltros({ ...filtros, soloDisponibles: !filtros.soloDisponibles })}
          />
          {FACETAS.filter(({ id }) => id !== 'capacidad').flatMap(({ id }) =>
            filtros.seleccion[id].map((valor) => (
              <Chip
                key={`${id}-${valor}`}
                rol="button"
                quitable
                activo
                titulo={valor}
                onPress={() => setFiltros(alternarOpcion(filtros, id, valor))}
              />
            )),
          )}
          {RANGOS_CAPACIDAD.map(({ titulo }) => (
            <Chip
              key={titulo}
              titulo={titulo}
              activo={filtros.seleccion.capacidad.includes(titulo)}
              onPress={() => setFiltros(alternarOpcion(filtros, 'capacidad', titulo))}
            />
          ))}
        </ScrollView>
        {(fase === 'cargando' || total > 0) && (
          <View style={estilos.resumen}>
            <Texto variante="detalle" aria-live="polite" numberOfLines={1} style={estilos.conteo}>
              {fase === 'cargando' ? 'Cargando productos…' : pluralizar(visibles.length, 'producto', 'productos')}
              {cargandoResto && ' · cargando más…'}
            </Texto>
            <Pressable role="button" onPress={() => setHojaAbierta(true)} style={estilos.botonOrden}>
              <Texto variante="detalle" style={estilos.orden}>Orden: {tituloOrden}</Texto>
            </Pressable>
          </View>
        )}
      </Encabezado>
      {!cargandoResto && faltantes.length > 0 && (
        <AvisoBarra
          texto={`Solo cargamos ${productos.length} de ${total} productos.`}
          accion="Reintentar"
          onAccion={reintentar}
        />
      )}
      {cuerpo()}
      <HojaFiltros
        visible={hojaAbierta}
        productos={productos}
        filtros={filtros}
        orden={orden}
        resultados={visibles.length}
        onFiltros={setFiltros}
        onOrden={setOrden}
        onCerrar={() => setHojaAbierta(false)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  chips: { gap: espacio.s, paddingHorizontal: espacio.l, paddingVertical: espacio.s + 2 },
  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: espacio.l,
  },
  botonOrden: { height: 44, marginTop: -espacio.s, justifyContent: 'center' },
  conteo: { flexShrink: 1, marginTop: -espacio.s },
  orden: { color: color.acento, fontWeight: '600' },
});
