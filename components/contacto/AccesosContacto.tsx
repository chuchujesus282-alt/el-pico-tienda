import Link from "next/link";
import type { ComponentType } from "react";
import { ArrowRight, Calculator, Clock, MapPin } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { HORARIO } from "@/lib/horario";
import { franjaCorta } from "@/lib/jornada";
import { partesDireccion } from "@/lib/tienda";

type Acceso = { href: string; titulo: string; detalle: string; Icono: ComponentType<{ className?: string }> };

// Textos sacados de los datos de siempre: la dirección de lib/tienda.ts y las horas de lib/horario.ts.
const { km, via } = partesDireccion();
const ACCESOS: Acceso[] = [
  { href: "/ubicanos", titulo: "Visítanos", detalle: `${km.charAt(0).toUpperCase()}${km.slice(1)} · ${via}`, Icono: MapPin },
  {
    href: "/horario",
    titulo: "Horario",
    detalle: `Lun–vie ${franjaCorta(HORARIO.semana.franja)} h · sáb ${franjaCorta(HORARIO["sabado-feriado"].franja)} h · dom ${franjaCorta(HORARIO.domingo.franja)} h`,
    Icono: Clock,
  },
  { href: RUTA_CALCULADORAS, titulo: "Calcula tu material", detalle: "Bloques, concreto, pintura y más", Icono: Calculator },
];

/**
 * Tres accesos rápidos de /contacto (enlaces de Next, sin recargar): tarjeta blanca translúcida con ícono, título,
 * detalle y flecha roja. Con mouse: se corre 4px, borde rojo, el cuadro del ícono se llena de rojo y la flecha avanza.
 */
export default function AccesosContacto() {
  return (
    // Tres filas iguales que llenan el alto de la columna (el del panel de al lado): quedan simétricos con él.
    <ul className="grid gap-3 md:grid-rows-3 md:gap-4">
      {ACCESOS.map(({ href, titulo, detalle, Icono }) => (
        <li key={href} className="min-h-0">
          <Link
            href={href}
            className="group flex h-full items-center gap-4 rounded-2xl border border-gris-borde bg-pico-blanco/85 px-[18px] py-4 backdrop-blur-[6px] transition duration-300 ease-(--curva-suave) hover:border-pico-rojo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:translate-x-1"
          >
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-xl bg-pico-azul-claro text-pico-azul transition-colors duration-300 group-hover:bg-pico-rojo group-hover:text-pico-blanco">
              <Icono className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] leading-tight font-bold text-pico-azul">{titulo}</span>
              <span className={`${plexMono.className} mt-1 block text-[11.5px] leading-snug text-gris-texto`}>{detalle}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-pico-rojo transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
