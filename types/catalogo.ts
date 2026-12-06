import type { NavegacionArbol } from "@/lib/arbolSaint";
import type { FacetasCategoria } from "@/lib/filtrosCategoria";

// Contrato de datos: ver docs/datos.md. Si cambia, avisa al compañero.

export type Producto = {
  id: string; // código del producto en el sistema
  nombre: string;
  titulo?: string; // ya listo para mostrar (productos de Saint, lib/nombresSaint.ts); si falta, tituloProducto() lo arma
  marca: string | null;
  precio: number; // en USD, sin formato
  precioBs?: number; // en bolívares con IVA, tal como lo da Saint (solo productos de Saint)
  tasa?: number; // tasa BCV con la que Saint calculó el precio en dólares (precio = precioBs / tasa)
  imagen: string | null; // URL absoluta o null
  categoriaSlug: string;
  subcategoria: string | null;
  // Descripción de Saint (Descrip2), como viene, con los espacios juntos: el color, el modelo o la referencia del
  // fabricante. Sin ella si viene vacía o repite el nombre o el código. Para mostrarla: descripcionProducto() de
  // lib/formato.ts; para el mensaje de WhatsApp: descripcionParaMensaje() de lib/nombresSaint.ts.
  descripcion?: string | null;
  ventas?: number; // unidades vendidas en los últimos 90 días; ordena los "más vendidos" (opcional)
  variantes?: number; // solo la tarjeta de un GRUPO (lib/agrupaciones.ts): cuántas medidas agrupa; precio = el más bajo
  grupo?: string; // solo cada MEDIDA de un grupo (lib/agrupaciones.ts): el id de su grupo (para no repetir medidas)
};

export type Categoria = {
  slug: string; // ej. "herramientas"
  nombre: string; // ej. "Herramientas"
  banner: string | null;
};

export type ResultadoCategoria = {
  productos: Producto[];
  total: number;
  pagina: number;
  porPagina: number;
  marcas: string[]; // para el filtro (vacío: el filtro no se muestra)
  subcategorias: string[]; // para el filtro
  cantidades?: Record<string, number>; // productos de cada subcategoría (Saint), al lado del filtro
  /** Árbol de subcategorías de Saint en el nivel pedido (`sub`): ruta, opciones del panel y el nivel actual. */
  navegacion?: NavegacionArbol;
  /** Cuentas del panel "Filtros": por nivel del árbol, por marca y por precio (lib/filtrosCategoria.ts). */
  facetas?: FacetasCategoria;
};

export type OrdenProductos = "relevancia" | "precio-asc" | "precio-desc" | "nombre";

export type OpcionesCategoria = {
  pagina?: number;
  porPagina?: number;
  marca?: string;
  /** Varias marcas a la vez (casillas del panel): el producto tiene que ser de una de ellas. */
  marcas?: string[];
  /** Rango de precio en $ (incluye los bordes). */
  precioMin?: number;
  precioMax?: number;
  subcategoria?: string;
  /** Nivel del árbol de Saint (código de instancia): esa instancia y todas las de abajo. Gana sobre `subcategoria`. */
  sub?: number;
  orden?: OrdenProductos;
  q?: string; // búsqueda dentro de la categoría (nombre, código o marca)
};

/** Producto que suele comprarse junto con otro (sale de las facturas del SQL). */
export type CompradoJunto = {
  id: string;
  puntaje: number; // 0 a 1: qué tan seguido van en la misma factura
};

export type Banner = {
  id: string;
  imagen: string; // ruta en public/banners/ o URL absoluta
  alt: string;
  href: string;
};
