// Cuentas del panel "Filtros" de la página de categoría (puras, con pruebas en lib/__tests__/filtrosCategoria.test.ts).
// lib/catalogo.ts las usa con la lista de Saint; el panel (components/categoria/FiltrosCategoria.tsx) solo las muestra.
// Cada sección cuenta con TODOS los demás filtros puestos menos el suyo (lo de siempre en las tiendas): así, con
// "Truper" marcado, la lista de marcas sigue mostrando cuántos hay de las otras.

import type { Producto } from "@/types/catalogo";

export type RangoPrecio = { min?: number; max?: number };

export type Histograma = {
  /** Bordes de las barras, de menor a mayor (uno más que las barras), en escala logarítmica. */
  limites: number[];
  /** Cuántos productos hay en cada barra. */
  cantidades: number[];
};

export type FacetasCategoria = {
  /** Productos de cada nivel del árbol (con lo de abajo), con la marca, el precio y la búsqueda puestos. */
  porNivel: Record<number, number>;
  /** Lo mismo para "Todas" (la categoría entera). */
  totalCategoria: number;
  /** Marcas con su cantidad (subcategoría, precio y búsqueda puestos), de la que tiene más a la que tiene menos. */
  marcas: { nombre: string; cantidad: number }[];
  /** Productos por rango de precio (subcategoría, marca y búsqueda puestos). null: no hay precios. */
  precios: Histograma | null;
};

export const BARRAS_PRECIO = 12;

export function enRango(precio: number, rango: RangoPrecio): boolean {
  return (rango.min === undefined || precio >= rango.min) && (rango.max === undefined || precio <= rango.max);
}

const PISO = 0.01;

/** Posición (0 a 1) de un precio en la escala logarítmica de [lo, hi]: la de la gráfica y de la barra de rango. */
export function aPosicion(precio: number, lo: number, hi: number): number {
  if (hi <= lo) return 0;
  const p = (Math.log(Math.max(precio, PISO)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
  return Math.min(1, Math.max(0, p));
}

/** Lo contrario de aPosicion. */
export function dePosicion(posicion: number, lo: number, hi: number): number {
  if (hi <= lo) return lo;
  return Math.exp(Math.log(lo) + Math.min(1, Math.max(0, posicion)) * (Math.log(hi) - Math.log(lo)));
}

/** Precio "redondo" para mostrar y poner en la URL: 0,37 · 4,5 · 18 · 245. */
export function precioRedondo(precio: number): number {
  if (precio < 1) return Math.round(precio * 100) / 100;
  if (precio < 10) return Math.round(precio * 2) / 2;
  if (precio < 200) return Math.round(precio);
  return Math.round(precio / 5) * 5;
}

/** Barras de la gráfica de precios: escala logarítmica (en ferretería hay de $0,10 a $2.000). */
export function histogramaPrecios(precios: number[], barras = BARRAS_PRECIO): Histograma | null {
  const validos = precios.filter((p) => Number.isFinite(p) && p > 0);
  if (validos.length === 0) return null;
  const lo = Math.max(PISO, Math.min(...validos));
  const hi = Math.max(...validos);
  if (hi <= lo) return { limites: [lo, hi], cantidades: [validos.length] };
  const limites = Array.from({ length: barras + 1 }, (_, i) => dePosicion(i / barras, lo, hi));
  limites[0] = lo;
  limites[barras] = hi;
  const cantidades = new Array<number>(barras).fill(0);
  for (const p of validos) cantidades[Math.min(barras - 1, Math.floor(aPosicion(p, lo, hi) * barras))]++;
  return { limites, cantidades };
}

type Entrada = {
  productos: Producto[];
  /** Para cada producto (mismo orden): su nivel del árbol y todos los de arriba. */
  ancestros: Set<number>[];
  enNivel: (i: number) => boolean;
  conMarca: (i: number) => boolean;
  conPrecio: (i: number) => boolean;
  conTexto: (i: number) => boolean;
};

/** Las cuentas de las tres secciones, en una sola pasada por la lista. */
export function calcularFacetas({ productos, ancestros, enNivel, conMarca, conPrecio, conTexto }: Entrada): FacetasCategoria {
  const porNivel: Record<number, number> = {};
  const marcas = new Map<string, number>();
  const precios: number[] = [];
  let totalCategoria = 0;

  productos.forEach((p, i) => {
    if (!conTexto(i)) return;
    const nivel = enNivel(i);
    const marca = conMarca(i);
    const precio = conPrecio(i);
    if (marca && precio) {
      totalCategoria++;
      for (const codigo of ancestros[i] ?? []) porNivel[codigo] = (porNivel[codigo] ?? 0) + 1;
    }
    if (nivel && precio && p.marca) marcas.set(p.marca, (marcas.get(p.marca) ?? 0) + 1);
    if (nivel && marca) precios.push(p.precio);
  });

  return {
    porNivel,
    totalCategoria,
    marcas: [...marcas]
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre, "es")),
    precios: histogramaPrecios(precios),
  };
}

const sinAcentos = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
/** "herramientas" y "herramienta" cuentan igual. */
const raiz = (palabra: string) => sinAcentos(palabra).replace(/(es|s)$/, "");

/**
 * Nombre corto de una subcategoría, sin repetir el de la categoría o el del nivel de arriba al comienzo:
 * "Herramientas manuales" → "Manuales", "Herramientas de medición" → "De medición". Si no queda nada, el nombre entero.
 */
export function nombreCorto(nombre: string, quitar: string[]): string {
  const palabras = nombre.trim().split(/\s+/);
  for (const prefijo of quitar) {
    const partes = prefijo.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0 || partes.length >= palabras.length) continue;
    if (partes.every((parte, i) => raiz(parte) === raiz(palabras[i]))) {
      const resto = palabras.slice(partes.length).join(" ");
      return resto.charAt(0).toUpperCase() + resto.slice(1);
    }
  }
  return nombre;
}
