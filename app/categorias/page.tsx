import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import IconoCalculadora from "@/components/icons/pico/IconoCalculadora";
import IconoCategoria from "@/components/icons/IconosCategoria";
import Contenedor from "@/components/ui/Contenedor";
import EncabezadoPagina from "@/components/ui/EncabezadoPagina";
import { getCategorias } from "@/lib/catalogo";
import type { Categoria } from "@/types/catalogo";

// Todas las categorías — responsable: persona A. Es la pestaña "Categorías" de la barra inferior del teléfono
// (en escritorio las categorías están en la barra de categorías de arriba, pero esta página también funciona ahí).

export const metadata: Metadata = {
  title: "Categorías",
  description: "Todas las categorías de Centro Ferretero El Pico y las calculadoras de proyectos.",
};

export default async function PaginaCategorias() {
  let categorias: Categoria[] = [];
  try {
    categorias = await getCategorias();
  } catch {
    // Si el catálogo no responde, se avisa abajo.
  }

  return (
    <>
      <EncabezadoPagina titulo="Categorías" ruta={[{ texto: "Categorías" }]} />
      <Contenedor className="py-6 md:py-10">
        {categorias.length > 0 ? (
          // Rediseño del 2026-12-05: los mismos cuadritos de color de la barra de categorías (IconosCategoria), en una
          // tarjeta blanca; 4 columnas en el teléfono (40px), 5 desde 640px (56px desde 768px).
          <ul className="grid grid-cols-4 gap-x-2.5 gap-y-4 rounded-[28px] bg-pico-blanco px-4 py-[18px] sombra-flota sm:grid-cols-5 md:gap-y-6 md:p-8">
            {categorias.map((categoria, i) => (
              <li key={categoria.slug} className="motion-safe:animate-aparecer" style={{ animationDelay: `${i * 30}ms` }}>
                <Link
                  href={`/categoria/${categoria.slug}`}
                  className="group flex h-full flex-col items-center gap-1.5 rounded-xl p-1 text-center text-[11.5px] leading-[1.15] font-semibold text-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:active:scale-[0.97] md:gap-2.5 md:text-sm"
                >
                  <span className="rounded-xl shadow-[0_8px_14px_-10px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_60%,transparent)] transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5">
                    <IconoCategoria slug={categoria.slug} className="size-10 md:size-14" />
                  </span>
                  <span>{categoria.nombre}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-tarjeta bg-pico-blanco p-4 text-center text-sm text-gris-texto">
            No pudimos cargar las categorías. Intenta de nuevo en unos minutos.
          </p>
        )}

        <Link
          href={RUTA_CALCULADORAS}
          className="group mt-4 flex items-center gap-3 rounded-tarjeta bg-gradient-to-br from-pico-azul to-pico-azul-oscuro p-4 text-pico-blanco shadow-tarjeta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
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
