import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import PanelPlano, { EtiquetaPanel } from "@/components/ui/PanelPlano";
import ChipEstadoTienda from "./ChipEstadoTienda";
import styles from "./PanelContacto.module.css";

/** Chip de texto técnico sobre el panel: IBM Plex Mono 11px, fondo blanco al 8 %, en mayúsculas. */
const claseChip = `${plexMono.className} rounded-chip bg-pico-blanco/8 px-3 py-1.5 text-[11px] leading-none uppercase`;

/**
 * Panel principal de /contacto (sobre PanelPlano): título, frase, botón grande de WhatsApp y dos chips (estado de la
 * tienda y "Respuesta en minutos"). `whatsapp` es el enlace de siempre (enlaceWhatsApp de lib/whatsapp.ts).
 */
export default function PanelContacto({ whatsapp }: { whatsapp: string }) {
  return (
    <PanelPlano aria-labelledby="contacto-directo" className="h-full">
      <EtiquetaPanel numero="01" texto="CONTACTO DIRECTO" />
      {/* 38px desde 640px; en el teléfono, 30px para que quepa en dos líneas sin apretar. */}
      <h2 id="contacto-directo" className="mt-4 text-[30px] leading-[1.1] font-bold text-balance sm:text-[38px]">
        Hablemos de tu obra
      </h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-pico-blanco/85">
        Mándanos la lista de materiales o una foto de lo que necesitas y te confirmamos disponibilidad y precio.
      </p>

      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${styles.whatsapp} mt-6 w-full sm:w-auto`}>
        <LogoWhatsApp className="relative size-6" blanco />
        <span className="relative">Escríbenos por WhatsApp</span>
      </a>

      <div className="mt-5 flex flex-wrap gap-2">
        <ChipEstadoTienda className={claseChip} />
        <span className={claseChip}>Respuesta en minutos</span>
      </div>
    </PanelPlano>
  );
}
