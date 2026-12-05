"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { IconoCarritoPico } from "@/components/icons/IconosPico";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { direccionCorta } from "@/lib/tienda";
import { useCarrito } from "./ProveedorCarrito";
import ContenidoCarrito from "./ContenidoCarrito";

/**
 * Panel lateral del carrito, SOLO desde 768px (en el teléfono el carrito es la página `/carrito`, una pestaña de
 * la barra inferior). No cobra: arma el pedido y lo envía por WhatsApp.
 * Entra deslizándose desde la derecha; los productos aparecen en cascada cada vez que se abre.
 */
export default function PanelCarrito() {
  const { cantidadTotal, abierto, cerrar } = useCarrito();
  const botonCerrar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", alPresionar);
    botonCerrar.current?.focus();
    return () => {
      document.body.style.overflow = overflowPrevio;
      document.removeEventListener("keydown", alPresionar);
    };
  }, [abierto, cerrar]);

  return (
    <div className={`fixed inset-0 z-50 max-md:hidden ${abierto ? "" : "pointer-events-none"}`} inert={!abierto}>
      <div
        className={`absolute inset-0 bg-pico-azul-oscuro/55 backdrop-blur-[2px] transition-opacity duration-300 ${
          abierto ? "opacity-100" : "opacity-0"
        }`}
        onClick={cerrar}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-carrito"
        className={`absolute top-0 right-0 flex h-full w-full max-w-[420px] flex-col overflow-hidden bg-campo shadow-tarjeta-hover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-l-banner ${
          abierto ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Cabecera blanca (rediseño del 2026-12-05): carrito en un cuadrito amarillo claro, "Mi carrito", la cantidad y
            la ✕ en un cuadrito gris. Debajo, en verde, la dirección de retiro. */}
        <div className="bg-pico-blanco">
          <div className="flex items-center gap-3 px-[18px] pt-[18px] pb-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-amarillo-claro">
              <IconoCarritoPico className="size-6" />
            </span>
            <div className="min-w-0">
              <h2 id="titulo-carrito" className="text-xl leading-tight font-bold text-pico-azul">
                Mi carrito
              </h2>
              {cantidadTotal > 0 && (
                <p key={cantidadTotal} className={`${plexMono.className} text-[11px] tracking-[0.06em] text-gris-azulado motion-safe:animate-aparecer`}>
                  {cantidadTotal} {cantidadTotal === 1 ? "artículo" : "artículos"}
                </p>
              )}
            </div>
            <button
              ref={botonCerrar}
              type="button"
              onClick={cerrar}
              className="group ml-auto grid size-10 cursor-pointer place-items-center rounded-[12px] bg-campo text-pico-azul transition-colors hover:bg-campo-borde focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
              aria-label="Cerrar carrito"
            >
              <X className="size-[18px] transition-transform duration-300 motion-safe:group-hover:rotate-90" strokeWidth={2.2} />
            </button>
          </div>
          <p className="flex items-center gap-2 border-b border-gris-borde/70 px-[18px] pb-3.5 text-[12.5px] font-semibold text-estado-abierto">
            <span className="size-[7px] shrink-0 rounded-full bg-estado-abierto-claro shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-estado-abierto-claro)_20%,transparent)]" aria-hidden />
            Retira en tienda · {direccionCorta()}
          </p>
        </div>
        {/* La clave cambia al abrir: así la cascada de entrada se repite cada vez. */}
        <ContenidoCarrito modo="panel" alCerrar={cerrar} claveCascada={abierto ? "abierto" : "cerrado"} />
      </aside>
    </div>
  );
}
