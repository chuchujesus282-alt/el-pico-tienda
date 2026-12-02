"use client";

import { useTasaBCV } from "@/components/layout/TasaBCV";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { formatearBs } from "@/lib/formato";

/**
 * Precio en bolívares bajo el precio en dólares de la tarjeta ("Bs. 51.330,20"): el precio en USD por la tasa BCV
 * del header (useTasaBCV, la misma consulta). Mientras la tasa no carga, o si no hay, no se muestra nada.
 */
export default function PrecioBs({ usd, className = "" }: { usd: number; className?: string }) {
  const { tasa } = useTasaBCV();
  if (!tasa) return null;
  return (
    <span className={`${plexMono.className} block text-[11px] leading-4 text-gris-texto tabular-nums ${className}`}>
      {formatearBs(usd * tasa.tasa)}
    </span>
  );
}
