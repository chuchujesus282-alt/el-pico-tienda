import Image from "next/image";
import Link from "next/link";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import Contenedor from "@/components/ui/Contenedor";
import { EtiquetaPanel } from "@/components/ui/PanelPlano";
import type { EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import { obtenerCalculadora } from "@/lib/calculadoras/registro";
import MiniCalculadoraBloques from "./MiniCalculadoraBloques";

/** Las seis calculadoras de la grilla de fotos (slugs de lib/calculadoras/registro.ts); foto, nombre y ruta salen de ahí. */
const GRILLA = ["cabillas", "contrapiso", "ceramica", "drywall", "techo", "impermeabilizacion"];

// Cuadrícula de 28px en blanco al 4 % sobre el azul pico.
const CUADRICULA =
  "bg-pico-azul bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-pico-blanco)_4%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-pico-blanco)_4%,transparent)_1px,transparent_1px)] bg-[size:28px_28px]";

/**
 * Franja de calculadoras del inicio, a todo el ancho de la pantalla (app/page.tsx la pone entre dos Contenedores).
 * Izquierda: "03 / CALCULADORAS GRATIS", "¿Cuánto material / te hace falta?" y la mini calculadora de bloques.
 * Derecha: seis calculadoras con su foto (public/calculadoras/) en una grilla de 3×2. En el teléfono, una columna.
 * Reemplazó al banner animado de calculadoras (BannerCalculadorasInicio, borrado).
 */
export default function FranjaCalculadoras({ etiqueta }: { etiqueta?: EtiquetaSeccion }) {
  const calculadoras = GRILLA.flatMap((slug) => {
    const c = obtenerCalculadora(slug);
    return c?.imagen ? [{ slug: c.slug, titulo: c.titulo, imagen: c.imagen }] : [];
  });

  return (
    <section aria-labelledby="franja-calculadoras" className={`${CUADRICULA} py-10 text-pico-blanco md:py-14`}>
      <Contenedor className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
        <div>
          {etiqueta && <EtiquetaPanel numero={etiqueta.numero} texto={etiqueta.texto.toUpperCase()} />}
          <h2 id="franja-calculadoras" className="mt-4 text-[30px] leading-[1.08] font-bold sm:text-[38px] lg:text-[46px]">
            ¿Cuánto material
            <span className="block text-amarillo-obra">te hace falta?</span>
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-pico-blanco/80">
            Pon el largo y el alto de tu pared y te decimos cuántos bloques, sacos de cemento y arena llevar. Gratis y sin
            registrarte.
          </p>
          <div className="mt-6 max-w-md">
            <MiniCalculadoraBloques />
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {calculadoras.map((c) => (
            <li key={c.slug}>
              <Link
                href={`${RUTA_CALCULADORAS}/${c.slug}`}
                className="group marco-foto-chico zoom-foto relative flex h-[120px] items-end sm:h-[170px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pico-blanco"
              >
                <Image src={c.imagen} alt="" fill sizes="(min-width: 1024px) 18vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                <span
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pico-azul-oscuro/90 via-pico-azul-oscuro/30 to-transparent"
                  aria-hidden
                />
                <span className="relative p-3 text-[13px] leading-tight font-bold sm:text-sm">{c.titulo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Contenedor>
    </section>
  );
}
