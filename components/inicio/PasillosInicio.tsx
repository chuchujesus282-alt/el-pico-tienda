import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import IconoCategoria from "@/components/icons/IconosCategoria";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { aficheDe } from "@/lib/afiches-categoria";

export type Pasillo = { slug: string; nombre: string; total: number };

const miles = new Intl.NumberFormat("es-VE");
/** Se ven las 6 primeras (en el orden del menú) y "Ver las 10 categorías". */
const VISIBLES = 6;

/**
 * Colores propios de los Pasillos (2026-12-06): Tornillería y Grifería tienen el afiche claro, que en un bloque de
 * color se veía lavado; aquí van oscuros con el texto blanco. Las demás usan los colores de su afiche.
 */
const COLORES_PASILLO: Record<string, { fondo: string; texto: string }> = {
  tornilleria: { fondo: "var(--color-pasillo-tornilleria)", texto: "var(--color-pico-blanco)" },
  griferia: { fondo: "var(--color-tinte-pinturas-texto)", texto: "var(--color-pico-blanco)" },
};

/**
 * "PASILLOS" del inicio ("Patio de obra", 2026-12-06): las categorías como bloques de color grandes (los colores de su
 * afiche, lib/afiches-categoria.ts, salvo COLORES_PASILLO). Arriba la cantidad real de productos en IBM Plex Mono,
 * abajo el nombre en el rótulo 900 en mayúsculas y, en la esquina, el ícono de la categoría grande y semitransparente
 * (el dibujo de IconoCategoria, sin su cuadrito).
 * Computadora: las 6 primeras en una fila. Teléfono: las mismas 6 en 2 columnas.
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
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
        {pasillos.slice(0, VISIBLES).map((p) => {
          const afiche = aficheDe(p.slug);
          const colores = COLORES_PASILLO[p.slug] ?? afiche;
          return (
            <li key={p.slug}>
              <Link
                href={`/categoria/${p.slug}`}
                style={{ "--p-fondo": colores.fondo, "--p-texto": colores.texto } as CSSProperties}
                className="group relative flex h-[112px] flex-col justify-between overflow-hidden rounded-[16px] bg-(--p-fondo) p-3.5 text-(--p-texto) transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:-translate-y-1 md:h-[158px] md:p-5"
              >
                {/* El ícono de la categoría, grande y semitransparente, asomando en la esquina. */}
                <span
                  className="pointer-events-none absolute -right-3 -bottom-3 opacity-20 transition-transform duration-500 [--cat-fondo:transparent] [--cat-linea:currentColor] motion-safe:group-hover:-translate-y-1 md:-right-4 md:-bottom-4"
                  aria-hidden
                >
                  <IconoCategoria slug={p.slug} className="size-[88px] md:size-[128px]" />
                </span>
                <span className={`${plexMono.className} relative text-[9.5px] leading-none tracking-[0.14em] uppercase opacity-85 md:text-[11px]`}>
                  {p.total > 0 ? `${miles.format(p.total)} productos` : "Ver productos"}
                </span>
                <span className="relative font-rotulo text-[22px] leading-[0.9] font-black tracking-[0.01em] uppercase md:text-[28px]">{p.nombre}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
