import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Contenedor from "@/components/ui/Contenedor";
import { CUADRICULA_AZUL } from "@/components/ui/fondos";
import { EtiquetaPanel } from "@/components/ui/PanelPlano";
import type { EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import { obtenerCalculadora } from "@/lib/calculadoras/registro";
import { categorias } from "@/lib/categorias";
import MiniCalculadoraBloques from "./MiniCalculadoraBloques";
import { proyectosInicio } from "./contenidoInicio";

/** Calculadoras sueltas que acompañan a los proyectos (slugs de lib/calculadoras/registro.ts). */
const CALCULADORAS = ["cabillas", "contrapiso", "ceramica"];

type Tarjeta = { clave: string; href: string; imagen: string; titulo: string; detalle?: string; etiqueta?: string };

/**
 * "Proyectos" + "¿Cuánto material te hace falta?" del inicio, UNA sola sección (2026-12-07; antes eran dos y repetían
 * las calculadoras). Es el único bloque azul del inicio, de borde a borde (app/page.tsx la pone entre dos Contenedores).
 * Computadora: a la izquierda la etiqueta, el título y la mini calculadora de bloques; a la derecha una grilla de 3×2:
 * arriba los tres proyectos (`proyectosInicio`: foto de su calculadora, título y materiales) y abajo tres calculadoras;
 * debajo, "Ver todas las calculadoras". Teléfono: la mini calculadora arriba y las seis tarjetas en una fila que se
 * desliza, de 150px, con el título entero (sin cortarse). La fila se desliza DENTRO de su columna: la grilla es
 * `minmax(0,1fr)` y sus hijos `min-w-0` (sin eso, la fila de 6×150px estiraba la sección a ~950px y en el teléfono la
 * página se podía alejar con zoom).
 */
export default function FranjaCalculadoras({ etiqueta }: { etiqueta?: EtiquetaSeccion }) {
  const proyectos: Tarjeta[] = proyectosInicio.flatMap((p, i) => {
    const c = obtenerCalculadora(p.calculadora);
    if (!c?.imagen) return [];
    const categoria = categorias.find((x) => x.slug === p.categoria)?.nombre ?? p.categoria;
    return [
      {
        clave: c.slug,
        href: `${RUTA_CALCULADORAS}/${c.slug}`,
        imagen: c.imagen,
        titulo: p.titulo,
        detalle: p.materiales.join(" · "),
        etiqueta: `Proyecto ${String(i + 1).padStart(2, "0")} · ${categoria}`,
      },
    ];
  });
  const sueltas: Tarjeta[] = CALCULADORAS.flatMap((slug) => {
    const c = obtenerCalculadora(slug);
    return c?.imagen ? [{ clave: c.slug, href: `${RUTA_CALCULADORAS}/${c.slug}`, imagen: c.imagen, titulo: c.titulo }] : [];
  });

  return (
    <section aria-labelledby="franja-calculadoras" className={`${CUADRICULA_AZUL} py-6 text-pico-blanco sm:py-10 md:py-14`}>
      {/* Computadora (2026-12-08, simetría): la etiqueta arriba a todo el ancho; debajo, en la MISMA fila de la grilla,
          el título con la mini calculadora (izquierda) y las seis tarjetas (derecha): el título empieza a la altura de la
          primera fila de tarjetas y la mini calculadora termina a la altura del final de la segunda (las tarjetas se
          estiran 4:3 al alto de la columna izquierda). "Ver todas las calculadoras" va en su propia fila, debajo. Los dos
          envoltorios son `lg:contents`: en el teléfono todo sigue en el orden y la forma de antes. */}
      <Contenedor className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-x-12 lg:gap-y-0">
        <div className="min-w-0 lg:contents">
          {etiqueta && (
            <div className="lg:col-span-2 lg:mb-5">
              <EtiquetaPanel numero={etiqueta.numero} texto={etiqueta.texto.toUpperCase()} />
            </div>
          )}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col lg:justify-between lg:gap-6">
          <div>
          <h2 id="franja-calculadoras" className="mt-3 text-[24px] leading-[1.08] font-bold sm:mt-4 sm:text-[38px] lg:mt-0 lg:text-[46px]">
            ¿Cuánto material
            <span className="block text-rojo-claro">te hace falta?</span>
          </h2>
          <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-pico-blanco/80 sm:block">
            Elige tu proyecto o pon el largo y el alto de tu pared: te decimos cuántos bloques, sacos de cemento y arena
            llevar. Gratis y sin registrarte.
          </p>
          </div>
          <div className="mt-4 max-w-md sm:mt-6 lg:mt-0">
            <MiniCalculadoraBloques />
          </div>
          </div>
        </div>

        <div className="min-w-0 lg:contents">
          <ul className="sin-scrollbar -mx-[var(--margen-pagina)] flex snap-x snap-mandatory scroll-px-[var(--margen-pagina)] gap-2.5 overflow-x-auto px-[var(--margen-pagina)] pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:col-start-2 lg:row-start-2 lg:h-full lg:grid-rows-[4fr_3fr]">
            {[...proyectos, ...sueltas].map((t) => (
              <li key={t.clave} className="w-[150px] shrink-0 snap-start sm:w-auto lg:min-h-0">
                <Link
                  href={t.href}
                  className={`group marco-foto-chico zoom-foto relative flex h-[110px] flex-col justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pico-blanco ${
                    t.detalle ? "sm:h-[200px]" : "sm:h-[150px]"
                  } lg:h-full lg:min-h-[150px]`}
                >
                  <Image src={t.imagen} alt="" fill sizes="(min-width: 1024px) 18vw, (min-width: 640px) 33vw, 150px" className="object-cover" />
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pico-azul-oscuro/95 via-pico-azul-oscuro/45 to-transparent"
                    aria-hidden
                  />
                  {t.detalle && (
                    // Escuadra roja de 16px arriba a la izquierda: marca los proyectos.
                    <span className="pointer-events-none absolute top-2.5 left-2.5" aria-hidden>
                      <span className="absolute top-0 left-0 h-0.5 w-4 bg-rojo-claro" />
                      <span className="absolute top-0 left-0 h-4 w-0.5 bg-rojo-claro" />
                    </span>
                  )}
                  <span className="relative p-2.5 sm:p-3.5">
                    {t.etiqueta && (
                      <span className={`${plexMono.className} hidden text-[11px] leading-snug tracking-[0.12em] text-rojo-claro uppercase lg:block`}>
                        {t.etiqueta}
                      </span>
                    )}
                    {/* El título entero, en hasta 3 líneas: nada se corta. */}
                    <span className={`block leading-tight font-bold ${t.detalle ? "text-[14px] sm:text-[19px]" : "text-[13px] sm:text-sm"}`}>
                      {t.titulo}
                    </span>
                    {t.detalle && (
                      <span className={`${plexMono.className} mt-1 hidden text-[11px] leading-snug text-pico-blanco/80 sm:block`}>{t.detalle}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={RUTA_CALCULADORAS}
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 justify-self-start text-sm font-semibold text-rojo-claro lg:col-start-2 lg:row-start-3 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco"
          >
            Ver todas las calculadoras
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </Contenedor>
    </section>
  );
}
