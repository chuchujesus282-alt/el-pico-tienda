"use client";

import Link from "next/link";
import { useState } from "react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";

export type Pastilla = { etiqueta: string; cantidad: number; href: string; activa: boolean };

const VISIBLES = 5;
const miles = new Intl.NumberFormat("es-VE");

/**
 * Pastillas de subcategoría bajo el afiche: "Todas" y el primer nivel del árbol de Saint con su cantidad. Llevan a la
 * MISMA URL que la barra lateral (?sub=código, hrefCategoria). Desde 768px: 5 y "+N más" despliega el resto; en el
 * teléfono, todas en una fila que se desliza de lado.
 */
export default function PastillasSubcategorias({ todas, subcategorias }: { todas: Pastilla; subcategorias: Pastilla[] }) {
  const [abiertas, setAbiertas] = useState(false);
  const resto = subcategorias.length - VISIBLES;

  return (
    <nav aria-label="Subcategorías" className="-mx-[var(--margen-pagina)] md:mx-0">
      <ul className="flex snap-x gap-2 overflow-x-auto px-[var(--margen-pagina)] pt-1 pb-3 [scrollbar-width:none] md:flex-wrap md:overflow-visible md:px-0 md:pb-1">
        {[todas, ...subcategorias].map((p, i) => (
          <li key={p.href} className={`shrink-0 snap-start ${i > VISIBLES && !abiertas ? "md:hidden" : ""}`}>
            <Link
              href={p.href}
              scroll={false}
              aria-current={p.activa ? "true" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] leading-none font-semibold whitespace-nowrap sombra-flota transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${
                p.activa ? "bg-pico-azul-oscuro text-pico-blanco" : "bg-pico-blanco text-pico-azul hover:bg-pico-azul-claro"
              }`}
            >
              {p.etiqueta}
              <span className={`${plexMono.className} text-[11px] font-normal ${p.activa ? "text-amarillo-obra" : "text-gris-azulado"}`}>
                {miles.format(p.cantidad)}
              </span>
            </Link>
          </li>
        ))}
        {resto > 0 && (
          <li className="hidden shrink-0 md:block">
            <button
              type="button"
              onClick={() => setAbiertas((a) => !a)}
              aria-expanded={abiertas}
              className="inline-flex items-center px-3 py-2.5 text-[13.5px] leading-none font-semibold text-gris-texto hover:text-pico-azul focus-visible:outline-2 focus-visible:outline-pico-azul"
            >
              {abiertas ? "Ver menos" : `+${resto} más`}
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
