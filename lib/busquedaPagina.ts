import "server-only";

import { tituloProducto } from "@/lib/formato";
import { indice } from "@/lib/indiceServidor";
import { buscar, type ResultadoBusqueda } from "@/lib/recomendaciones/busqueda";
import { contarPorCategoria, filtrarYOrdenar, type OrdenBusqueda, ordenarPorCoincidencia } from "@/lib/resultadosBusqueda";
import type { Producto } from "@/types/catalogo";

// Los resultados de la página /buscar, en el servidor: la usan la página y "Cargar más" del teléfono
// (app/api/listado/route.ts), así las dos muestran exactamente la misma lista.

export type ResultadosPagina = {
  resultado: ResultadoBusqueda;
  /** Todos los resultados ordenados por coincidencia (para contar por categoría). */
  total: number;
  porCategoria: { slug: string; cantidad: number }[];
  /** La categoría pedida si tiene resultados (si no, "Todo"). */
  categoria: string | undefined;
  /** Con el filtro de categoría y el orden aplicados. */
  lista: Producto[];
};

export async function resultadosDeBusqueda(consulta: string, categoriaPedida: string | undefined, orden: OrdenBusqueda): Promise<ResultadosPagina> {
  const { indice: indiceBusqueda } = await indice();
  // TODOS los resultados (para contar bien por categoría).
  const resultado = buscar(indiceBusqueda, consulta, Number.POSITIVE_INFINITY);
  const todos = ordenarPorCoincidencia(resultado.productos, consulta, tituloProducto);
  const porCategoria = contarPorCategoria(todos);
  const categoria = porCategoria.some((c) => c.slug === categoriaPedida) ? categoriaPedida : undefined;
  return { resultado, total: todos.length, porCategoria, categoria, lista: filtrarYOrdenar(todos, { categoria, orden }) };
}
