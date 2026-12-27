import { useMemo } from 'react';
import { explorar, FILTROS_VACIOS, type Filtros } from '@/dominio/exploracion';
import type { Producto } from '@/dominio/producto';
import { corregirMarcas } from '@/dominio/sugerencia';
import { Boton } from './Boton';
import { Mensaje } from './Mensaje';

type Props = { productos: readonly Producto[]; filtros: Filtros; onFiltros: (filtros: Filtros) => void };

/** Ninguna búsqueda termina sin salida: ofrece corregir la marca o empezar de nuevo. */
export function SinResultados({ productos, filtros, onFiltros }: Props) {
  // Solo se sugiere lo que, con los filtros puestos, sí encuentra algo.
  const sugerencia = useMemo(() => {
    const texto = corregirMarcas(filtros.texto, productos);
    return texto && explorar(productos, { ...filtros, texto }, 'sugerido').length > 0 ? texto : null;
  }, [filtros, productos]);

  return (
    <Mensaje
      icono="buscar"
      titulo="Sin resultados"
      detalle={
        sugerencia
          ? `No encontramos «${filtros.texto.trim()}». ¿Quisiste decir «${sugerencia}»?`
          : 'Ningún producto coincide con tu búsqueda y filtros.'
      }
    >
      {sugerencia && (
        <Boton titulo={`Buscar «${sugerencia}»`} onPress={() => onFiltros({ ...filtros, texto: sugerencia })} />
      )}
      <Boton
        titulo="Quitar búsqueda y filtros"
        variante={sugerencia ? 'secundario' : 'primario'}
        onPress={() => onFiltros(FILTROS_VACIOS)}
      />
    </Mensaje>
  );
}
