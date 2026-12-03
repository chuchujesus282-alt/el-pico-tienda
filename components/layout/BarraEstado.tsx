import Link from "next/link";
import Contenedor from "@/components/ui/Contenedor";
import { direccionCorta } from "@/lib/tienda";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";
import { EstadoBarra, TasaBarra } from "./BarraEstadoVivo";

/**
 * Barra delgada encima del header (azul pico oscuro, 12.5px, blanco al 80 %): a la izquierda si la tienda está
 * abierta (→ /horario) y la dirección corta (→ /ubicanos, oculta en el teléfono); a la derecha la tasa BCV y
 * "WhatsApp →" (el mismo enlace del pie de página; oculto bajo 640px, donde no cabe). Todo sale de los datos de
 * siempre: lib/horario.ts, lib/tienda.ts, la tasa del header y lib/whatsapp.ts. No es fija: se va con la página.
 */
export default function BarraEstado() {
  return (
    <div className="bg-pico-azul-oscuro text-[12.5px] text-pico-blanco/80">
      <Contenedor className="flex h-8 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <EstadoBarra />
          <Link href="/ubicanos" className="hidden truncate hover:text-pico-blanco md:inline">
            <span className="mr-4 text-pico-blanco/30" aria-hidden>
              |
            </span>
            {direccionCorta()}
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <TasaBarra />
          <a
            href={enlaceWhatsApp(MENSAJE_CONSULTA)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-semibold whitespace-nowrap text-whatsapp hover:underline sm:inline"
          >
            WhatsApp →
          </a>
        </div>
      </Contenedor>
    </div>
  );
}
