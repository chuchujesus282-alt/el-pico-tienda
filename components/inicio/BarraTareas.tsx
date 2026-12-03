import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { tinteDeCategoria } from "@/components/ui/tintes";
import { tareasInicio } from "./contenidoInicio";

/**
 * "¿Qué vas a hacer hoy?": accesos a cuatro categorías por tarea (tareasInicio) y "Calcular material".
 * - Desde 1024px: barra blanca translúcida con desenfoque, montada 34px sobre el borde de abajo del carrusel
 *   (app/page.tsx le da el margen negativo; CarruselBanners sube la cinta métrica para que no quede tapada).
 * - Por debajo: cuatro botones cuadrados en una fila (ícono con el tinte de su categoría) y una franja amarilla
 *   "¿Cuánto material te hace falta? Calcular →".
 */
export default function BarraTareas({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="¿Qué vas a hacer hoy?" className={className}>
      {/* Escritorio */}
      <div className="hidden items-center gap-3 rounded-[20px] bg-pico-blanco/95 p-3 backdrop-blur-md sombra-flota lg:flex">
        <p className={`${plexMono.className} hidden w-28 shrink-0 pl-2 text-[10.5px] leading-snug tracking-[0.12em] text-gris-texto uppercase xl:block`}>
          ¿Qué vas a hacer hoy?
        </p>
        <ul className="flex min-w-0 flex-1 gap-3">
          {tareasInicio.map(({ texto, slug, icono: Icono }) => (
            <li key={slug} className="min-w-0 flex-1">
              <Link
                href={`/categoria/${slug}`}
                className="group flex h-full items-center gap-3 rounded-[14px] bg-pico-azul-claro px-3 py-2.5 text-[15px] leading-tight font-bold text-pico-azul transition-colors duration-200 hover:bg-pico-azul hover:text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-pico-blanco text-pico-rojo">
                  <Icono className="size-5" aria-hidden />
                </span>
                {texto}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={RUTA_CALCULADORAS}
          className="group flex h-[58px] shrink-0 items-center gap-2 rounded-[14px] bg-amarillo-obra px-5 text-[15px] font-bold whitespace-nowrap text-pico-azul-oscuro shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-amarillo-obra)_90%,transparent)] transition-colors duration-200 hover:bg-amarillo-obra-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
        >
          Calcular material
          <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>

      {/* Teléfono y tableta */}
      <div className="lg:hidden">
        <ul className="grid grid-cols-4 gap-2 sm:gap-3">
          {tareasInicio.map(({ texto, slug, icono: Icono }) => {
            const tinte = tinteDeCategoria(slug);
            return (
              <li key={slug}>
                <Link
                  href={`/categoria/${slug}`}
                  // 58px de alto en el teléfono (inicio compacto: así entra todo en la primera pantalla); cuadrados en tableta.
                  className="flex h-[58px] flex-col items-center justify-center gap-1 rounded-[14px] bg-pico-blanco p-1 text-center text-[10.5px] leading-[1.15] font-semibold text-pico-azul sombra-flota focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul sm:aspect-square sm:h-full sm:gap-1.5 sm:p-1.5 sm:text-xs"
                >
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-[9px] sm:size-8 sm:rounded-[10px] ${tinte.fondo} ${tinte.texto}`}>
                    <Icono className="size-4 sm:size-[18px]" aria-hidden />
                  </span>
                  {texto}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href={RUTA_CALCULADORAS}
          className="mt-2 flex h-10 items-center justify-center sm:mt-3 gap-1.5 rounded-[12px] bg-amarillo-obra px-4 text-[13px] font-bold text-pico-azul-oscuro shadow-[0_10px_20px_-12px_color-mix(in_srgb,var(--color-amarillo-obra)_90%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
        >
          ¿Cuánto material te hace falta? <span className="underline-offset-2">Calcular</span>
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </nav>
  );
}
