"use client";

import Link from "next/link";
import PuntoEstado from "@/components/horario/PuntoEstado";
import { useMinuto } from "@/components/horario/useMinuto";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { jornadaHoy } from "@/lib/jornada";
import { formatearTasa, useTasaBCV } from "./TasaBCV";

// Las dos piezas de la barra de estado (BarraEstado) que dependen del navegador: la hora y la tasa.

/**
 * "● Abierto ahora · cierra 5:00 p. m." (o "Cerrado ahora · abre …"): misma lógica que /horario (lib/jornada.ts →
 * lib/horario.ts), al minuto. Lleva a /horario. En el servidor reserva el lugar sin texto. En el teléfono, sin "ahora".
 */
export function EstadoBarra() {
  const ahora = useMinuto();
  const jornada = ahora ? jornadaHoy(ahora) : null;
  return (
    <Link href="/horario" className="flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap hover:text-pico-blanco">
      {jornada ? (
        <>
          <PuntoEstado abierta={jornada.abierta} tamano={8} />
          <span>
            {jornada.abierta ? "Abierto" : "Cerrado"}
            <span className="hidden sm:inline"> ahora</span> · {jornada.cambio}
          </span>
        </>
      ) : (
        <span className="invisible">Abierto ahora · cierra 0:00 p. m.</span>
      )}
    </Link>
  );
}

/**
 * "TASA BCV 932,09 Bs/$": la misma tasa de la píldora (useTasaBCV, una sola consulta para toda la página), con el
 * número en amarillo obra. Sin tasa, un guion. En el teléfono, sin la palabra "TASA BCV".
 */
export function TasaBarra() {
  const { tasa } = useTasaBCV();
  return (
    <span
      className={`${plexMono.className} whitespace-nowrap`}
      aria-label={tasa ? `Tasa BCV: ${formatearTasa(tasa.tasa)} bolívares por dólar` : "Tasa BCV no disponible"}
    >
      <span className="hidden sm:inline" aria-hidden>
        TASA BCV{" "}
      </span>
      <span className="text-amarillo-obra" aria-hidden>
        {tasa ? formatearTasa(tasa.tasa) : "—"}
      </span>
      <span aria-hidden> Bs/$</span>
    </span>
  );
}
