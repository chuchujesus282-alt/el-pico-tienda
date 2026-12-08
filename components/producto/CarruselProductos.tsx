"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TituloSeccion, { type EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import type { Producto } from "@/types/catalogo";
import Revelar from "@/components/ui/Revelar";
import ProductCard from "./ProductCard";

type Props = {
  titulo: string;
  /** Etiqueta numerada sobre el título (opcional; ver TituloSeccion). */
  etiqueta?: EtiquetaSeccion;
  productos: Producto[];
  /** Destino del enlace "Ver todo". */
  href?: string;
  /**
   * Cómo se ve en el teléfono (bajo 768px; desde 768px siempre es el carrusel). "carrusel" (por defecto): la fila que
   * se desliza. "fila3": solo los 3 primeros, en una fila de 3 tarjetas mini (inicio, "Te puede interesar").
   * "grilla2": grilla de 2 columnas con los 6 primeros (inicio: recomendados). "fila" (2026-12-07, departamentos del
   * inicio): fila que se desliza con scroll-snap, tarjetas de 150px y como mucho 8 productos ("Ver todo" en el título).
   */
  movil?: "carrusel" | "fila3" | "grilla2" | "fila";
  /** Sin la etiqueta de categoría en las tarjetas (ej. las secciones por departamento del inicio). */
  sinCategoria?: boolean;
  className?: string;
};

/** Productos que se ven en el teléfono en "grilla2" (3 filas de 2). */
const EN_GRILLA_MOVIL = 6;
/** Productos de la fila deslizable del teléfono ("fila"). */
const EN_FILA_MOVIL = 8;

const claseFlecha =
  "hidden size-11 items-center justify-center rounded-chip border border-gris-borde bg-pico-blanco text-pico-azul shadow-tarjeta transition duration-200 hover:bg-pico-azul hover:text-pico-blanco motion-safe:hover:scale-110 motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:flex";

/** Fila horizontal de ProductCard con título, "Ver todo" y flechas (en móvil se desliza con el dedo). */
export default function CarruselProductos({ titulo, etiqueta, productos, href, movil = "carrusel", sinCategoria = false, className = "" }: Props) {
  const fila = useRef<HTMLUListElement>(null);

  const desplazar = (direccion: 1 | -1) => {
    const el = fila.current;
    if (!el) return;
    el.scrollBy({ left: direccion * el.clientWidth * 0.9, behavior: "smooth" });
  };

  if (productos.length === 0) return null;

  return (
    <section className={className} aria-label={titulo}>
      <TituloSeccion
        titulo={titulo}
        etiqueta={etiqueta}
        href={href}
        acciones={
          <>
            <button type="button" onClick={() => desplazar(-1)} className={claseFlecha} aria-label="Anteriores">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" onClick={() => desplazar(1)} className={claseFlecha} aria-label="Siguientes">
              <ChevronRight className="size-4" />
            </button>
          </>
        }
      />
      {/* overflow-x recorta también lo que sale por abajo: pb-10 deja lugar a la sombra de la tarjeta levantada
          (shadow-tarjeta-hover) y -mb-7 lo devuelve, así lo que sigue queda a la misma distancia (12px) que antes.
          overflow-y-hidden: sin él la fila también se desplaza en vertical y en el iPhone el dedo la arrastraba
          arriba y abajo; así solo va de lado y el gesto vertical mueve la página. */}
      {/* Teléfono, inicio compacto: fila de 3 mini o grilla de 2 (el carrusel de abajo es solo desde 768px). */}
      {movil === "fila" && (
        // Teléfono: fila deslizable de tarjetas de 150px que se detiene en cada una (scroll-snap). pb-3: lugar para la sombra.
        <ul className="sin-scrollbar -mx-[var(--margen-pagina)] flex snap-x snap-mandatory scroll-px-[var(--margen-pagina)] gap-2.5 overflow-x-auto overflow-y-hidden px-[var(--margen-pagina)] pt-1 pb-3 md:hidden">
          {productos.slice(0, EN_FILA_MOVIL).map((producto) => (
            <li key={producto.id} className="w-[150px] shrink-0 snap-start">
              <ProductCard producto={producto} sinCategoria={sinCategoria} className="h-full" />
            </li>
          ))}
        </ul>
      )}
      {(movil === "fila3" || movil === "grilla2") && (
        <ul className={`grid md:hidden ${movil === "fila3" ? "grid-cols-3 gap-2" : "grid-cols-2 gap-3"}`}>
          {productos.slice(0, movil === "fila3" ? 3 : EN_GRILLA_MOVIL).map((producto) => (
            <li key={producto.id}>
              <ProductCard producto={producto} mini={movil === "fila3"} sinCategoria={sinCategoria} />
            </li>
          ))}
        </ul>
      )}
      <ul
        ref={fila}
        // pt-2 con -mt-1: lugar para que la tarjeta suba 5px al pasar el mouse (sombra-flota-hover) sin cortarse arriba.
        className={`sin-scrollbar -mx-[var(--margen-pagina)] -mt-1 -mb-7 snap-x snap-mandatory scroll-px-[var(--margen-pagina)] gap-3 overflow-x-auto overflow-y-hidden px-[var(--margen-pagina)] pt-2 pb-10 md:mx-0 md:flex md:scroll-px-0 md:gap-4 md:px-0 ${
          movil === "carrusel" ? "flex" : "hidden"
        }`}
      >
        {productos.map((producto, i) => (
          <li
            key={producto.id}
            className="shrink-0 basis-[46%] snap-start md:basis-[calc((100%-2*1rem)/3)] lg:basis-[calc((100%-4*1rem)/5)] 2xl:basis-[calc((100%-5*1rem)/6)]"
          >
            <Revelar className="h-full" retraso={Math.min(i, 6) * 50}>
              <ProductCard producto={producto} sinCategoria={sinCategoria} />
            </Revelar>
          </li>
        ))}
      </ul>
    </section>
  );
}
