const pesos = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const enteros = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

export const formatearPrecio = (monto: number) => pesos.format(monto);
export const formatearEntero = (cantidad: number) => enteros.format(cantidad);
export const formatearCapacidad = (gb: number) => (gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`);
export const pluralizar = (cantidad: number, uno: string, varios: string) =>
  `${formatearEntero(cantidad)} ${cantidad === 1 ? uno : varios}`;
