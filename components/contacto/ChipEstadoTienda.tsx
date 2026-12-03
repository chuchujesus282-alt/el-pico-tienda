"use client";

import PuntoEstado from "@/components/horario/PuntoEstado";
import { useMinuto } from "@/components/horario/useMinuto";
import { duracion, jornadaHoy } from "@/lib/jornada";

/**
 * Chip del panel de /contacto: "ABIERTO · CIERRA EN 3 H 10 MIN" o "CERRADO · ABRE EN 12 H 52 MIN", con el punto que
 * late. Misma lógica que /horario (lib/jornada.ts → lib/horario.ts), al minuto. En el servidor reserva el lugar.
 */
export default function ChipEstadoTienda({ className = "" }: { className?: string }) {
  const ahora = useMinuto();
  const jornada = ahora ? jornadaHoy(ahora) : null;

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {jornada ? (
        <>
          <PuntoEstado abierta={jornada.abierta} tamano={8} />
          {jornada.abierta ? "Abierto · cierra" : "Cerrado · abre"} en {duracion(jornada.faltan)}
        </>
      ) : (
        <span className="invisible">Cerrado · abre en 00 h 00 min</span>
      )}
    </span>
  );
}
