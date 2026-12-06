import type { OpcionesCategoria, OrdenProductos } from "@/types/catalogo";

// Los filtros, la búsqueda, el orden y la página viven en la URL (?q=&sub=&marca=&pmin=&pmax=&orden=&pagina=)
// para que se puedan compartir y el botón "atrás" funcione. `sub` es el CÓDIGO de la instancia de Saint (el nivel del
// árbol de subcategorías: los nombres pueden cambiar en Saint, los códigos no). `subcategoria` (nombre) es de los
// enlaces viejos: se sigue leyendo y se traduce a su primer nivel, pero ya no se escribe.

export type EstadoCategoria = {
  q?: string;
  /** Marcas marcadas en el panel (?marca=Truper&marca=Bosch). */
  marcas: string[];
  /** Rango de precio en $ (?pmin=5&pmax=50). */
  precioMin?: number;
  precioMax?: number;
  /** Enlaces viejos (?subcategoria=Nombre): solo se lee. */
  subcategoria?: string;
  /** Nivel del árbol de Saint (código de instancia). */
  sub?: number;
  orden: OrdenProductos;
  pagina: number;
};

export const OPCIONES_ORDEN: { valor: OrdenProductos; etiqueta: string }[] = [
  { valor: "relevancia", etiqueta: "Relevancia" },
  { valor: "precio-asc", etiqueta: "Precio: menor a mayor" },
  { valor: "precio-desc", etiqueta: "Precio: mayor a menor" },
  { valor: "nombre", etiqueta: "Nombre (A-Z)" },
];

type ParametrosUrl = Record<string, string | string[] | undefined>;

function primero(valor: string | string[] | undefined): string | undefined {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return texto?.trim() || undefined;
}

/** Convierte los searchParams en un estado válido; ignora valores desconocidos. */
export function leerEstado(parametros: ParametrosUrl): EstadoCategoria {
  const orden = primero(parametros.orden);
  const pagina = Number.parseInt(primero(parametros.pagina) ?? "", 10);
  const sub = Number.parseInt(primero(parametros.sub) ?? "", 10);
  const marcas = [parametros.marca].flat().map((m) => m?.trim()).filter((m): m is string => !!m);
  const precio = (valor: string | string[] | undefined) => {
    const n = Number.parseFloat(primero(valor) ?? "");
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  return {
    q: primero(parametros.q)?.slice(0, 80),
    marcas: [...new Set(marcas)].slice(0, 20),
    precioMin: precio(parametros.pmin),
    precioMax: precio(parametros.pmax),
    subcategoria: primero(parametros.subcategoria),
    sub: Number.isFinite(sub) && sub > 0 ? sub : undefined,
    orden: OPCIONES_ORDEN.some((o) => o.valor === orden) ? (orden as OrdenProductos) : "relevancia",
    pagina: Number.isFinite(pagina) && pagina > 0 ? pagina : 1,
  };
}

/** Enlace a la categoría con el estado actual más los cambios. Cambiar un filtro vuelve a la página 1. */
export function hrefCategoria(slug: string, estado: EstadoCategoria, cambios: Partial<EstadoCategoria> = {}): string {
  const final = { ...estado, pagina: 1, ...cambios };
  const busqueda = new URLSearchParams();
  if (final.q) busqueda.set("q", final.q);
  if (final.sub) busqueda.set("sub", String(final.sub));
  else if (final.subcategoria) busqueda.set("subcategoria", final.subcategoria);
  for (const marca of final.marcas) busqueda.append("marca", marca);
  if (final.precioMin !== undefined) busqueda.set("pmin", String(final.precioMin));
  if (final.precioMax !== undefined) busqueda.set("pmax", String(final.precioMax));
  if (final.orden !== "relevancia") busqueda.set("orden", final.orden);
  if (final.pagina > 1) busqueda.set("pagina", String(final.pagina));
  const texto = busqueda.toString();
  return `/categoria/${encodeURIComponent(slug)}${texto ? `?${texto}` : ""}`;
}

/**
 * Productos por página de la categoría: 60, que se reparte en filas completas con 2, 3, 4 y 5 columnas (la grilla
 * cambia de columnas con el ancho). Con 24, en 5 columnas la última fila quedaba con 4 (pedido de persona B: 2026-12-06).
 */
export const POR_PAGINA_CATEGORIA = 60;

/** Lo que se le pide al catálogo (getProductosPorCategoria) para este estado: la página y "Cargar más" piden lo mismo. */
export function opcionesDeEstado(estado: EstadoCategoria): OpcionesCategoria {
  return {
    pagina: estado.pagina,
    porPagina: POR_PAGINA_CATEGORIA,
    marcas: estado.marcas,
    precioMin: estado.precioMin,
    precioMax: estado.precioMax,
    subcategoria: estado.subcategoria,
    sub: estado.sub,
    orden: estado.orden,
    q: estado.q,
  };
}