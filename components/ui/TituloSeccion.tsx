import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Revelar from "./Revelar";

/** Etiqueta numerada sobre el título ("01 / PARA TI"): el número en rojo y el texto en gris. */
export type EtiquetaSeccion = { numero: string; texto: string };

type Props = {
  titulo: string;
  /** Etiqueta pequeña numerada encima del título (opcional). Sin ella, el título se ve como siempre. */
  etiqueta?: EtiquetaSeccion;
  /** Línea corta bajo el título, en gris (opcional). */
  subtitulo?: string;
  /** Enlace "Ver todo" a la derecha. Si no se pasa, no se muestra. */
  href?: string;
  textoEnlace?: string;
  /** Contenido extra a la derecha (ej. flechas de un carrusel). */
  acciones?: ReactNode;
  /** Usa "h1" cuando es el título principal de la página. */
  nivel?: "h1" | "h2";
  className?: string;
};

/** Título de sección con la marca roja del rebranding a la izquierda y "Ver todo" a la derecha. */
export default function TituloSeccion({
  titulo,
  etiqueta,
  subtitulo,
  href,
  textoEnlace = "Ver todo",
  acciones,
  nivel: Etiqueta = "h2",
  className = "",
}: Props) {
  return (
    // Al entrar en pantalla (Revelar), la barrita roja se dibuja primero y luego aparece el texto (globals.css).
    // titulo-seccion / titulo-etiqueta / titulo-texto: el inicio compacto del teléfono (.inicio-compacto en
    // globals.css) achica el margen, la etiqueta y el título con ellas. En las demás páginas no cambian nada.
    <Revelar className={`titulo-seccion ${subtitulo ? "mb-5 md:mb-6" : "mb-4"} ${className}`}>
      {/* La etiqueta va FUERA de la fila: así "Ver todo" y las flechas se centran con el título, como antes.
          pl-4 = ancho de la barrita roja (6px) + su separación (10px): queda sobre el texto del título. */}
      {etiqueta && (
        <p className={`${plexMono.className} titulo-etiqueta mb-1 pl-4 text-[11px] leading-none font-normal uppercase tracking-[.18em] text-gris-texto`}>
          <span className="text-pico-rojo">{etiqueta.numero}</span> / {etiqueta.texto}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          {/* Rótulo "Patio de obra" (2026-12-06): Big Shoulders 900, mayúsculas, interlineado .9. */}
          <Etiqueta className="flex items-center gap-2.5 font-rotulo text-[26px] leading-[0.9] font-black tracking-[0.01em] text-pico-azul uppercase md:text-[34px]">
            <span className="titulo-barra h-6 w-1.5 shrink-0 -skew-x-12 rounded-sm bg-pico-rojo md:h-8" aria-hidden />
            <span className="titulo-texto">{titulo}</span>
          </Etiqueta>
          {subtitulo && <p className="mt-1 pl-4 text-sm text-gris-texto">{subtitulo}</p>}
        </div>
        {(href || acciones) && (
          <div className="flex shrink-0 items-center gap-3">
            {href && (
              <Link
                href={href}
                className="group inline-flex items-center gap-1 text-sm font-semibold text-pico-rojo hover:underline"
              >
                {textoEnlace}
                <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
              </Link>
            )}
            {acciones}
          </div>
        )}
      </div>
    </Revelar>
  );
}
