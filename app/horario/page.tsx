import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import HorarioEnVivo from "@/components/horario/HorarioEnVivo";
import PanelHorario from "@/components/horario/PanelHorario";
import Contenedor from "@/components/ui/Contenedor";
import { HORARIO, formatearFranja } from "@/lib/horario";
import { TIENDA } from "@/lib/tienda";

// Horario — responsable: persona A (rama `horario`). Las horas se cambian en lib/horario.ts.

export const metadata: Metadata = {
  title: "Horario",
  description: `Lunes a viernes ${formatearFranja(HORARIO.semana.franja)}; sábados y feriados ${formatearFranja(
    HORARIO["sabado-feriado"].franja,
  )}; domingos ${formatearFranja(HORARIO.domingo.franja)}.`,
};

const hhmm = (minutos: number) => `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

/** Horario en datos estructurados, para que Google lo muestre junto a la tienda. */
const datosEstructurados = {
  "@context": "https://schema.org",
  "@type": "HardwareStore",
  name: TIENDA.nombre,
  openingHoursSpecification: [
    { dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], franja: HORARIO.semana.franja },
    { dias: ["Saturday"], franja: HORARIO["sabado-feriado"].franja },
    { dias: ["Sunday"], franja: HORARIO.domingo.franja },
  ].map(({ dias, franja }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: dias,
    opens: hhmm(franja.abre),
    closes: hhmm(franja.cierra),
  })),
};

export default function PaginaHorario() {
  return (
    <>
      {/* Sin EncabezadoPagina (pedido de persona B): el título queda solo para lectores de pantalla. */}
      <h1 className="sr-only">Horario</h1>
    <Contenedor className="py-6 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-2xl space-y-6">
        {/* Panel visual de la jornada (regla de hoy y semana) encima de la tabla de siempre. */}
        <PanelHorario />
        <HorarioEnVivo />

        <Link href="/ubicanos" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-pico-rojo hover:underline">
          <MapPin className="size-4" aria-hidden />
          ¿Cómo llegar? Ver la ubicación
          <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </Contenedor>
    </>
  );
}
