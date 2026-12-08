import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import IconoCalculadora from "@/components/icons/pico/IconoCalculadora";
import IconoCategoria from "@/components/icons/IconosCategoria";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Contenedor from "@/components/ui/Contenedor";
import EncabezadoPagina from "@/components/ui/EncabezadoPagina";
import { getCategorias, getResumenCategoria } from "@/lib/catalogo";
import type { Categoria } from "@/types/catalogo";

// Todas las categorías — responsable: persona A. Es la pestaña "Categorías" de la barra inferior del teléfono
// (en escritorio las categorías están en la barra de categorías de arriba, pero esta página también funciona ahí).

export const metadata: Metadata = {
  title: "Categorías",
  description: "Todas las categorías de Centro Ferretero El Pico y las calculadoras de proyectos.",
};

const miles = new Intl.NumberFormat("es-VE");

export default async function PaginaCategorias() {
  let categorias: Categoria[] = [];
  try {
    categorias = await getCategorias();
  } catch {
    // Si el catálogo no responde, se avisa abajo.
  }
  // Cuántos productos tiene cada una (el mismo total de su página). Si una no responde, va sin cantidad.
  const totales = await Promise.all(
    categorias.map((c) =>
      getResumenCategoria(c.slug)
        .then((r) => r.total)
        .catch(() => 0),
    ),
  );

  return (
    <>
      <EncabezadoPagina titulo="Categorías" ruta={[{ texto: "Categorías" }]} />
      <Contenedor className="py-6 md:py-10">
        {categorias.length > 0 ? (
          <>
            {/* Teléfono (2026-12-08): todas del mismo estilo, sin colores por categoría: mosaico pico-azul, ícono y
                nombre en blanco y la cantidad en amarillo-obra; dos columnas. Sin el acceso a calculadoras (está en
                "Calcular" del menú de abajo). */}
            <ul className="grid grid-cols-2 gap-2.5 md:hidden">
              {categorias.map((categoria, i) => (
                <li key={categoria.slug}>
                  <Link
                    href={`/categoria/${categoria.slug}`}
                    className="flex h-full min-h-[68px] items-center gap-2.5 rounded-[16px] bg-pico-azul px-2.5 py-2.5 text-pico-blanco sombra-flota focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:active:scale-[0.97]"
                  >
                    <IconoCategoria
                      slug={categoria.slug}
                      className="size-9 [--cat-fondo:color-mix(in_srgb,var(--color-pico-blanco)_10%,transparent)] [--cat-linea:var(--color-pico-blanco)]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[13.5px] leading-tight font-semibold break-words">{categoria.nombre}</span>
                      {totales[i] > 0 && (
                        <span className={`${plexMono.className} mt-1 block text-[11px] leading-none whitespace-nowrap text-amarillo-obra`}>
                          {miles.format(totales[i])} productos
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Desde 768px, como antes: los cuadritos de color de la barra de categorías (IconosCategoria) en una
                tarjeta blanca, 5 columnas (56px). */}
            <ul className="hidden grid-cols-5 gap-x-2.5 gap-y-6 rounded-[28px] bg-pico-blanco p-8 sombra-flota md:grid">
              {categorias.map((categoria, i) => (
                <li key={categoria.slug} className="motion-safe:animate-aparecer" style={{ animationDelay: `${i * 30}ms` }}>
                  <Link
                    href={`/categoria/${categoria.slug}`}
                    className="group flex h-full flex-col items-center gap-2.5 rounded-xl p-1 text-center text-sm leading-[1.15] font-semibold text-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:active:scale-[0.97]"
                  >
                    <span className="rounded-xl shadow-[0_8px_14px_-10px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_60%,transparent)] transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5">
                      <IconoCategoria slug={categoria.slug} className="size-14" />
                    </span>
                    <span>{categoria.nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="rounded-tarjeta bg-pico-blanco p-4 text-center text-sm text-gris-texto">
            No pudimos cargar las categorías. Intenta de nuevo en unos minutos.
          </p>
        )}

        {/* Solo desde 768px: en el teléfono las calculadoras están en "Calcular" del menú de abajo. */}
        <Link
          href={RUTA_CALCULADORAS}
          className="group mt-4 hidden items-center gap-3 rounded-tarjeta bg-gradient-to-br from-pico-azul to-pico-azul-oscuro p-4 text-pico-blanco shadow-tarjeta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:flex"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-chip bg-pico-blanco/10 ring-1 ring-pico-blanco/15">
            <IconoCalculadora className="size-7" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Calculadoras de proyectos</span>
            <span className="block text-sm text-pico-blanco/75">Calcula los materiales que necesitas</span>
          </span>
          <ChevronRight className="size-5 transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </Contenedor>
    </>
  );
}
