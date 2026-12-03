import Image from "next/image";
import Link from "next/link";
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
const FRANJAS = ["bg-amarillo-obra", "bg-pico-rojo", "bg-pico-azul"];

/** Código de anaquel de cada etiqueta: la fila (A, B…) de 5 y su lugar ("ANAQUEL A-01" … "B-05"). */
function anaquel(i: number): string {
  return `Anaquel ${String.fromCharCode(65 + Math.floor(i / 5))}-${String((i % 5) + 1).padStart(2, "0")}`;
}

/** Corta la lista en filas de `n`. */
function filas<T>(lista: T[], n: number): T[][] {
  return Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));
}

// Código de barras pequeño, solo decorativo: barras finas y gruesas del color del texto.
const CODIGO_BARRAS =
  "bg-[repeating-linear-gradient(90deg,var(--color-texto)_0_1px,transparent_1px_3px,var(--color-texto)_3px_5px,transparent_5px_6px,var(--color-texto)_6px_7px,transparent_7px_9px)]";

function Etiqueta({ marca, i }: { marca: Marca; i: number }) {
  return (
    <li className="min-w-0">
      {/* Lleva a los productos de la marca: la búsqueda de siempre (el índice busca también por marca). */}
      <Link
        href={`/buscar?q=${encodeURIComponent(marca.nombre)}`}
        aria-label={`Ver productos ${marca.nombre}`}
        className="flex h-full flex-col overflow-hidden rounded-[14px] bg-pico-blanco sombra-flota transition-[transform,box-shadow] duration-300 ease-(--ease-flota) hover:shadow-flota-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:-translate-y-[5px] motion-safe:hover:-rotate-[1.2deg]"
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
          <span className={`${plexMono.className} truncate text-[9.5px] leading-none tracking-[0.08em] text-gris-texto uppercase`}>{anaquel(i)}</span>
          <span className={`hidden h-3.5 w-10 shrink-0 opacity-70 sm:block ${CODIGO_BARRAS}`} aria-hidden />
        </span>
      </Link>
    </li>
  );
}

/** La repisa en la que se "apoyan" las etiquetas de una fila. */
function Repisa() {
  return (
    <div
      className="-mx-2 h-4 rounded-[4px] bg-gradient-to-b from-repisa-claro to-repisa-oscuro shadow-[0_12px_16px_-10px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent)] sm:-mx-4"
      aria-hidden
    />
  );
}

/**
 * "Marcas en repisa" del inicio, de borde a borde (app/page.tsx la pone entre Contenedores, después de la franja de
 * calculadoras): las marcas como etiquetas de anaquel apoyadas sobre repisas. Filas de 5 (de 3 en el teléfono), cada
 * una sobre su repisa. Cada etiqueta lleva a la búsqueda de esa marca. Reemplazó a la cinta CarruselMarcas (borrada).
 */
export default function MarcasRepisa({ titulo, etiqueta, marcas }: Props) {
  if (marcas.length === 0) return null;
  const conIndice = marcas.map((marca, i) => ({ marca, i }));

  // Dos versiones de las filas (de 3 y de 5): solo se ve una según el ancho (la otra está oculta, también para los
  // lectores de pantalla).
  const estante = (n: number, clase: string) => (
    <div className={`space-y-8 ${clase}`}>
      {filas(conIndice, n).map((fila) => (
        <div key={fila[0].i}>
          <ul className={`grid gap-3 sm:gap-5 ${n === 3 ? "grid-cols-3" : "grid-cols-5"}`}>
            {fila.map(({ marca, i }) => (
              <Etiqueta key={marca.nombre} marca={marca} i={i} />
            ))}
          </ul>
          <Repisa />
        </div>
      ))}
    </div>
  );

  return (
    <section className="bg-gradient-to-b from-pico-azul-claro to-repisa-fondo py-10 md:py-14">
      <Contenedor>
        <TituloSeccion titulo={titulo} etiqueta={etiqueta} />
        {estante(3, "md:hidden")}
        {estante(5, "hidden md:block")}
      </Contenedor>
    </section>
  );
}
