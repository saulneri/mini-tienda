import { StyleSheet } from 'react-native';
import { resumenTecnico } from '@/dominio/resumen';
import { color } from '@/tema';
import { Texto } from './Texto';

/** La capacidad va destacada: es lo primero que se compara y lo que explica el precio. */
export function ResumenTecnico({ producto }: { producto: Parameters<typeof resumenTecnico>[0] }) {
  const [principal, ...resto] = resumenTecnico(producto);
  if (!principal) return null;
  return (
    <Texto variante="detalle" numberOfLines={1}>
      <Texto variante="detalle" style={estilos.principal}>{principal}</Texto>
      {resto.map((dato) => ` · ${dato}`).join('')}
    </Texto>
  );
}

const estilos = StyleSheet.create({ principal: { color: color.tinta, fontWeight: '700' } });
