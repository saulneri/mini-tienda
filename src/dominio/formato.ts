const moneda = (decimales: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
const pesos = moneda(0);
const pesosConCentavos = moneda(2);
const enteros = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

/** Sin centavos si son cero; si los hay, siempre dos dígitos: $899.90 y no $899.9. */
export function formatearPrecio(monto: number): string {
  const redondeado = Math.round(monto * 100) / 100;
  return (Number.isInteger(redondeado) ? pesos : pesosConCentavos).format(redondeado);
}
export const formatearEntero = (cantidad: number) => enteros.format(cantidad);
export const formatearCapacidad = (gb: number) => (gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`);
export const pluralizar = (cantidad: number, uno: string, varios: string) =>
  `${formatearEntero(cantidad)} ${cantidad === 1 ? uno : varios}`;
