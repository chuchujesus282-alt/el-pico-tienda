import Image from "next/image";
import Link from "next/link";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import Contenedor from "@/components/ui/Contenedor";
import { CUADRICULA_AZUL } from "@/components/ui/fondos";
import { EtiquetaPanel } from "@/components/ui/PanelPlano";
import type { EtiquetaSeccion } from "@/components/ui/TituloSeccion";
import { obtenerCalculadora } from "@/lib/calculadoras/registro";
import MiniCalculadoraBloques from "./MiniCalculadoraBloques";

/** Las seis calculadoras de la grilla de fotos (slugs de lib/calculadoras/registro.ts); foto, nombre y ruta salen de ahí. */
const GRILLA = ["cabillas", "contrapiso", "ceramica", "drywall", "techo", "impermeabilizacion"];


/**
 * Franja de calculadoras del inicio, a todo el ancho de la pantalla (app/page.tsx la pone entre dos Contenedores).
 * Izquierda: "03 / CALCULADORAS GRATIS", "¿Cuánto material / te hace falta?" y la mini calculadora de bloques.
 * Derecha: seis calculadoras con su foto (public/calculadoras/) en una grilla de 3×2. En el teléfono, todo debajo y
 * compacto: sin el párrafo y las seis fotos en una fila que se desliza.
 * Reemplazó al banner animado de calculadoras (BannerCalculadorasInicio, borrado).
 */
export default function FranjaCalculadoras({ etiqueta }: { etiqueta?: EtiquetaSeccion }) {
  const calculadoras = GRILLA.flatMap((slug) => {
    const c = obtenerCalculadora(slug);
    return c?.imagen ? [{ slug: c.slug, titulo: c.titulo, imagen: c.imagen }] : [];
  });

  return (
    // Teléfono (bajo 640px): compacta (pedido de persona B: medía ~900px): sin el párrafo, la mini calculadora más
    // chica y las seis calculadoras en una fila de fotos pequeñas que se desliza de lado.
    <section aria-labelledby="franja-calculadoras" className={`${CUADRICULA_AZUL} py-6 text-pico-blanco sm:py-10 md:py-14`}>
      <Contenedor className="grid gap-5 sm:gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
        <div>
          {etiqueta && <EtiquetaPanel numero={etiqueta.numero} texto={etiqueta.texto.toUpperCase()} />}
          <h2 id="franja-calculadoras" className="mt-3 text-[24px] leading-[1.08] font-bold sm:mt-4 sm:text-[38px] lg:text-[46px]">
            ¿Cuánto material
            <span className="block text-amarillo-obra">te hace falta?</span>
          </h2>
          <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-pico-blanco/80 sm:block">
            Pon el largo y el alto de tu pared y te decimos cuántos bloques, sacos de cemento y arena llevar. Gratis y sin
            registrarte.
          </p>
          <div className="mt-4 max-w-md sm:mt-6">
            <MiniCalculadoraBloques />
          </div>
        </div>

        <ul className="-mx-[var(--margen-pagina)] flex snap-x gap-2.5 overflow-x-auto px-[var(--margen-pagina)] pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
          {calculadoras.map((c) => (
            <li key={c.slug} className="w-[132px] shrink-0 snap-start sm:w-auto">
              <Link
                href={`${RUTA_CALCULADORAS}/${c.slug}`}
                className="group marco-foto-chico zoom-foto relative flex h-[88px] items-end sm:h-[170px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pico-blanco"
              >
                <Image src={c.imagen} alt="" fill sizes="(min-width: 1024px) 18vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
                <span
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-pico-azul-oscuro/90 via-pico-azul-oscuro/30 to-transparent"
                  aria-hidden
                />
                <span className="relative p-2 text-[12px] leading-tight font-bold sm:p-3 sm:text-sm">{c.titulo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Contenedor>
    </section>
  );
}
