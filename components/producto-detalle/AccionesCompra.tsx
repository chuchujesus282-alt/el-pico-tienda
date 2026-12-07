"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { volarAlCarrito } from "@/components/carrito/volarAlCarrito";
import { IconoCarritoBlanco } from "@/components/icons/IconosPico";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import Precio from "@/components/ui/Precio";
import { tituloProducto } from "@/lib/formato";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import type { Producto } from "@/types/catalogo";

const sinSuscripcion = () => () => {};
const CANTIDAD_MAXIMA = 999;
const MS_AGREGADO = 1600;

const focoVisible = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul";

/**
 * Cantidad + "Agregar · $ total" (rojo, el total cambia con la cantidad) en la misma línea y, debajo, "Comprar ahora →"
 * en azul pico (va a finalizar pedido solo con este producto). En el teléfono, además, una barra fija abajo con el
 * precio y "Agregar", siempre a la mano (sobre la barra inferior).
 */
export default function AccionesCompra({ producto }: { producto: Producto }) {
  const { agregar } = useCarrito();
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);

  const cambiar = (valor: number) => setCantidad(Math.min(CANTIDAD_MAXIMA, Math.max(1, Math.floor(valor) || 1)));

  const alAgregar = () => {
    // La foto de la galería vuela hasta el carrito.
    volarAlCarrito(document.querySelector("main [aria-label^=\"Ampliar imagen\"]"));
    agregar(producto, cantidad);
    setAgregado(true);
  };

  useEffect(() => {
    if (!agregado) return;
    const t = setTimeout(() => setAgregado(false), MS_AGREGADO);
    return () => clearTimeout(t);
  }, [agregado]);

  const total = producto.precio * cantidad;

  const botonAgregar = (clase: string, conTotal: boolean) => (
    <button
      type="button"
      onClick={alAgregar}
      aria-live="polite"
      className={`inline-flex items-center justify-center gap-2.5 rounded-[14px] font-bold text-pico-blanco transition duration-200 motion-safe:active:scale-[0.98] ${focoVisible} ${clase} ${
        agregado
          ? "bg-pico-azul motion-safe:animate-latido"
          : "bg-pico-rojo shadow-[0_14px_24px_-14px_color-mix(in_srgb,var(--color-pico-rojo)_90%,transparent)] hover:bg-pico-rojo-oscuro motion-safe:hover:-translate-y-0.5"
      }`}
    >
      {agregado ? (
        <>
          <Check className="size-5" aria-hidden />
          ¡Agregado!
        </>
      ) : (
        <>
          <IconoCarritoBlanco className="size-[22px] shrink-0" />
          {conTotal ? (
            <span className="truncate">
              Agregar · <Precio valor={total} tono="hereda" className="text-[length:inherit]!" />
            </span>
          ) : (
            "Agregar"
          )}
        </>
      )}
    </button>
  );

  return (
    // En el teléfono la compra va SOLO en la barra fija de abajo (el portal se dibuja en el <body>, no aquí).
    <div className="mt-4 max-md:mt-0">
      <div className="flex gap-2.5 max-md:hidden">
        <div className="flex shrink-0 items-center rounded-[14px] bg-pico-blanco shadow-[inset_0_0_0_1.5px_var(--color-campo-borde)]">
          <button
            type="button"
            onClick={() => cambiar(cantidad - 1)}
            disabled={cantidad <= 1}
            className={`grid h-14 w-11 place-items-center rounded-l-[14px] text-gris-azulado transition-colors hover:text-pico-azul disabled:cursor-not-allowed disabled:opacity-40 ${focoVisible}`}
            aria-label="Quitar una unidad"
          >
            <Minus className="size-5" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={CANTIDAD_MAXIMA}
            value={cantidad}
            onChange={(e) => cambiar(Number(e.target.value))}
            aria-label="Cantidad"
            className="h-14 w-9 [appearance:textfield] bg-transparent text-center text-[17px] font-bold text-pico-azul tabular-nums focus-visible:outline-2 focus-visible:outline-pico-azul [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => cambiar(cantidad + 1)}
            disabled={cantidad >= CANTIDAD_MAXIMA}
            className={`grid h-14 w-11 place-items-center rounded-r-[14px] text-gris-azulado transition-colors hover:text-pico-azul disabled:cursor-not-allowed disabled:opacity-40 ${focoVisible}`}
            aria-label="Agregar una unidad"
          >
            <Plus className="size-5" />
          </button>
        </div>
        {botonAgregar("h-14 min-w-0 flex-1 px-4 text-[16.5px]", true)}
      </div>

      <Link
        href={`/finalizar-pedido?producto=${encodeURIComponent(producto.id)}&cantidad=${cantidad}`}
        className={`group mt-2.5 flex h-[50px] max-md:hidden items-center justify-center gap-1.5 rounded-[14px] bg-pico-azul text-[15px] font-semibold text-pico-blanco transition-colors hover:bg-pico-azul-oscuro ${focoVisible}`}
      >
        Comprar ahora
        <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
      </Link>

      {/* Teléfono (2026-12-07): UNA sola barra fija abajo, sin el menú de navegación (data-barra-compra: globals.css lo
          oculta y pone el relleno del <body>): cantidad, "Agregar · $ total" (sigue a la cantidad) y WhatsApp. Respeta
          la zona del gesto de inicio del iPhone. Portal al <body>: la animación de entrada de la columna haría que
          "fixed" quede encerrado en ella. */}
      {montado &&
        createPortal(
          <div
            data-barra-compra
            className="fixed inset-x-0 bottom-0 z-40 border-t border-gris-borde bg-pico-blanco/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-tarjeta-hover backdrop-blur md:hidden"
          >
            <div className="flex items-center gap-2">
              <div className="flex shrink-0 items-center rounded-[14px] bg-campo">
                <button
                  type="button"
                  onClick={() => cambiar(cantidad - 1)}
                  disabled={cantidad <= 1}
                  className={`grid h-12 w-11 place-items-center rounded-l-[14px] text-gris-azulado disabled:opacity-40 ${focoVisible}`}
                  aria-label="Quitar una unidad"
                >
                  <Minus className="size-5" />
                </button>
                <span className="w-6 text-center text-[17px] font-bold text-pico-azul tabular-nums" aria-live="polite" aria-label={`Cantidad: ${cantidad}`}>
                  {cantidad}
                </span>
                <button
                  type="button"
                  onClick={() => cambiar(cantidad + 1)}
                  disabled={cantidad >= CANTIDAD_MAXIMA}
                  className={`grid h-12 w-11 place-items-center rounded-r-[14px] text-gris-azulado disabled:opacity-40 ${focoVisible}`}
                  aria-label="Agregar una unidad"
                >
                  <Plus className="size-5" />
                </button>
              </div>
              {botonAgregar("h-12 min-w-0 flex-1 px-3 text-[15px]", true)}
              <a
                href={enlaceWhatsApp(`¡Hola, El Pico! Tengo una duda con este producto: ${tituloProducto(producto)} (Cód. ${producto.id}).`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Preguntar por WhatsApp (se abre en una pestaña nueva)"
                className={`grid size-12 shrink-0 place-items-center rounded-[14px] bg-tinte-verde ${focoVisible}`}
              >
                <LogoWhatsApp className="size-7" />
              </a>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
