"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Contenedor from "@/components/ui/Contenedor";
import TituloSeccion, { type EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import type { Marca } from "./contenidoInicio";

type Props = {
  titulo: string;
  etiqueta?: EtiquetaSeccion;
  /** La lista de siempre (marcasInicio de contenidoInicio.ts). */
  marcas: Marca[];
};

// Franja de color de arriba de cada etiqueta, alternando (clases completas para que Tailwind las genere).
const FRANJAS = ["bg-pico-rojo", "bg-pico-azul", "bg-pico-azul-oscuro"];

/** Código de anaquel de cada etiqueta: la fila (A, B…) de 5 y su lugar ("ANAQUEL A-01" … "B-05"). */
function anaquel(i: number): string {
  return `Anaquel ${String.fromCharCode(65 + Math.floor(i / 5))}-${String((i % 5) + 1).padStart(2, "0")}`;
}

// Código de barras pequeño, solo decorativo: barras finas y gruesas del color del texto.
const CODIGO_BARRAS =
  "bg-[repeating-linear-gradient(90deg,var(--color-texto)_0_1px,transparent_1px_3px,var(--color-texto)_3px_5px,transparent_5px_6px,var(--color-texto)_6px_7px,transparent_7px_9px)]";

/** Una etiqueta de anaquel. */
function Etiqueta({ marca, i }: { marca: Marca; i: number }) {
  return (
    <li className="w-40 shrink-0 snap-start sm:w-52">
      {/* Lleva a los productos de la marca: la búsqueda de siempre (el índice busca también por marca). */}
      <Link
        href={`/buscar?q=${encodeURIComponent(marca.nombre)}`}
        aria-label={`Ver productos ${marca.nombre}`}
        className="flex h-full flex-col overflow-hidden rounded-[12px] bg-pico-blanco sombra-flota transition-[transform,box-shadow] duration-300 ease-(--ease-flota) hover:shadow-flota-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:-translate-y-[5px] motion-safe:hover:-rotate-[1.2deg]"
      >
        <span className={`h-[5px] shrink-0 ${FRANJAS[i % FRANJAS.length]}`} aria-hidden />
        <span className="relative mx-3 my-3 h-12 sm:mx-4 sm:my-4 sm:h-14">
          {marca.logo ? (
            <Image src={marca.logo} alt={marca.nombre} fill sizes="(min-width: 768px) 180px, 30vw" className="object-contain" />
          ) : (
            <span className="flex h-full items-center justify-center text-center text-sm font-bold text-pico-azul">{marca.nombre}</span>
          )}
        </span>
        <span className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-gris-borde px-2.5 py-2 sm:px-3">
          <span className={`${plexMono.className} truncate text-[9.5px] max-md:text-[11px] leading-none tracking-[0.08em] text-gris-texto uppercase`}>{anaquel(i)}</span>
          <span className={`hidden h-3.5 w-10 shrink-0 opacity-70 sm:block ${CODIGO_BARRAS}`} aria-hidden />
        </span>
      </Link>
    </li>
  );
}

const claseFlecha =
  "flex size-11 cursor-pointer items-center justify-center rounded-chip border border-gris-borde bg-pico-blanco text-pico-azul shadow-tarjeta transition duration-200 hover:bg-pico-azul hover:text-pico-blanco disabled:cursor-default disabled:opacity-40 disabled:hover:bg-pico-blanco disabled:hover:text-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul";

/**
 * "Marcas que encuentras aquí" del inicio (2026-12-07): sobre el fondo de la página, como las demás secciones (sin la
 * franja gris azulada ni la repisa), y en una fila QUIETA que empieza alineada con el contenedor (antes era una cinta
 * que avanzaba sola y cortaba tarjetas a la izquierda). Si no caben todas, flechas a la derecha del título (y se
 * desliza con el dedo o la rueda). Cada etiqueta lleva a la búsqueda de esa marca.
 */
export default function MarcasRepisa({ titulo, etiqueta, marcas }: Props) {
  const fila = useRef<HTMLUListElement>(null);
  const [desborda, setDesborda] = useState(false);
  const [lugar, setLugar] = useState<"inicio" | "medio" | "fin">("inicio");

  useEffect(() => {
    const el = fila.current;
    if (!el) return;
    const medir = () => {
      setDesborda(el.scrollWidth > el.clientWidth + 2);
      setLugar(el.scrollLeft <= 2 ? "inicio" : el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 ? "fin" : "medio");
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    el.addEventListener("scroll", medir, { passive: true });
    return () => {
      observador.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, []);

  if (marcas.length === 0) return null;

  const desplazar = (direccion: 1 | -1) => fila.current?.scrollBy({ left: direccion * fila.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <Contenedor>
        <TituloSeccion
          titulo={titulo}
          etiqueta={etiqueta}
          acciones={
            desborda ? (
              <>
                <button type="button" onClick={() => desplazar(-1)} disabled={lugar === "inicio"} className={claseFlecha} aria-label="Marcas anteriores">
                  <ChevronLeft className="size-4" />
                </button>
                <button type="button" onClick={() => desplazar(1)} disabled={lugar === "fin"} className={claseFlecha} aria-label="Más marcas">
                  <ChevronRight className="size-4" />
                </button>
              </>
            ) : undefined
          }
        />
        {/* pt/pb: lugar para que la etiqueta suba y gire al pasar el mouse sin cortarse (la fila recorta). */}
        <ul ref={fila} className="sin-scrollbar flex snap-x gap-3 overflow-x-auto pt-1 pb-4 sm:gap-4 md:pt-2">
          {marcas.map((marca, i) => (
            <Etiqueta key={marca.nombre} marca={marca} i={i} />
          ))}
        </ul>
      </Contenedor>
    </section>
  );
}