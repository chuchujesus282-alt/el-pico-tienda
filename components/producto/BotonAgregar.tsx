"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { volarAlCarrito } from "@/components/carrito/volarAlCarrito";
import type { Producto } from "@/types/catalogo";

const MS_AGREGADO = 1400;

/**
 * "Agregar" de la tarjeta, junto al precio (rediseño): cuadrado rojo de 46px (32px en el teléfono) con "+" y sombra
 * roja. Al tocarlo pasa a azul pico con ✓ un instante (estado `agregado`; el carrito es el de siempre, `agregar()`).
 * Va encima del enlace que cubre la tarjeta (relative z-10).
 */
export default function BotonAgregar({ producto, mini = false }: { producto: Producto; /** 28px (tarjeta mini del teléfono). */ mini?: boolean }) {
  const { agregar } = useCarrito();
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    if (!agregado) return;
    const t = setTimeout(() => setAgregado(false), MS_AGREGADO);
    return () => clearTimeout(t);
  }, [agregado]);

  return (
    <button
      type="button"
      onClick={(e) => {
        // La foto de la tarjeta vuela en arco hasta el carrito; el contador sube con su número rodando.
        volarAlCarrito(e.currentTarget.closest("article"));
        agregar(producto);
        setAgregado(true);
      }}
      aria-label={agregado ? `${producto.nombre} agregado al carrito` : `Agregar ${producto.nombre} al carrito`}
      className={`group/agregar area-tactil relative z-10 flex shrink-0 cursor-pointer items-center justify-center text-pico-blanco transition duration-250 ease-(--curva-suave) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:active:scale-[0.94] ${
        mini ? "size-7 rounded-[8px]" : "size-8 rounded-[10px] sm:size-[46px] sm:rounded-[14px]"
      } ${
        agregado
          ? "bg-pico-azul shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-azul)_80%,transparent)]"
          : "bg-pico-rojo shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] hover:bg-pico-rojo-oscuro"
      }`}
    >
      {agregado ? (
        <Check key="ok" className={`size-4 motion-safe:animate-pop ${mini ? "" : "sm:size-5"}`} strokeWidth={3} aria-hidden />
      ) : (
        <Plus
          className={`size-4 transition-transform duration-300 ease-(--curva-suave) motion-safe:group-hover/agregar:rotate-90 ${mini ? "" : "sm:size-6"}`}
          strokeWidth={2.5}
          aria-hidden
        />
      )}
    </button>
  );
}
