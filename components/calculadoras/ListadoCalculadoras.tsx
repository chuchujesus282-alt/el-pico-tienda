"use client";

import { useState } from "react";
import { GRUPOS_CALCULADORAS } from "@/lib/calculadoras/registro";
import TarjetaCalculadora from "./TarjetaCalculadora";

const TODAS = "Todas";

/**
 * Listado de /calculadoras (rediseño): una barra blanca de pestañas montada 28px sobre la cabecera azul (Todas · Obra
 * gris · Pintura y acabados · Techos y exteriores, cada una con su cantidad; la activa en azul pico) y la grilla de
 * tarjetas (3 columnas desde 1024px, 2 por debajo). Grupos y calculadoras salen de lib/calculadoras/registro.ts: para
 * sumar una calculadora, ponla en su grupo allí y aparece aquí sola.
 */
export default function ListadoCalculadoras() {
  const [filtro, setFiltro] = useState(TODAS);
  const total = GRUPOS_CALCULADORAS.reduce((suma, g) => suma + g.calculadoras.length, 0);
  const pestanas = [{ titulo: TODAS, cantidad: total }, ...GRUPOS_CALCULADORAS.map((g) => ({ titulo: g.titulo, cantidad: g.calculadoras.length }))];
  const tarjetas = GRUPOS_CALCULADORAS.filter((g) => filtro === TODAS || g.titulo === filtro).flatMap((g) =>
    g.calculadoras.map((calculadora) => ({ calculadora, grupo: g.titulo })),
  );

  return (
    <>
      <div
        role="group"
        aria-label="Filtrar calculadoras por tipo de trabajo"
        className="sin-scrollbar relative z-10 -mt-7 flex gap-1.5 overflow-x-auto rounded-[20px] bg-pico-blanco p-1.5 sombra-flota"
      >
        {pestanas.map((p) => {
          const activa = filtro === p.titulo;
          return (
            <button
              key={p.titulo}
              type="button"
              onClick={() => setFiltro(p.titulo)}
              aria-pressed={activa}
              className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pico-azul ${
                activa ? "bg-pico-azul text-pico-blanco" : "text-pico-azul hover:bg-pico-azul-claro"
              }`}
            >
              {p.titulo}
              <span
                className={`rounded-chip px-1.5 text-[11px] leading-5 font-bold tabular-nums ${activa ? "bg-pico-blanco/20" : "bg-pico-azul-claro"}`}
              >
                {p.cantidad}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:gap-4 lg:grid-cols-3" aria-live="polite">
        {tarjetas.map(({ calculadora, grupo }, i) => (
          <li key={calculadora.slug}>
            <TarjetaCalculadora calculadora={calculadora} grupo={grupo} prioritaria={i < 2} />
          </li>
        ))}
      </ul>
    </>
  );
}
