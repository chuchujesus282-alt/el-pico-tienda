import CarruselProductos from "@/components/producto/CarruselProductos";
import TePuedeInteresar from "@/components/recomendaciones/TePuedeInteresar";
import AvisoCatalogo from "@/components/inicio/AvisoCatalogo";
import BloqueBanners from "@/components/inicio/BloqueBanners";
import PasillosInicio from "@/components/inicio/PasillosInicio";
import PortadaInicio from "@/components/inicio/PortadaInicio";
import { CALCULADORAS } from "@/lib/calculadoras/registro";
import { partesDireccion } from "@/lib/tienda";
import MarcasRepisa from "@/components/inicio/MarcasRepisa";
import FranjaCalculadoras from "@/components/inicio/FranjaCalculadoras";
import ProyectosInicio from "@/components/inicio/ProyectosInicio";
import SeccionCategoria from "@/components/inicio/SeccionCategoria";
import { marcasInicio, seccionesCategoria } from "@/components/inicio/contenidoInicio";
import Contenedor from "@/components/ui/Contenedor";
import Revelar from "@/components/ui/Revelar";
import { getCategorias, getIndiceConEstado, getProductosDestacados, getResumenCategoria } from "@/lib/catalogo";
import { carruselDelDia, elegirIndice, permiteForzarDia, repartoDelIndice, rotacionActiva } from "@/lib/rotacionBanners";
import { tipoDeVariante } from "@/components/inicio/bannersPorCategoria";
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
  const reparto = repartoDelIndice(elegirIndice({ fecha: new Date(), activa: rotacionActiva(), forzado }));
  // Carrusel: solo las categorías con su foto o escena (bannersPorCategoria), en el orden del día.
  const carrusel = carruselDelDia(reparto, (slug) => tipoDeVariante(slug, "central") === "propia");

  // Productos reales de Saint: los códigos de datos/destacados.json y, si faltan, la mezcla automática del día
  // (lib/destacados.ts). Mientras no haya "Más vendidos", esto reemplaza a los productos de ejemplo de antes.
  const [categorias, interesar, recomendados, productosPorSeccion, indice] = await Promise.all([
    seguro(getCategorias(), []),
    seguro(getProductosDestacados("te-puede-interesar"), sinProductos), // cliente nuevo; en el navegador se personaliza
    seguro(getProductosDestacados("recomendados"), sinProductos),
    Promise.all(seccionesCategoria.map((s) => seguro(getProductosDestacados(s.slug), sinProductos))),
    // Total real de productos para las cifras de la portada (la misma lista que ya usan los destacados).
    seguro(getIndiceConEstado(), { productos: sinProductos, completo: false }),
  ]);
  // "Pasillos": cada categoría con su cantidad de productos (el mismo total de su afiche).
  const pasillos = await Promise.all(
    categorias.map(async (c) => ({
      slug: c.slug,
      nombre: c.nombre,
      total: (await seguro(getResumenCategoria(c.slug), { total: 0, subcategorias: [] })).total,
    })),
  );
  // Destacado de la portada: el primer recomendado (o "te puede interesar") que tenga foto.
  const destacado = [...recomendados, ...interesar].find((p) => p.imagen);

  const todos = [...interesar, ...recomendados, ...productosPorSeccion.flat()];
  const marcas = marcasInicio;

  // Etiquetas numeradas sobre los títulos ("01 / PARA TI"). Solo cuentan las secciones que se ven, así los números
  // van seguidos aunque una quede vacía. "Te puede interesar" siempre cuenta: el navegador puede llenarla después.
  let numero = 0;
  const etiqueta = (texto: string) => ({ numero: String(++numero).padStart(2, "0"), texto });
  const etiquetaInteresar = etiqueta("Para ti");
  const etiquetaProyectos = etiqueta("Compra por proyecto");
  const etiquetaCalculadoras = etiqueta("Calculadoras gratis");
  // Marcas antes que recomendados: en la página van justo después de la franja de calculadoras.
  const etiquetaMarcas = marcas.length > 0 ? etiqueta("Marcas") : undefined;
  const etiquetaRecomendados = recomendados.length > 0 ? etiqueta("Selección El Pico") : undefined;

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

  // Orden (rediseño del 2026-12-03): carrusel con la barra de tareas, 01 Te puede interesar, 02 Proyectos, 03 franja de
  // calculadoras y 04 Marcas (las dos de borde a borde: por eso la página son dos Contenedores con las franjas en
  // medio), 05 Nuestros recomendados, los departamentos (06, 07…). Las garantías (GarantiasInicio) y la barra de tareas se quitaron el 2026-12-04. Las etiquetas se numeran solas.
  // Teléfono (bajo 768px), "inicio compacto" (rediseño, paso 9): todo va dentro de .inicio-compacto (globals.css:
  // márgenes de 12px, títulos de 17px, etiquetas de 9.5px), con 18px entre secciones; "Te puede interesar" en una fila
  // de 3 tarjetas mini y recomendados/departamentos en grilla de 2. Así, en 390×844 se ve sin bajar hasta Proyectos.
  // Desde 768px, nada de esto cambia.
  return (
    <div className="inicio-compacto">
      <Contenedor className="space-y-[18px] pt-2.5 md:space-y-14 md:pt-6">
        {/* Portada tipo cartel ("Patio de obra", 2026-12-06): "TODO PARA TU OBRA", cifras y, a la derecha, el carrusel de
            siempre en una tarjeta de radio 20px, sin marco blanco (se integra al fondo arena), con un producto destacado. El h1 de la página está en ella. */}
        <div className="motion-safe:animate-aparecer">
          <PortadaInicio
            totalProductos={indice.productos.length}
            calculadoras={CALCULADORAS.length}
            km={partesDireccion().km}
            destacado={destacado}
            carrusel={
              <BloqueBanners
                categorias={carrusel}
                className="h-[210px] overflow-hidden rounded-[20px] shadow-marco md:h-[400px] lg:h-[500px] xl:h-[560px]"
              />
            }
          />
        </div>

        {/* Pasillos: las categorías como bloques de color (6 en la computadora; todas, deslizables, en el teléfono). */}
        <Revelar>
          <PasillosInicio pasillos={pasillos} />
        </Revelar>

        {todos.length === 0 ? (
          <AvisoCatalogo />
        ) : (
          <>
            <Revelar>
              <TePuedeInteresar inicial={interesar} etiqueta={etiquetaInteresar} movil="fila3" />
            </Revelar>

            {/* Proyectos: tres trabajos con la foto de sus materiales, cada uno lleva a su calculadora. */}
            <Revelar>
              <ProyectosInicio etiqueta={etiquetaProyectos} />
            </Revelar>
          </>
        )}
      </Contenedor>

      {todos.length > 0 && (
        <>
          {/* Franja de calculadoras (mini cálculo de bloques + seis calculadoras con foto), de borde a borde. */}
          <Revelar className="mt-[18px] md:mt-14">
            <FranjaCalculadoras etiqueta={etiquetaCalculadoras} />
          </Revelar>

          {/* Marcas en repisa, también de borde a borde, pegada a la franja de calculadoras. */}
          <Revelar>
            <MarcasRepisa titulo="Marcas que encuentras aquí" etiqueta={etiquetaMarcas} marcas={marcas} />
          </Revelar>

          {/* Orden final del rediseño (2026-12-03): recomendados y departamentos. Los banners horizontales
              (BannersPromocionales) y las columnas (ColumnasCategorias) ya no van en el inicio (decisión de persona B);
              los componentes siguen, por si vuelven. */}
          <Contenedor className="space-y-[18px] pt-[18px] md:space-y-14 md:pt-14">
            <Revelar>
              <CarruselProductos titulo="Nuestros recomendados" etiqueta={etiquetaRecomendados} productos={recomendados} movil="grilla2" />
            </Revelar>

            {secciones}
          </Contenedor>
        </>
      )}
    </div>
  );
}
