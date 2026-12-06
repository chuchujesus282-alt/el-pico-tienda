import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { aficheDe } from "@/lib/afiches-categoria";

export type Pasillo = { slug: string; nombre: string; total: number };

const miles = new Intl.NumberFormat("es-VE");
/** En la computadora se ven las 6 primeras (en el orden del menú) y "Ver las 10 categorías". */
const EN_COMPUTADORA = 6;

/**
 * "PASILLOS" del inicio ("Patio de obra", 2026-12-06): las categorías como bloques de color grandes, con los colores de
 * su afiche (lib/afiches-categoria.ts). Arriba la cantidad de productos en IBM Plex Mono, abajo el nombre en el rótulo
 * 900 en mayúsculas y la inicial gigante, casi transparente, en la esquina.
 * Computadora: las 6 primeras en una fila. Teléfono: todas en una fila deslizable de dos a la vista.
 */
export default function PasillosInicio({ pasillos }: { pasillos: Pasillo[] }) {
  if (pasillos.length === 0) return null;
  return (
    <section aria-labelledby="titulo-pasillos">
      <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
        <h2 id="titulo-pasillos" className="font-rotulo text-[30px] leading-[0.9] font-black text-pico-azul uppercase md:text-[44px]">
          Pasillos
        </h2>
        <Link href="/categorias" className="group inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-pico-rojo hover:underline">
          Ver las {pasillos.length} categorías
          <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
      <ul className="sin-scrollbar -mx-[var(--margen-pagina)] flex snap-x snap-mandatory scroll-px-[var(--margen-pagina)] gap-3 overflow-x-auto px-[var(--margen-pagina)] pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-6">
        {pasillos.map((p, i) => {
          const afiche = aficheDe(p.slug);
          return (
            <li key={p.slug} className={`w-[calc(50%-0.375rem)] shrink-0 snap-start md:w-auto ${i >= EN_COMPUTADORA ? "md:hidden" : ""}`}>
              <Link
                href={`/categoria/${p.slug}`}
                style={{ "--p-fondo": afiche.fondo, "--p-texto": afiche.texto, "--p-acento": afiche.acento } as CSSProperties}
                className="group relative flex h-[132px] flex-col justify-between overflow-hidden rounded-[16px] bg-(--p-fondo) p-4 text-(--p-texto) transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:-translate-y-1 md:h-[158px] md:p-5"
              >
                {/* La inicial gigante, casi transparente, que asoma en la esquina. */}
                <span
                  className="pointer-events-none absolute -right-2 -bottom-6 font-rotulo text-[150px] leading-none font-black uppercase opacity-15 transition-transform duration-500 motion-safe:group-hover:-translate-y-1 md:text-[170px]"
                  aria-hidden
                >
                  {p.nombre.charAt(0)}
                </span>
                <span className={`${plexMono.className} relative text-[10px] leading-none tracking-[0.14em] uppercase opacity-85 md:text-[11px]`}>
                  {p.total > 0 ? `${miles.format(p.total)} productos` : "Ver productos"}
                </span>
                <span className="relative font-rotulo text-[24px] leading-[0.9] font-black tracking-[0.01em] uppercase md:text-[28px]">{p.nombre}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
