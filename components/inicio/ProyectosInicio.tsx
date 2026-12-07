import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import TituloSeccion, { type EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import { obtenerCalculadora } from "@/lib/calculadoras/registro";
import { categorias } from "@/lib/categorias";
import { proyectosInicio, type ProyectoInicio } from "./contenidoInicio";

// Degradado que sube desde abajo (desde 768px) o entra desde la izquierda (teléfono, tarjeta horizontal). Clases
// escritas completas: Tailwind solo genera las que encuentra tal cual.
const DEGRADADOS: Record<ProyectoInicio["color"], string> = {
  azul: "bg-gradient-to-r from-pico-azul/95 via-pico-azul/70 to-transparent md:bg-gradient-to-t md:from-pico-azul/95 md:via-pico-azul/45 md:to-transparent",
  rojo: "bg-gradient-to-r from-pico-rojo-oscuro/95 via-pico-rojo-oscuro/70 to-transparent md:bg-gradient-to-t md:from-pico-rojo-oscuro/95 md:via-pico-rojo-oscuro/45 md:to-transparent",
  oscuro:
    "bg-gradient-to-r from-pico-azul-oscuro/95 via-pico-azul-oscuro/70 to-transparent md:bg-gradient-to-t md:from-pico-azul-oscuro/95 md:via-pico-azul-oscuro/45 md:to-transparent",
};

/**
 * "Proyectos" del inicio: tres tarjetas con la foto de los materiales de cada trabajo (la de su calculadora, en
 * public/calculadoras/) que llevan a esa calculadora. Desde 768px, tres columnas IGUALES (antes la primera era más ancha: a persona B no le gustó) y 360px de alto; en el
 * teléfono (inicio compacto), las 2 primeras lado a lado, de 84px. Cada tarjeta: marco-foto, zoom-foto, degradado de su color,
 * escuadra amarilla y, abajo, "PROYECTO 01 · CONSTRUCCIÓN", el título, los materiales y "Ver materiales →".
 */
export default function ProyectosInicio({ etiqueta }: { etiqueta?: EtiquetaSeccion }) {
  const proyectos = proyectosInicio.flatMap((p) => {
    const calculadora = obtenerCalculadora(p.calculadora);
    return calculadora?.imagen ? [{ ...p, imagen: calculadora.imagen, href: `${RUTA_CALCULADORAS}/${calculadora.slug}` }] : [];
  });
  if (proyectos.length === 0) return null;

  return (
    <section aria-label="Proyectos">
      <TituloSeccion titulo="Proyectos" etiqueta={etiqueta} href={RUTA_CALCULADORAS} textoEnlace="Ver calculadoras" />
      {/* Teléfono: los 2 primeros, pequeños y lado a lado (84px); el tercero, solo desde 768px. */}
      <ul className="grid grid-cols-2 gap-2 md:h-[360px] md:grid-cols-3 md:gap-5">
        {proyectos.map((p, i) => (
          <li key={p.calculadora} className={`h-[84px] md:h-full ${i >= 2 ? "max-md:hidden" : ""}`}>
            <Link
              href={p.href}
              className="group marco-foto zoom-foto relative flex h-full flex-col justify-center text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pico-azul md:justify-end"
            >
              <Image
                src={p.imagen}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
              <span className={`pointer-events-none absolute inset-0 ${DEGRADADOS[p.color]}`} aria-hidden />
              {/* Escuadra amarilla de 18px arriba a la izquierda. */}
              <span className="pointer-events-none absolute top-2.5 left-2.5 md:top-4 md:left-4" aria-hidden>
                <span className="absolute top-0 left-0 h-0.5 w-[18px] bg-amarillo-obra" />
                <span className="absolute top-0 left-0 h-[18px] w-0.5 bg-amarillo-obra" />
              </span>

              <span className="relative flex items-center gap-2 px-3 md:block md:p-6">
                <span className="min-w-0 flex-1">
                  <span className={`${plexMono.className} hidden text-[10.5px] max-md:text-[11px] tracking-[0.14em] text-amarillo-obra uppercase md:block`}>
                    Proyecto {String(i + 1).padStart(2, "0")} · {categorias.find((c) => c.slug === p.categoria)?.nombre ?? p.categoria}
                  </span>
                  <span className="block text-[14px] leading-tight font-bold md:mt-1.5 md:text-[30px]">{p.titulo}</span>
                  <span className={`${plexMono.className} mt-0.5 block truncate text-[9.5px] max-md:text-[11px] text-pico-blanco/80 md:mt-1.5 md:text-[11.5px]`}>
                    {p.materiales.join(" · ")}
                  </span>
                  <span className="mt-4 hidden h-10 w-fit items-center gap-1.5 rounded-boton bg-pico-blanco px-4 text-sm font-semibold text-pico-azul shadow-[0_12px_24px_-10px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_70%,transparent)] transition duration-200 motion-safe:group-hover:-translate-y-0.5 md:inline-flex">
                    Ver materiales
                    <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 md:hidden" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
