import type { ReactNode } from "react";
import CheckDibujado from "@/components/icons/pico/CheckDibujado";

type Props = {
  tipo: "radio" | "checkbox";
  nombre: string;
  valor: string;
  marcada: boolean;
  alCambiar: () => void;
  /** Logo de 30px (LogosPedido.tsx): va dentro de un cuadrito gris claro de 46px. */
  icono?: ReactNode;
  titulo: string;
  detalle?: ReactNode;
  className?: string;
};

/**
 * Opción seleccionable en forma de tarjeta (rediseño del 2026-12-05): el logo en su cuadrito, el título, un texto
 * pequeño y un círculo a la derecha. Elegida: borde azul pico, halo suave, el cuadrito del logo en amarillo claro y el
 * círculo amarillo con ✓. El input real (radio o checkbox) sigue ahí para el teclado y los lectores de pantalla.
 */
export default function Opcion({ tipo, nombre, valor, marcada, alCambiar, icono, titulo, detalle, className = "" }: Props) {
  return (
    <label
      className={`group relative flex h-full min-h-[70px] cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] bg-pico-blanco px-3.5 py-3 transition duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pico-azul/60 motion-safe:hover:-translate-y-px ${
        marcada
          ? "border-pico-azul shadow-[0_0_0_3px_var(--color-pico-azul-claro),0_12px_22px_-16px_color-mix(in_srgb,var(--color-pico-azul)_60%,transparent)]"
          : "border-gris-borde hover:border-campo-borde"
      } ${className}`}
    >
      <input type={tipo} name={nombre} value={valor} checked={marcada} onChange={alCambiar} className="peer sr-only" />
      {icono && (
        <span
          className={`grid size-[46px] shrink-0 place-items-center rounded-[13px] transition-colors duration-200 ${marcada ? "bg-amarillo-claro" : "bg-campo"}`}
          aria-hidden
        >
          {icono}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <b className="block text-[15px] leading-tight font-bold text-pico-azul">{titulo}</b>
        {detalle && <small className="mt-0.5 block text-xs leading-snug text-gris-azulado">{detalle}</small>}
      </span>
      <span
        className={`grid size-[22px] shrink-0 place-items-center border-[1.5px] transition-colors duration-200 ${
          tipo === "radio" ? "rounded-full" : "rounded-md"
        } ${marcada ? "border-amarillo-obra bg-amarillo-obra text-pico-azul-oscuro" : "border-campo-borde bg-pico-blanco"}`}
        aria-hidden
      >
        {marcada && <CheckDibujado className="size-3" grosor={3.4} />}
      </span>
    </label>
  );
}
