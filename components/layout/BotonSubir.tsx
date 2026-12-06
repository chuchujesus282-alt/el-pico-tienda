"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";

const sinSuscripcion = () => () => {};

/**
 * Flecha para volver al principio (rediseño del 2026-12-06). Antes aparecía cuando el carrito del header salía de la
 * pantalla, pero desde que el header queda fijo arriba eso nunca pasaba y la flecha no se veía. Ahora sale sola cuando
 * se bajó más de una pantalla y media, y se va al volver arriba.
 * Discreta: un círculo blanco translúcido de 44px (40px en el teléfono) con la flecha azul, abajo a la derecha; al
 * pasar el mouse se pone azul. En el teléfono va encima de la barra inferior, salvo en las páginas que ya tienen una
 * barra fija abajo (producto, carrito, finalizar pedido y cada calculadora), para no taparla. Se oculta con el panel
 * del carrito abierto.
 */
const CON_BARRA_FIJA_MOVIL = /^\/(producto\/|carrito|finalizar-pedido|calculadoras\/.)/;

export default function BotonSubir() {
  const { abierto } = useCarrito();
  const ruta = usePathname();
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const [abajo, setAbajo] = useState(false);

  useEffect(() => {
    let cuadro = 0;
    const medir = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => setAbajo(window.scrollY > window.innerHeight * 1.5));
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  if (!montado) return null;

  const mostrar = abajo && !abierto;
  const ocultarEnMovil = !!ruta && CON_BARRA_FIJA_MOVIL.test(ruta);

  const subir = () => {
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
  };

  // Portal al <body>: así "fixed" no queda encerrado en un contenedor con animación.
  return createPortal(
    <button
      type="button"
      onClick={subir}
      inert={!mostrar}
      aria-label="Volver al principio de la página"
      className={`group fixed right-4 bottom-[calc(var(--alto-barra-inferior)+1rem+var(--seguro-inferior))] z-40 grid size-10 cursor-pointer place-items-center rounded-full bg-pico-blanco/90 text-pico-azul shadow-[0_10px_24px_-12px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_55%,transparent)] ring-1 ring-pico-azul/10 backdrop-blur-sm transition duration-300 hover:bg-pico-azul hover:text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:right-6 md:bottom-6 md:size-11 ${
        ocultarEnMovil ? "max-md:hidden" : ""
      } ${mostrar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0 motion-reduce:translate-y-0"}`}
    >
      <ArrowUp
        className="size-[18px] transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 md:size-5"
        strokeWidth={2.4}
        aria-hidden
      />
    </button>,
    document.body,
  );
}
