import type { NextRequest } from "next/server";
import { getCategorias, getListadoCategoria, getResumenCategoria } from "@/lib/catalogo";
import { nombreCorto } from "@/lib/filtrosCategoria";

// Menú desplegable de la barra de categorías (components/layout/EnlacesCategorias.tsx).
// GET /api/menu-categoria?slug=herramientas → { total, subcategorias: [{ codigo, nombre, cantidad }], marcas: [...] }
// Se pide al pasar el mouse por la categoría (no en cada página: así la barra no hace más lenta ninguna página).
// Subcategorías: el primer nivel del árbol de Saint con su cantidad real (las mismas de la barra "Filtros"), de la más
// grande a la más chica. Marcas: las que más productos tienen en la categoría.

const MAX_SUBCATEGORIAS = 10;
const MAX_MARCAS = 6;

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const categoria = (await getCategorias()).find((c) => c.slug === slug);
  if (!categoria) return Response.json({ error: "Categoría desconocida" }, { status: 404 });
  try {
    const [resumen, listado] = await Promise.all([getResumenCategoria(slug), getListadoCategoria(slug)]);
    const porMarca = new Map<string, number>();
    for (const producto of listado) {
      if (producto.marca) porMarca.set(producto.marca, (porMarca.get(producto.marca) ?? 0) + 1);
    }
    const marcas = [...porMarca]
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_MARCAS)
      .map(([marca]) => marca);
    const subcategorias = [...resumen.subcategorias]
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, MAX_SUBCATEGORIAS)
      .map((s) => ({ codigo: s.codigo, nombre: nombreCorto(s.nombre, [categoria.nombre]), cantidad: s.cantidad }));
    return Response.json(
      { total: resumen.total, subcategorias, marcas },
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } },
    );
  } catch {
    return Response.json({ error: "Catálogo no disponible" }, { status: 503 });
  }
}
