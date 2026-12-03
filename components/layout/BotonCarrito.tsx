"use client";

import { useEffect, useRef, useState } from "react";
import IconoCarrito from "@/components/icons/pico/IconoCarrito";
import BotonCarritoFlotante from "@/components/carrito/BotonCarritoFlotante";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import BotonSubir from "./BotonSubir";

export default function BotonCarrito() {
  const { cantidadTotal, abrir } = useCarrito();
  const boton = useRef<HTMLButtonElement>(null);
  const [enVista, setEnVista] = useState(true);

  // Cuando este botón sale de la pantalla (el cliente bajó), aparecen juntos el carrito flotante y la flecha para subir.
  useEffect(() => {
    const el = boton.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => setEnVista(entrada.isIntersecting));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={abrir}
        // Botón rojo con sombra roja (rediseño). En el teléfono, 38×36 en la fila compacta del header (abrir() lleva
        // a /carrito, como la pestaña de la barra inferior); desde 768px, con el texto "Carrito" desde 1024px.
        className="group grupo-icono flex h-9 w-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-boton bg-pico-rojo text-sm font-semibold text-pico-blanco shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] transition-colors duration-200 [--icono-acento:var(--color-pico-blanco)] hover:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-11 md:w-auto md:px-3 lg:px-4"
        aria-label={`Abrir carrito (${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"})`}
      >
        <span className="relative" data-destino-carrito>
          <IconoCarrito className="size-5 md:size-6" />
          {cantidadTotal > 0 && (
            // key: cada vez que cambia la cantidad, el contador vuelve a montarse y "late". Blanco con número rojo
            // (sobre el botón rojo).
            <span
              key={cantidadTotal}
              className="absolute -top-2.5 -right-3 flex min-w-5 items-center justify-center rounded-chip bg-pico-blanco px-1 text-[11px] leading-5 font-bold text-pico-rojo tabular-nums ring-2 ring-pico-rojo motion-safe:animate-latido"
            >
              <span className="numero-rodante">{cantidadTotal > 99 ? "99+" : cantidadTotal}</span>
            </span>
          )}
        </span>
        <span className="hidden lg:inline">Carrito</span>
      </button>
      <BotonSubir visible={!enVista} />
      <BotonCarritoFlotante visible={!enVista} />
    </>
  );
}
