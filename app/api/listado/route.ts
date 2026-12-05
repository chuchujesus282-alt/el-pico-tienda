import type { NextRequest } from "next/server";
import { leerEstado, opcionesDeEstado } from "@/components/categoria/rutas";
import { resultadosDeBusqueda } from "@/lib/busquedaPagina";
import { getProductosPorCategoria } from "@/lib/catalogo";
import { leerOrdenBusqueda } from "@/lib/resultadosBusqueda";
import type { Producto } from "@/types/catalogo";

// "Cargar más" del teléfono (components/producto/CargarMas.tsx): los siguientes 24 productos de la MISMA lista que se
// está viendo.
// - GET /api/listado?tipo=categoria&slug=herramientas&desde=48 (+ los mismos parámetros de la página: sub, marca, pmin,
//   pmax, orden, q). `desde` va de 24 en 24 (es el comienzo de una página de la categoría).
// - GET /api/listado?tipo=buscar&q=martillo&cat=herramientas&orden=precio-asc&desde=24
// Responde { productos, total }. Si el catálogo falla, 503 y el botón avisa.

const TANDA = 24;

export async function GET(request: NextRequest) {
  const parametros = request.nextUrl.searchParams;
  const desde = Math.max(0, Number.parseInt(parametros.get("desde") ?? "", 10) || 0);
  try {
    let productos: Producto[];
    let total: number;
    if (parametros.get("tipo") === "buscar") {
      const consulta = (parametros.get("q") ?? "").trim().slice(0, 100);
      const datos = await resultadosDeBusqueda(consulta, parametros.get("cat") ?? undefined, leerOrdenBusqueda(parametros.get("orden")));
      productos = datos.lista.slice(desde, desde + TANDA);
      total = datos.lista.length;
    } else {
      const slug = parametros.get("slug") ?? "";
      // Todos los parámetros como en la página (marca puede repetirse).
      const crudos: Record<string, string | string[]> = {};
      for (const clave of new Set(parametros.keys())) {
        const valores = parametros.getAll(clave);
        crudos[clave] = valores.length > 1 ? valores : valores[0];
      }
      const estado = leerEstado(crudos);
      const resultado = await getProductosPorCategoria(slug, {
        ...opcionesDeEstado(estado),
        pagina: Math.floor(desde / TANDA) + 1,
        porPagina: TANDA,
      });
      productos = resultado.productos;
      total = resultado.total;
    }
    return Response.json({ productos, total }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ productos: [], total: 0 }, { status: 503 });
  }
}
