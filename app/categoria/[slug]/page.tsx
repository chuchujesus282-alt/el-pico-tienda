import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BannerCalculadoras from "@/components/calculadoras/BannerCalculadoras";
import RegistrarEvento from "@/components/eventos/RegistrarEvento";
import FiltrosActivos from "@/components/categoria/FiltrosActivos";
import FiltrosCategoria from "@/components/categoria/FiltrosCategoria";
import Paginacion from "@/components/categoria/Paginacion";
import PanelFiltrosMovil from "@/components/categoria/PanelFiltrosMovil";
import SelectorOrden from "@/components/categoria/SelectorOrden";
import SinCatalogo from "@/components/categoria/SinCatalogo";
import SinResultados from "@/components/categoria/SinResultados";
import { hrefCategoria, leerEstado, OPCIONES_ORDEN } from "@/components/categoria/rutas";
import GrillaProductos from "@/components/producto/GrillaProductos";
import Contenedor from "@/components/ui/Contenedor";
import IrAlListado from "@/components/categoria/IrAlListado";
import AficheCategoria from "@/components/categoria/afiche/AficheCategoria";
import type { ProductoCirculo } from "@/components/categoria/afiche/CarruselCirculo";
import PastillasSubcategorias from "@/components/categoria/afiche/PastillasSubcategorias";
import { aficheDe, elegirParaCarrusel } from "@/lib/afiches-categoria";
import { getCategorias, getListadoCategoria, getProductosPorCategoria, getResumenCategoria } from "@/lib/catalogo";
import { tituloProducto } from "@/lib/formato";
import { ErrorSaint } from "@/lib/saint";
import type { ResultadoCategoria } from "@/types/catalogo";

// Página de categoría — responsable: persona B. Ver la sección "Página de categoría" en docs/guia-de-estilo.md.
// Si el catálogo falla, el error llega a error.tsx; mientras carga se muestra loading.tsx.
// Datos (persona A): las categorías de lib/categoriasSaint.ts (hoy Herramientas) traen los productos reales de Saint
// vía lib/catalogo.ts; filtro, búsqueda (?q=), orden y página se resuelven en el servidor y solo llegan 24 productos.

/** Categorías que muestran el banner de las calculadoras de obra al final. */
const CON_CALCULADORAS = new Set(["construccion", "pinturas", "tornilleria"]);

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
    <Contenedor className="pt-4 md:pt-6">
      <AficheCategoria
        slug={slug}
        nombre={nombre}
        total={total}
        hrefMasVendido={`${hrefCategoria(slug, leerEstado({}))}#listado`}
        productos={productos}
      />
    </Contenedor>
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
    return { title: categoria?.nombre ?? "Categoría" };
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
    resultado = await getProductosPorCategoria(slug, {
      pagina: estado.pagina,
      marca: estado.marca,
      subcategoria: estado.subcategoria,
      sub: estado.sub,
      orden: estado.orden,
      q: estado.q,
    });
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
  const filtrosActivos = [estado.marca, nivel].filter(Boolean).length;
  const hrefLimpiar =
    filtrosActivos || estado.q
      ? hrefCategoria(slug, estado, { marca: undefined, subcategoria: undefined, sub: undefined, q: undefined })
      : undefined;

  const filtros = (
    <FiltrosCategoria
      slug={slug}
      estado={estado}
      nombreCategoria={categoria.nombre}
      navegacion={resultado.navegacion}
      subcategorias={resultado.subcategorias}
      marcas={resultado.marcas}
    />
  );

  // Cambia con cada filtro/orden/página: la grilla se vuelve a montar y repite su animación de entrada.
  const claveVista = hrefCategoria(slug, estado, { pagina: estado.pagina });

  // Afiche y pastillas: las pastillas llevan a la MISMA URL que la barra lateral (?sub=código del primer nivel) y la
  // activa es la del primer nivel en el que se está (o "Todas").
  const { resumen, productos: destacados } = await datosAfiche(slug);
  const aNivel = (sub: number | undefined) => hrefCategoria(slug, estado, { sub, subcategoria: undefined });
  const raizActual = resultado.navegacion?.ruta[0]?.codigo;

  return (
    <div>
      <Afiche slug={slug} nombre={categoria.nombre} total={resumen?.total ?? null} productos={destacados} />
      {resumen && resumen.subcategorias.length > 0 && (
        <Contenedor className="mt-4">
          <PastillasSubcategorias
            todas={{ etiqueta: "Todas", cantidad: resumen.total, href: aNivel(undefined), activa: !nivel }}
            subcategorias={resumen.subcategorias.map((s) => ({
              etiqueta: s.nombre,
              cantidad: s.cantidad,
              href: aNivel(s.codigo),
              activa: s.codigo === raizActual,
            }))}
          />
        </Contenedor>
      )}
      {/* Evento para análisis (persona A, lib/eventos/): no dibuja nada. */}
      <RegistrarEvento evento={{ tipo: "categoria_vista", categoria: slug, subcategoria: nivel ? String(nivel.codigo) : undefined }} />

      <Contenedor className="py-6 md:py-10">
        {/* En PC: arriba a la derecha la barra (cantidad, orden, chips); abajo, la caja de subcategorías y las tarjetas
            empiezan a la MISMA altura (pedido de persona B: antes la caja arrancaba más arriba que las tarjetas). */}
        {/* #listado: al cambiar de subcategoría, orden o filtro, IrAlListado trae la página aquí si estaba más abajo
            (si no, una subcategoría corta dejaba al cliente en el pie de página). */}
        <IrAlListado clave={claveVista} />
        <div id="listado" className="scroll-mt-[calc(var(--alto-header)+1.5rem)] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-8">
          {/* Al menos el alto de la pantalla bajo el header: con pocos productos (ej. Tablillas, 3) la columna medía lo mismo
              que la caja, la caja no tenía espacio para pegarse y subía con la página hasta meterse bajo el header; así
              queda en el mismo lugar que en una subcategoría larga (pedido de persona A). */}
          <aside aria-label="Filtros" className="hidden lg:col-start-1 lg:row-start-2 lg:block lg:min-h-[calc(100dvh-var(--alto-header))]">
            {/* Pegada debajo del header fijo (no detrás: antes era top-6 y el header le tapaba el comienzo). Nunca más
                alta que la pantalla libre: en una pantalla baja se desplaza por dentro en vez de cortarse abajo. */}
            <div className="sticky top-[calc(var(--alto-header)+1.5rem)] max-h-[calc(100dvh-var(--alto-header)-3rem)] overflow-y-auto rounded-[20px] bg-pico-blanco sombra-flota p-5 motion-safe:animate-aparecer [animation-delay:60ms]">
              {filtros}
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            <div className="mb-4 flex items-center justify-between gap-3">
              <PanelFiltrosMovil activos={filtrosActivos}>{filtros}</PanelFiltrosMovil>
              <p className="hidden text-sm text-gris-texto lg:block">
                {resultado.total > 0 ? (
                  <>
                    Mostrando <span className="font-semibold text-logo-marino">{resultado.productos.length}</span> de{" "}
                    <span className="font-semibold text-logo-marino">{resultado.total}</span>
                  </>
                ) : null}
              </p>
              <SelectorOrden
                actual={estado.orden}
                opciones={OPCIONES_ORDEN.map((o) => ({ ...o, href: hrefCategoria(slug, estado, { orden: o.valor }) }))}
              />
            </div>

            <FiltrosActivos slug={slug} estado={estado} nivel={nivel?.nombre} />
          </div>

          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            {resultado.productos.length > 0 ? (
              <div key={claveVista} className="motion-safe:animate-aparecer">
                <GrillaProductos productos={resultado.productos} titulo={`Productos de ${categoria.nombre}`} />
                <div className="mt-8">
                  <Paginacion slug={slug} estado={estado} totalPaginas={totalPaginas} />
                </div>
              </div>
            ) : (
              <SinResultados
                hrefLimpiar={hrefLimpiar ?? (estado.pagina > 1 ? hrefCategoria(slug, estado) : undefined)}
              />
            )}
          </div>
        </div>
      </Contenedor>

      {CON_CALCULADORAS.has(slug) && <BannerCalculadoras />}
    </div>
  );
}
