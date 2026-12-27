import { useCatalogo } from '@/estado/CatalogoContexto';
import { Boton } from './Boton';
import { Mensaje } from './Mensaje';

export function ErrorDeCatalogo() {
  const { error, reintentar } = useCatalogo();
  const sinConexion = error === 'conexion';
  return (
    <Mensaje
      icono="cerrar"
      titulo={sinConexion ? 'No pudimos conectarnos' : 'El catálogo no está respondiendo'}
      detalle={
        sinConexion
          ? 'Revisa tu conexión a internet e inténtalo de nuevo.'
          : 'El problema es nuestro, no de tu conexión. Inténtalo de nuevo en un momento.'
      }
    >
      <Boton titulo="Reintentar" onPress={reintentar} />
    </Mensaje>
  );
}
