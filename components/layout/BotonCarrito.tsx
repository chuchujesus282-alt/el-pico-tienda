"use client";

import { useEffect, useRef, useState } from "react";
import { IconoCarritoLinea } from "@/components/icons/IconosCabecera";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import BotonCarritoFlotante from "@/components/carrito/BotonCarritoFlotante";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import BotonSubir from "./BotonSubir";

export default function BotonCarrito() {
  const { cantidadTotal, total, abrir } = useCarrito();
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
        // Botón rojo con sombra roja. En el teléfono (2026-12-07), 40px de alto: el carrito, la burbuja amarilla con la
        // cantidad y el total en $, en la fila compacta del header (abrir() lleva a /carrito,
        // como la pestaña de la barra inferior). Desde 768px (rediseño del 2026-12-04): el carrito en un cuadrito blanco
        // translúcido con la burbuja amarilla de la cantidad y, desde 1024px, "CARRITO" y el total real en $.
        className="group flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-pico-rojo px-3 max-md:min-w-11 md:gap-2.5 text-pico-blanco shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] transition-colors duration-200 hover:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-[50px] md:w-auto md:rounded-[14px] md:py-2 md:pr-2 md:pl-2 lg:pr-3.5 lg:pl-2.5"
        aria-label={`Abrir carrito (${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"})`}
      >
        <span className="relative grid place-items-center md:size-[34px] md:rounded-[10px] md:bg-pico-blanco/15" data-destino-carrito>
          <IconoCarritoLinea className="size-5 md:size-[22px]" />
          {cantidadTotal > 0 && (
            // key: cada vez que cambia la cantidad, la burbuja vuelve a montarse y "late". Amarilla con número azul.
            <span
              key={cantidadTotal}
              // Fuera del ícono, en su esquina de arriba a la derecha, con un borde del color del botón: no tapa el
              // carrito (2026-12-06).
              className={`${plexMono.className} absolute -top-3 -right-3.5 hidden h-[19px] md:flex min-w-[19px] items-center justify-center rounded-chip border-2 border-pico-rojo bg-amarillo-obra px-1 text-[10px] max-md:text-[11px] leading-none font-semibold text-pico-azul-oscuro tabular-nums motion-safe:animate-latido md:-top-2.5 md:-right-2.5`}
            >
              <span className="numero-rodante">{cantidadTotal > 99 ? "99+" : cantidadTotal}</span>
            </span>
          )}
        </span>
        {/* Teléfono: burbuja y total al lado del ícono (no encima). */}
        {cantidadTotal > 0 && (
          <span key={cantidadTotal} className="grid h-5 min-w-5 place-items-center rounded-full bg-amarillo-obra px-1 text-xs leading-none font-bold text-pico-azul-oscuro tabular-nums motion-safe:animate-latido md:hidden" aria-hidden>
            {cantidadTotal > 99 ? "99+" : cantidadTotal}
          </span>
        )}
        <Precio valor={total} className="text-[15px]! leading-none font-bold text-pico-blanco! tabular-nums md:hidden" />
        <span className="hidden text-left lg:block" aria-hidden>
          <span className={`${plexMono.className} block text-[9.5px] max-md:text-[11px] leading-none tracking-[0.12em] opacity-80`}>CARRITO</span>
          <Precio valor={total} className="mt-[3px] block text-[15px]! leading-none text-pico-blanco! tabular-nums" />
        </span>
      </button>
      {/* La flecha para subir decide sola cuándo salir (según cuánto se bajó). */}
      <BotonSubir />
      <BotonCarritoFlotante visible={!enVista} />
    </>
  );
}
