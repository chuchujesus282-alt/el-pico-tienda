import Image from "next/image";
import Link from "next/link";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Contenedor from "@/components/ui/Contenedor";
import { CUADRICULA_AZUL } from "@/components/ui/fondos";
import { CALCULADORAS, obtenerCalculadora } from "@/lib/calculadoras/registro";

/** Los tres pasos, con el color de su número. */
const PASOS = [
  { texto: "Mide tu obra", numero: "bg-amarillo-obra text-pico-azul-oscuro" },
  { texto: "Ve el material", numero: "bg-pico-blanco text-pico-azul" },
  { texto: "Pide en un clic", numero: "bg-pico-rojo text-pico-blanco" },
];

/** Collage de la derecha: tres calculadoras con su foto, cada una girada y en su lugar. */
const COLLAGE = [
  { slug: "bloques", clase: "top-0 left-0 w-[58%] -rotate-[4deg]" },
  { slug: "concreto", clase: "top-6 right-0 w-[52%] rotate-[3deg]" },
  { slug: "pintura", clase: "bottom-0 left-[18%] w-[56%] -rotate-[1deg]" },
];

/**
 * Cabecera de /calculadoras, a todo el ancho: azul pico con cuadrícula de 28px. Izquierda: ruta, "Calcula tu proyecto /
 * antes de comprar." (58px desde 1024px), el texto y los tres pasos unidos por una línea punteada. Derecha (desde
 * 1024px): collage de tres fotos de calculadoras con marco blanco de 6px y la etiqueta "13 CALCULADORAS" (la cantidad
 * sale del registro). Las fotos son las de cada calculadora (public/calculadoras/).
 */
export default function CabeceraCalculadoras() {
  const fotos = COLLAGE.flatMap((f) => {
    const c = obtenerCalculadora(f.slug);
    return c?.imagen ? [{ ...f, imagen: c.imagen }] : [];
  });

  return (
    <section className={`${CUADRICULA_AZUL} pt-8 pb-16 text-pico-blanco md:pt-12 md:pb-20`}>
      <Contenedor className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <nav aria-label="Ruta" className={`${plexMono.className} max-md:hidden text-[11px] tracking-[0.16em] text-pico-blanco/60 uppercase`}>
            <Link href="/" className="hover:text-pico-blanco">
              Inicio
            </Link>
            <span aria-hidden> / </span>
            <span className="text-pico-blanco">Calculadoras</span>
          </nav>
          <h1 className="mt-0 text-[34px] md:mt-4 leading-[1.04] font-bold sm:text-[44px] lg:text-[58px]">
            Calcula tu proyecto
            <span className="block text-amarillo-obra">antes de comprar.</span>
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-pico-blanco/80 md:text-base">
            Elige tu trabajo, pon las medidas y te decimos cuánto material llevar. Gratis y sin registrarte.
          </p>
          {/* Los tres pasos, unidos por una línea punteada (en el teléfono, uno debajo del otro). */}
          <ol aria-label="Cómo funciona" className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            {PASOS.map((paso, i) => (
              <li key={paso.texto} className="flex items-center">
                {i > 0 && <span className="mx-2 hidden w-8 border-t-2 border-dotted border-pico-blanco/40 sm:block lg:w-10" aria-hidden />}
                <span className="flex h-10 items-center gap-2.5 rounded-chip bg-pico-blanco/10 pr-4 pl-1.5 text-sm font-semibold ring-1 ring-pico-blanco/15">
                  <span className={`flex size-7 items-center justify-center rounded-chip text-xs font-bold tabular-nums ${paso.numero}`} aria-hidden>
                    {i + 1}
                  </span>
                  {paso.texto}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Collage (solo desde 1024px). */}
        <div className="relative hidden h-[300px] lg:block" aria-hidden>
          {fotos.map((f) => (
            <div key={f.slug} className={`absolute aspect-[16/10] overflow-hidden rounded-[12px] border-[6px] border-pico-blanco bg-pico-blanco shadow-marco ${f.clase}`}>
              <Image src={f.imagen} alt="" fill sizes="320px" className="object-cover" />
            </div>
          ))}
          <span
            className={`${plexMono.className} absolute right-6 bottom-6 rotate-[-6deg] rounded-[6px] bg-amarillo-obra px-3 py-2 text-[13px] font-semibold tracking-[0.12em] text-pico-azul-oscuro shadow-[0_12px_24px_-10px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_70%,transparent)]`}
          >
            {CALCULADORAS.length} CALCULADORAS
          </span>
        </div>
      </Contenedor>
    </section>
  );
}
