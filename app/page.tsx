import CarruselProductos from "@/components/producto/CarruselProductos";
import TePuedeInteresar from "@/components/recomendaciones/TePuedeInteresar";
import BannerCalculadoras from "@/components/inicio/BannerCalculadorasInicio";
import AvisoCatalogo from "@/components/inicio/AvisoCatalogo";
import BannersPromocionales from "@/components/inicio/BannersPromocionales";
import BloqueBanners from "@/components/inicio/BloqueBanners";
import CarruselMarcas from "@/components/inicio/CarruselMarcas";
import ColumnasCategorias from "@/components/inicio/ColumnasCategorias";
import SeccionCategoria from "@/components/inicio/SeccionCategoria";
import { marcasDeProductos, seccionesCategoria } from "@/components/inicio/contenidoInicio";
import Contenedor from "@/components/ui/Contenedor";
import Revelar from "@/components/ui/Revelar";
import { getCategorias, getProductosDestacados, getProductosPorCategoria } from "@/lib/catalogo";
import { elegirIndice, permiteForzarDia, porFormato, repartoDelIndice, rotacionActiva } from "@/lib/rotacionBanners";
import type { Producto } from "@/types/catalogo";

// Página principal — responsable: persona A. Ver la distribución en docs/guia-de-estilo.md.
// Header, barra de categorías y Footer vienen de app/layout.tsx.

/** Si una consulta al catálogo falla, solo se oculta esa sección; la página no se rompe. */
async function seguro<T>(promesa: Promise<T>, respaldo: T): Promise<T> {
  try {
    return await promesa;
  } catch {
    return respaldo;
  }
}

const sinProductos: Producto[] = [];

// El inicio se arma en CADA visita (force-dynamic): muestra precios reales de venta (con el tope de 15 minutos de
// lib/saint.ts) y el día de la rotación de banners cambia justo a la medianoche de Caracas. Sin esto, en producción
// Next lo pre-generaba como página fija (los productos salen de unstable_cache y ?bannerDay no se lee en producción) y
// Vercel servía la misma copia por horas: precios y marcas viejos (pasó el 2026-10-30). Es barato: los datos vienen de
// la memoria y de la caché compartida de Saint.
export const dynamic = "force-dynamic";

export default async function Inicio({ searchParams }: PageProps<"/">) {
  // Rotación de banners (lib/rotacionBanners.ts), calculada aquí en el servidor: el navegador recibe ya el reparto
  // del día, sin parpadeos. ?bannerDay=0..4 fuerza un día, solo fuera de producción.
  const forzado = permiteForzarDia() ? (await searchParams).bannerDay : undefined;
  const banners = porFormato(repartoDelIndice(elegirIndice({ fecha: new Date(), activa: rotacionActiva(), forzado })));

  // Productos reales de Saint: los códigos de datos/destacados.json y, si faltan, la mezcla automática del día
  // (lib/destacados.ts). Mientras no haya "Más vendidos", esto reemplaza a los productos de ejemplo de antes.
  const [categorias, interesar, recomendados, productosPorSeccion, totalesCarrusel] = await Promise.all([
    seguro(getCategorias(), []),
    seguro(getProductosDestacados("te-puede-interesar"), sinProductos), // cliente nuevo; en el navegador se personaliza
    seguro(getProductosDestacados("recomendados"), sinProductos),
    Promise.all(seccionesCategoria.map((s) => seguro(getProductosDestacados(s.slug), sinProductos))),
    // Cota del carrusel: el MISMO total de la página de categoría ("Mostrando 24 de N"). Si una falla, esa sin caja.
    Promise.all(
      banners.central.map((slug) =>
        seguro(
          getProductosPorCategoria(slug, { porPagina: 1 }).then((r): number | null => r.total),
          null,
        ),
      ),
    ),
  ]);

  const todos = [...interesar, ...recomendados, ...productosPorSeccion.flat()];
  const marcas = marcasDeProductos(todos);

  // Etiquetas numeradas sobre los títulos ("01 / PARA TI"). Solo cuentan las secciones que se ven, así los números
  // van seguidos aunque una quede vacía. "Te puede interesar" siempre cuenta: el navegador puede llenarla después.
  let numero = 0;
  const etiqueta = (texto: string) => ({ numero: String(++numero).padStart(2, "0"), texto });
  const etiquetaInteresar = etiqueta("Para ti");
  const etiquetaRecomendados = recomendados.length > 0 ? etiqueta("Selección El Pico") : undefined;
  const etiquetaMarcas = marcas.length > 0 ? etiqueta("Marcas") : undefined;

  const secciones = seccionesCategoria.flatMap((seccion, i) => {
    const categoria = categorias.find((c) => c.slug === seccion.slug);
    if (!categoria || productosPorSeccion[i].length === 0) return [];
    return [
      <Revelar key={seccion.slug}>
        <SeccionCategoria
          categoria={categoria}
          etiqueta={etiqueta("Departamento")}
          productos={productosPorSeccion[i]}
          imagen={seccion.imagen}
        />
      </Revelar>,
    ];
  });

  // Ritmo: el carrusel abre la página (sin la nota de precios, quitada a pedido de persona B); entre secciones, aire amplio. Los banners se
  // intercalan con los productos en vez de apilarse, y el de calculadoras sigue a Construcción
  // (la primera sección), donde están los materiales que calcula.
  return (
    <Contenedor className="space-y-10 pt-4 md:space-y-14 md:pt-6">
      <h1 className="sr-only">Centro Ferretero El Pico</h1>

      <div className="motion-safe:animate-aparecer">
        <BloqueBanners categorias={banners.central} totales={totalesCarrusel} />
      </div>

      {todos.length === 0 ? (
        <AvisoCatalogo />
      ) : (
        <>
          <Revelar>
            <TePuedeInteresar inicial={interesar} etiqueta={etiquetaInteresar} />
          </Revelar>

          <Revelar>
            <BannersPromocionales categorias={banners.horizontal} />
          </Revelar>

          <Revelar>
            <CarruselProductos titulo="Nuestros recomendados" etiqueta={etiquetaRecomendados} productos={recomendados} />
          </Revelar>

          <Revelar>
            <CarruselMarcas titulo="Marcas que encuentras aquí" etiqueta={etiquetaMarcas} marcas={marcas} />
          </Revelar>

          {/* Las columnas verticales del día, lejos de los horizontales: abren la parte de la página por categorías. */}
          <Revelar>
            <ColumnasCategorias categorias={banners.vertical} />
          </Revelar>

          {secciones[0]}

          <Revelar>
            <BannerCalculadoras />
          </Revelar>

          {secciones.slice(1)}
        </>
      )}
    </Contenedor>
  );
}
