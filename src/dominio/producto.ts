/** Modelo de producto de la app y su traducción desde la respuesta (no confiable) de la API. */

export type Atributo = { titulo: string; valor: string };

export type Producto = {
  id: string;
  titulo: string;
  /** Título sin el prefijo «SSD» ni la lista de especificaciones. */
  nombre: string;
  marca: string;
  sku: string;
  precio: number;
  precioLista: number;
  descuento: number;
  existencias: number;
  imagen: string | null;
  calificacion: { promedio: number; total: number };
  atributos: Atributo[];
  capacidadGB: number | null;
  lecturaMBs: number | null;
  interfaz: string | null;
  formato: string | null;
  /** Texto normalizado sobre el que se busca. Se calcula una vez, no en cada tecla. */
  indice: string;
};

const PREFIJOS = /^(ssd|disco duro para nas)\s+(externo\s+)?/i;
/** Algunos títulos repiten la marca: «WD WD Black», «Biwin Biwin NV3500». */
const MARCA_REPETIDA = /^(\S+)\s+\1(?=\s)/i;
/** Marcas que el catálogo abrevia y la gente busca completas. */
export const OTROS_NOMBRES: Record<string, string> = { WD: 'Western Digital' };
const MARCAS_DE_DOS_PALABRAS = ['Team Group', 'Raspberry Pi', 'Western Digital'];
/** La API mezcla «500GB» con «500 GB»; se muestra siempre con espacio. */
const PEGADAS = /(\d)(TB|GB|MB)/g;
const SIN_DATO = /^(no disponible|n\/?a|-)?$/i;

/**
 * Deja búsqueda y catálogo en los mismos términos que ve la persona: «PCIe», «1 TB», «14,900 MB/s».
 */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/pci express/g, 'pcie')
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/(\d)\s+(tb|gb|mb)/g, '$1$2')
    .replace(/(\d)000gb/g, '$1tb')
    .replace(/\s+/g, ' ')
    .trim();
}

export function leerCapacidadGB(valor: string | null): number | null {
  const partes = valor?.match(/^([\d.]+)\s*(TB|GB)$/i);
  if (!partes) return null;
  const cantidad = Number(partes[1]);
  if (!(cantidad > 0)) return null;
  return partes[2].toUpperCase() === 'TB' ? cantidad * 1000 : cantidad;
}

function leerVelocidad(valor: string | null): number | null {
  const partes = valor?.match(/^([\d.,]+)\s*MB\/s$/i);
  return partes ? Number(partes[1].replace(/,/g, '')) || null : null;
}

function leerMarca(tituloSinPrefijo: string): string {
  const compuesta = MARCAS_DE_DOS_PALABRAS.find((marca) =>
    tituloSinPrefijo.toLowerCase().startsWith(marca.toLowerCase()),
  );
  return compuesta ?? tituloSinPrefijo.split(/[\s,]/)[0];
}

const esObjeto = (dato: unknown): dato is Record<string, unknown> =>
  typeof dato === 'object' && dato !== null;
const numero = (dato: unknown): number =>
  typeof dato === 'number' && Number.isFinite(dato) ? dato : 0;
const texto = (dato: unknown): string => (typeof dato === 'string' ? dato.trim() : '');

function leerAtributos(dato: unknown): Atributo[] {
  if (!Array.isArray(dato)) return [];
  return dato
    .filter(esObjeto)
    .map((a) => ({ titulo: texto(a.title), valor: texto(a.value).replace(PEGADAS, '$1 $2') }))
    .filter((a) => a.titulo !== '' && !SIN_DATO.test(a.valor));
}

/** Devuelve null si falta lo indispensable para vender: identificador, título o precio. */
export function leerProducto(dato: unknown): Producto | null {
  if (!esObjeto(dato)) return null;
  const id = texto(dato.id);
  const titulo = texto(dato.title);
  const precio = numero(dato.price);
  if (!id || !titulo || precio <= 0) return null;

  const atributos = leerAtributos(dato.attributes);
  const atributo = (nombre: string) => atributos.find((a) => a.titulo === nombre)?.valor ?? null;
  const sinPrefijo = titulo.replace(PREFIJOS, '').replace(MARCA_REPETIDA, '$1');
  const marca = leerMarca(sinPrefijo);
  const sku = texto(dato.sku);
  const calificacion = esObjeto(dato.rating) ? dato.rating : {};

  return {
    id,
    titulo,
    nombre: sinPrefijo.split(',')[0].trim(),
    marca,
    sku,
    precio,
    precioLista: Math.max(numero(dato.listPrice), precio),
    descuento: Math.max(0, numero(dato.discountPercent)),
    existencias: Math.max(0, Math.floor(numero(dato.stock))),
    imagen: texto(dato.picture) || null,
    calificacion: { promedio: numero(calificacion.global), total: numero(calificacion.total) },
    atributos,
    capacidadGB: leerCapacidadGB(atributo('Capacidad')),
    lecturaMBs: leerVelocidad(atributo('Velocidad de lectura')),
    interfaz: atributo('Interface'),
    formato: atributo('Factor de Forma'),
    indice: normalizarTexto([titulo, marca, OTROS_NOMBRES[marca] ?? '', sku, ...atributos.map((a) => a.valor)].join(' ')),
  };
}

export const estaAgotado = (producto: Pick<Producto, 'existencias'>) => producto.existencias <= 0;

/** Costo por terabyte: permite comparar unidades de distinta capacidad. */
export function precioPorTB(producto: Pick<Producto, 'precio' | 'capacidadGB'>): number | null {
  return producto.capacidadGB ? producto.precio / (producto.capacidadGB / 1000) : null;
}
