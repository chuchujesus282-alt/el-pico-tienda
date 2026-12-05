// Lo que hace la página /buscar con los resultados de la búsqueda inteligente (lib/recomendaciones/busqueda.ts):
// ordenarlos por coincidencia con lo escrito, contarlos por categoría y filtrar/ordenar según la URL. Puro, con pruebas
// en lib/__tests__/resultadosBusqueda.test.ts.

import type { Producto } from "@/types/catalogo";

export type OrdenBusqueda = "relevancia" | "precio-asc" | "precio-desc";

export const OPCIONES_ORDEN_BUSQUEDA: { valor: OrdenBusqueda; etiqueta: string }[] = [
  { valor: "relevancia", etiqueta: "Más relevantes" },
  { valor: "precio-asc", etiqueta: "Menor precio" },
  { valor: "precio-desc", etiqueta: "Mayor precio" },
];

const normalizar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Para una consulta: de cada nombre, 0 si empieza con lo buscado, 1 si lo tiene como palabra completa, 2 si no. */
function medidorDe(consulta: string): (nombre: string) => 0 | 1 | 2 {
  const q = normalizar(consulta);
  if (!q) return () => 2;
  const empieza = new RegExp(`^${escapar(q)}(?![\\p{L}\\p{N}])`, "u");
  const palabra = new RegExp(`(?<![\\p{L}\\p{N}])${escapar(q)}(?![\\p{L}\\p{N}])`, "u");
  return (nombre) => {
    const n = normalizar(nombre);
    return empieza.test(n) ? 0 : palabra.test(n) ? 1 : 2;
  };
}

/** 0: el nombre empieza con lo buscado; 1: lo contiene como palabra completa; 2: el resto. */
export function nivelCoincidencia(nombre: string, consulta: string): 0 | 1 | 2 {
  return medidorDe(consulta)(nombre);
}

/**
 * Relevancia de la página: primero los que EMPIEZAN con lo buscado, luego los que lo tienen como palabra completa y al
 * final el resto. Dentro de cada grupo se respeta el orden de la búsqueda inteligente (sinónimos, errores, ventas).
 */
export function ordenarPorCoincidencia<T>(productos: T[], consulta: string, nombreDe: (p: T) => string): T[] {
  const nivel = medidorDe(consulta);
  return productos
    .map((p, i) => ({ p, i, nivel: nivel(nombreDe(p)) }))
    .sort((a, b) => a.nivel - b.nivel || a.i - b.i)
    .map((x) => x.p);
}

/** Cuántos resultados hay en cada categoría, de la que tiene más a la que tiene menos. */
export function contarPorCategoria(productos: Pick<Producto, "categoriaSlug">[]): { slug: string; cantidad: number }[] {
  const cuentas = new Map<string, number>();
  for (const p of productos) cuentas.set(p.categoriaSlug, (cuentas.get(p.categoriaSlug) ?? 0) + 1);
  return [...cuentas].map(([slug, cantidad]) => ({ slug, cantidad })).sort((a, b) => b.cantidad - a.cantidad);
}

/** Filtra por categoría (si viene) y ordena por precio si se pidió (la relevancia ya viene ordenada). */
export function filtrarYOrdenar<T extends Pick<Producto, "categoriaSlug" | "precio">>(
  productos: T[],
  { categoria, orden }: { categoria?: string; orden: OrdenBusqueda },
): T[] {
  const lista = categoria ? productos.filter((p) => p.categoriaSlug === categoria) : [...productos];
  if (orden === "precio-asc") lista.sort((a, b) => a.precio - b.precio);
  if (orden === "precio-desc") lista.sort((a, b) => b.precio - a.precio);
  return lista;
}

export function leerOrdenBusqueda(valor: unknown): OrdenBusqueda {
  return OPCIONES_ORDEN_BUSQUEDA.some((o) => o.valor === valor) ? (valor as OrdenBusqueda) : "relevancia";
}
