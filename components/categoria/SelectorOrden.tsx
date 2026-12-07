"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { avisarNavegacion } from "@/components/layout/BarraNavegacion";
import type { OrdenProductos } from "@/types/catalogo";

type Props = {
  actual: OrdenProductos;
  /** Cada opción trae su enlace ya armado (con los filtros actuales). */
  opciones: { valor: OrdenProductos; etiqueta: string; href: string }[];
};

/** "Ordenar por": relevancia, precio menor, precio mayor, nombre. */
export default function SelectorOrden({ actual, opciones }: Props) {
  const router = useRouter();

  return (
    <label className="flex shrink-0 items-center rounded-[10px] bg-pico-blanco pl-3 text-[13px] text-pico-azul shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_8%,transparent)]">
      <span className="hidden sm:inline">Ordenar:</span>
      <span className="relative">
        <select
          value={actual}
          onChange={(e) => {
            const opcion = opciones.find((o) => o.valor === e.target.value);
            if (!opcion) return;
            avisarNavegacion();
            router.push(opcion.href, { scroll: false });
          }}
          aria-label="Ordenar por"
          className="h-10 cursor-pointer appearance-none rounded-[10px] max-md:h-11 bg-transparent pr-8 pl-1.5 font-bold text-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul max-sm:pl-0"
        >
          {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-pico-azul"
          aria-hidden
        />
      </span>
    </label>
  );
}
