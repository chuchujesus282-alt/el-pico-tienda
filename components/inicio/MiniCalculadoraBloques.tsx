"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { bloques } from "@/lib/calculadoras/bloques";
import { CAMPOS_PARED } from "@/lib/calculadoras/campos";
import { PRESENTACION } from "@/lib/calculadoras/constantes";
import { opcionesIniciales } from "@/lib/calculadoras/registro";
import { numero } from "@/lib/calculadoras/util";

/** "4,5" o "4.5" → 4.5; vacío o inválido → 0. */
function leer(texto: string): number {
  const valor = Number.parseFloat(texto.replace(",", "."));
  return Number.isFinite(valor) && valor > 0 ? valor : 0;
}

// Alto por defecto: el de la calculadora completa (CAMPOS_PARED); el largo arranca con un ejemplo de 4 m.
const ALTO_DEFECTO = CAMPOS_PARED.find((c) => c.id === "alto")?.defecto ?? 2.5;
const LARGO_EJEMPLO = 4;
// Las opciones por defecto de la calculadora de bloques y cómo se llaman ("Arcilla", "15 cm"), para decirlas debajo.
const OPCIONES = opcionesIniciales(bloques);
const [TIPO, ESPESOR] = bloques.grupos.map((g) => g.opciones.find((o) => o.valor === OPCIONES[g.id])?.etiqueta ?? "");

/**
 * Mini calculadora de la franja del inicio (FranjaCalculadoras): largo y alto de la pared → bloques, sacos de cemento y
 * arena. Es la MISMA cuenta de /calculadoras/bloques (`bloques.calcular` con las opciones por defecto de esa
 * calculadora: arcilla de 15 cm), sin descontar puertas ni ventanas. "Ver el cálculo completo" lleva a esa calculadora.
 */
export default function MiniCalculadoraBloques() {
  const id = useId();
  const [largo, setLargo] = useState(numero(LARGO_EJEMPLO));
  const [alto, setAlto] = useState(numero(ALTO_DEFECTO));

  const medidas = { largo: leer(largo), alto: leer(alto) };
  const listo = medidas.largo > 0 && medidas.alto > 0;
  const resultado = listo ? bloques.calcular({ medidas, opciones: OPCIONES }) : null;
  const cantidad = (prueba: (material: string) => boolean) =>
    resultado?.materiales.find((m) => prueba(m.material))?.cantidad;

  const resultados = [
    { valor: cantidad((m) => m.startsWith("bloque-")), etiqueta: "bloques", rojo: true },
    { valor: cantidad((m) => m === "cemento"), etiqueta: `sacos de ${numero(PRESENTACION.sacoCementoKg)} kg`, rojo: false },
    { valor: cantidad((m) => m === "arena"), etiqueta: "m³ de arena", rojo: false },
  ];

  const claseCampo =
    "mt-1 h-10 w-full rounded-boton sm:h-11 border border-gris-borde bg-pico-blanco px-3 text-base font-semibold text-texto tabular-nums outline-none focus:border-pico-azul focus:ring-4 focus:ring-pico-azul/15";

  return (
    <div className="rounded-[20px] bg-pico-blanco p-3 text-texto sombra-flota sm:rounded-[20px] sm:p-5">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <label htmlFor={`${id}-largo`} className="text-sm font-semibold text-pico-azul">
          Largo (m)
          <input id={`${id}-largo`} inputMode="decimal" value={largo} onChange={(e) => setLargo(e.target.value)} className={claseCampo} />
        </label>
        <label htmlFor={`${id}-alto`} className="text-sm font-semibold text-pico-azul">
          Alto (m)
          <input id={`${id}-alto`} inputMode="decimal" value={alto} onChange={(e) => setAlto(e.target.value)} className={claseCampo} />
        </label>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 sm:mt-4" aria-live="polite">
        {resultados.map((r) => (
          <div key={r.etiqueta} className="flex flex-col-reverse rounded-[12px] bg-fondo-pagina px-1.5 py-2 text-center sm:px-2 sm:py-2.5">
            <dt className={`${plexMono.className} text-[10px] max-md:text-[11px] leading-tight text-gris-texto sm:text-[10.5px]`}>{r.etiqueta}</dt>
            <dd className={`text-xl leading-none font-bold tabular-nums sm:text-[28px] ${r.rojo ? "text-pico-rojo" : "text-pico-azul"}`}>
              {r.valor !== undefined ? numero(r.valor) : "—"}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[11px] text-gris-texto sm:text-[12px]">
        Bloque de {TIPO.toLowerCase()} de {ESPESOR}, con desperdicio incluido.
      </p>

      <Link
        href={`${RUTA_CALCULADORAS}/${bloques.slug}`}
        className="group mt-3 flex h-10 items-center sm:mt-4 sm:h-11 justify-center gap-1.5 rounded-boton bg-pico-rojo px-4 text-sm font-semibold text-pico-blanco shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] transition-colors hover:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
      >
        Ver el cálculo completo
        <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
      </Link>
    </div>
  );
}
