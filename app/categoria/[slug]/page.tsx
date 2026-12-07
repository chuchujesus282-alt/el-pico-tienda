import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RegistrarEvento from "@/components/eventos/RegistrarEvento";
import FiltrosActivos from "@/components/categoria/FiltrosActivos";
import FiltrosCategoria from "@/components/categoria/FiltrosCategoria";
import Paginacion from "@/components/categoria/Paginacion";
import PanelFiltrosMovil from "@/components/categoria/PanelFiltrosMovil";
import SelectorOrden from "@/components/categoria/SelectorOrden";
import SinCatalogo from "@/components/categoria/SinCatalogo";
import SinResultados from "@/components/categoria/SinResultados";
import { hrefCategoria, leerEstado, OPCIONES_ORDEN, opcionesDeEstado } from "@/components/categoria/rutas";
import CargarMas from "@/components/producto/CargarMas";
import GrillaProductos from "@/components/producto/GrillaProductos";
import Contenedor from "@/components/ui/Contenedor";
import BarraSuperiorMovil from "@/components/layout/BarraSuperiorMovil";
import IrAlListado from "@/components/categoria/IrAlListado";
import AficheCategoria from "@/components/categoria/afiche/AficheCategoria";
import type { ProductoCirculo } from "@/components/categoria/afiche/CarruselCirculo";
import { aficheDe, elegirParaCarrusel } from "@/lib/afiches-categoria";
import { getCategorias, getListadoCategoria, getProductosPorCategoria, getResumenCategoria } from "@/lib/catalogo";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";
import { tituloProducto } from "@/lib/formato";
import { ErrorSaint } from "@/lib/saint";
import type { ResultadoCategoria } from "@/types/catalogo";

/** Teléfono: tarjetas que se ven de entrada (el resto de la página y las siguientes llegan con "Cargar más"). */
const POR_TANDA_MOVIL = 24;

// Página de categoría — responsable: persona B. Ver la sección "Página de categoría" en docs/guia-de-estilo.md.
// Si el catálogo falla, el error llega a error.tsx; mientras carga se muestra loading.tsx.
// Datos (persona A): las categorías de lib/categoriasSaint.ts (hoy Herramientas) traen los productos reales de Saint
// vía lib/catalogo.ts; filtro, búsqueda (?q=), orden y página se resuelven en el servidor y solo llegan 24 productos.

/**
 * Afiche de la categoría (components/categoria/afiche/; datos en lib/afiches-categoria.ts). Reemplazó a los banners
 * de plano técnico (BannerPlano y components/categoria/banner/ siguen en el proyecto, sin usarse aquí). El carrusel del
 * círculo sale de la propia categoría (elegirParaCarrusel: con foto, sin los excluidos, los fijos primero y el resto al
 * azar en cada visita). Si Saint no responde, sale sin cantidad ni carrusel (con su ilustración).
 */
async function datosAfiche(slug: string) {
  try {
    const [resumen, listado] = await Promise.all([getResumenCategoria(slug), getListadoCategoria(slug)]);
    // Hasta 20 con foto, distintos en cada visita (la página se arma en cada visita: lee searchParams). Al navegador
    // solo viaja lo que muestra el círculo.
    const productos: ProductoCirculo[] = elegirParaCarrusel(listado, aficheDe(slug)).map((p) => ({
      id: p.id,
      titulo: tituloProducto(p),
      imagen: p.imagen!,
      precio: p.precio,
      desde: !!p.variantes,
    }));
    return { resumen, productos };
  } catch (error) {
    if (!(error instanceof ErrorSaint)) throw error;
    return { resumen: null, productos: [] };
  }
}

function Afiche({ slug, nombre, total, productos }: { slug: string; nombre: string; total: number | null; productos: ProductoCirculo[] }) {
  return (
    <>
      {/* Teléfono: barra azul con el nombre y la cantidad; la flecha vuelve a Categorías. */}
      <BarraSuperiorMovil texto={total ? `${nombre} · ${total.toLocaleString("es-VE")}` : nombre} href="/categorias" />
    <Contenedor className="pt-4 md:pt-6">
      <AficheCategoria
        slug={slug}
        nombre={nombre}
        total={total}
        hrefMasVendido={`${hrefCategoria(slug, leerEstado({}))}#listado`}
        productos={productos}
      />
    </Contenedor>
    </>
  );
}

/** "Mostrando 184 resultados" (encima de la grilla). */
function TextoResultados({ total }: { total: number }) {
  return (
    <p className="mr-1.5 text-[13.5px] text-pico-azul">
      Mostrando <b>{total.toLocaleString("es-VE")}</b> {total === 1 ? "resultado" : "resultados"}
    </p>
  );
}

async function buscarCategoria(slug: string) {
  const categorias = await getCategorias();
  return categorias.find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  try {
    const categoria = await buscarCategoria(slug);
    if (!categoria) return { title: "Categoría" };
    // Vista previa al compartir: título y descripción propios con la cantidad de productos (el mismo total del afiche).
    let total = 0;
    try {
      total = (await getResumenCategoria(slug)).total;
    } catch {
      // Sin catálogo: la descripción va sin la cantidad.
    }
    const cantidad = total > 0 ? `${total.toLocaleString("es-VE")} productos de ${categoria.nombre}` : categoria.nombre;
    const descripcion = `${cantidad} en Centro Ferretero El Pico, Caracas. Precios en $ y Bs; pídelos por WhatsApp.`;
    return {
      title: categoria.nombre,
      description: descripcion,
      openGraph: {
        title: `${categoria.nombre} | El Pico`,
        description: descripcion,
        siteName: "Centro Ferretero El Pico",
        locale: "es_VE",
        type: "website",
        images: [IMAGEN_COMPARTIR],
      },
    };
  } catch {
    return { title: "Categoría" };
  }
}

export default async function PaginaCategoria({ params, searchParams }: PageProps<"/categoria/[slug]">) {
  const { slug } = await params;
  const estado = leerEstado(await searchParams);

  const categoria = await buscarCategoria(slug);
  if (!categoria) notFound();

  // Si Saint no responde (y no hay lista guardada), la página sigue con su banner y muestra el aviso en lugar de la
  // grilla (SinCatalogo). Los demás errores siguen llegando a error.tsx.
  let resultado: ResultadoCategoria;
  try {
    resultado = await getProductosPorCategoria(slug, opcionesDeEstado(estado));
  } catch (error) {
    if (!(error instanceof ErrorSaint)) throw error;
    console.error(`[categoria] ${error.message}`);
    return (
      <div>
        <Afiche slug={slug} nombre={categoria.nombre} total={null} productos={[]} />
        <Contenedor className="py-10 md:py-14">
          <SinCatalogo hrefReintentar={hrefCategoria(slug, estado, { pagina: estado.pagina })} />
        </Contenedor>
      </div>
    );
  }

  const totalPaginas = Math.ceil(resultado.total / resultado.porPagina);
  // Nivel del árbol de subcategorías en el que está (null: "Todas"). Si el ?sub= no es de esta categoría, es null.
  const nivel = resultado.navegacion?.actual ?? null;
  const conPrecio = estado.precioMin !== undefined || estado.precioMax !== undefined;
  const filtrosActivos = (nivel ? 1 : 0) + estado.marcas.length + (conPrecio ? 1 : 0);
  // Quita subcategoría, marcas y precio (y, para "Sin resultados", también la búsqueda).
  const sinFiltros = { marcas: [], precioMin: undefined, precioMax: undefined, subcategoria: undefined, sub: undefined };
  const hrefLimpiar = filtrosActivos || estado.q ? hrefCategoria(slug, estado, { ...sinFiltros, q: undefined }) : undefined;

  const filtros = (
    <FiltrosCategoria
      slug={slug}
      estado={estado}
      nombreCategoria={categoria.nombre}
      navegacion={resultado.navegacion}
      subcategorias={resultado.subcategorias}
      facetas={resultado.facetas}
      total={resultado.total}
      activos={filtrosActivos}
      hrefLimpiar={hrefCategoria(slug, estado, sinFiltros)}
    />
  );

  // Cambia con cada filtro/orden/página: la grilla se vuelve a montar y repite su animación de entrada.
  const claveVista = hrefCategoria(slug, estado, { pagina: estado.pagina });

  // Afiche. Las pastillas de subcategorías (PastillasSubcategorias) se quitaron el 2026-12-05: repetían los filtros.
  const { resumen, productos: destacados } = await datosAfiche(slug);

  return (
    <div>
      <Afiche slug={slug} nombre={categoria.nombre} total={resumen?.total ?? null} productos={destacados} />
      {/* Evento para análisis (persona A, lib/eventos/): no dibuja nada. */}
      <RegistrarEvento evento={{ tipo: "categoria_vista", categoria: slug, subcategoria: nivel ? String(nivel.codigo) : undefined }} />

      <Contenedor className="py-6 md:py-10">
        {/* En PC: arriba a la derecha la barra (cantidad, orden, chips); abajo, la caja de subcategorías y las tarjetas
            empiezan a la MISMA altura (pedido de persona B: antes la caja arrancaba más arriba que las tarjetas). */}
        {/* #listado: al cambiar de subcategoría, orden o filtro, IrAlListado trae la página aquí si estaba más abajo
            (si no, una subcategoría corta dejaba al cliente en el pie de página). */}
        <IrAlListado clave={claveVista} />
        <div id="listado" className="scroll-mt-[calc(var(--alto-header)+1.5rem)] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-x-7 xl:grid-cols-[18rem_minmax(0,1fr)]">
          {/* Al menos el alto de la pantalla bajo el header: con pocos productos (ej. Tablillas, 3) la columna medía lo mismo
              que la caja, la caja no tenía espacio para pegarse y subía con la página hasta meterse bajo el header; así
              queda en el mismo lugar que en una subcategoría larga (pedido de persona A). */}
          <aside aria-label="Filtros" className="hidden lg:col-start-1 lg:row-start-2 lg:block lg:min-h-[calc(100dvh-var(--alto-header))]">
            {/* Pegada debajo del header fijo (no detrás: antes era top-6 y el header le tapaba el comienzo). Muestra todo
                su contenido, sin cortarlo ni desplazarse por dentro (2026-12-06). */}
            <div className="sticky top-[calc(var(--alto-header)+1.5rem)] overflow-hidden rounded-[20px] bg-pico-blanco sombra-flota motion-safe:animate-aparecer [animation-delay:60ms]">
              {filtros}
            </div>
          </aside>

          {/* Encima de la grilla: "Mostrando N resultados", las pastillas de los filtros puestos (con su ×) y "Ordenar" a
              la derecha. En el teléfono, arriba "Filtros" y "Ordenar"; debajo, la cantidad y las pastillas. */}
          <div className="mb-4 min-w-0 lg:col-start-2 lg:row-start-1">
            <div className="flex items-start justify-between gap-3">
              <PanelFiltrosMovil activos={filtrosActivos}>{filtros}</PanelFiltrosMovil>
              <div className="hidden min-w-0 flex-1 flex-wrap items-center gap-2 lg:flex">
                <TextoResultados total={resultado.total} />
                <FiltrosActivos slug={slug} estado={estado} nivel={nivel?.nombre} />
              </div>
              <SelectorOrden
                actual={estado.orden}
                opciones={OPCIONES_ORDEN.map((o) => ({ ...o, href: hrefCategoria(slug, estado, { orden: o.valor }) }))}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 lg:hidden">
              <TextoResultados total={resultado.total} />
              <FiltrosActivos slug={slug} estado={estado} nivel={nivel?.nombre} />
            </div>
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            {resultado.productos.length > 0 ? (
              <div key={claveVista} className="motion-safe:animate-aparecer">
                {/* Sin la etiqueta de categoría en las tarjetas: aquí todas son de la misma. 60 por página: filas
                    completas con 2, 3, 4 o 5 columnas (POR_PAGINA_CATEGORIA). En el teléfono se ven 24 y "Cargar más". */}
                <GrillaProductos
                  productos={resultado.productos}
                  titulo={`Productos de ${categoria.nombre}`}
                  sinCategoria
                  limiteMovil={POR_TANDA_MOVIL}
                />
              </div>
            ) : (
              <SinResultados
                hrefLimpiar={hrefLimpiar ?? (estado.pagina > 1 ? hrefCategoria(slug, estado) : undefined)}
              />
            )}
          </div>

          {/* La paginación va en su propia fila, DEBAJO de la fila de la caja de filtros: así la caja termina a la
              altura de las últimas tarjetas y no más abajo (pedido de persona B, 2026-12-06). */}
          {resultado.productos.length > 0 && (
            <div className="min-w-0 lg:col-start-2 lg:row-start-3">
              {/* Computadora: la paginación con números. Teléfono: "Cargar más" (los siguientes 24 debajo). */}
              <div className="mt-8 max-md:hidden">
                <Paginacion slug={slug} estado={estado} totalPaginas={totalPaginas} />
              </div>
              <CargarMas
                key={claveVista}
                mostrados={(resultado.pagina - 1) * resultado.porPagina + Math.min(POR_TANDA_MOVIL, resultado.productos.length)}
                total={resultado.total}
                url={`/api/listado?tipo=categoria&slug=${encodeURIComponent(slug)}&${hrefCategoria(slug, estado).split("?")[1] ?? ""}`}
                sinCategoria
              />
            </div>
          )}
        </div>
      </Contenedor>
    </div>
  );
}
