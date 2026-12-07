"use client";

import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import { IconoPapelera } from "@/components/icons/IconosPico";
import { formatearTasa, useTasaBCV } from "@/components/layout/TasaBCV";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Link from "next/link";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import Boton from "@/components/ui/Boton";
import Precio from "@/components/ui/Precio";
import ImagenProducto from "@/components/producto/ImagenProducto";
import { descripcionProducto, formatearBs, tituloProducto } from "@/lib/formato";
import { useCarrito } from "./ProveedorCarrito";
import IconoCalculadora from "@/components/icons/pico/IconoCalculadora";

const claseFoco = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul";


type Props = {
  /**
   * "panel": dentro de `PanelCarrito` (escritorio), con la lista desplazable y "Seguir comprando" que cierra el panel.
   * "pagina": la página `/carrito` (pestaña del teléfono): la lista ocupa la página, el total queda fijo abajo sobre la
   * barra inferior y "Seguir comprando" lleva al inicio.
   */
  modo: "panel" | "pagina";
  /** Cierra el panel (solo en modo "panel"). */
  alCerrar?: () => void;
  /** Si cambia, la cascada de entrada de los productos se repite (el panel la cambia cada vez que se abre). */
  claveCascada?: string;
};

/** Lista de productos del carrito, total y botones para finalizar. No cobra: el pedido sale por WhatsApp. */
export default function ContenidoCarrito({ modo, alCerrar, claveCascada }: Props) {
  const { items, total, cambiarCantidad, quitar, vaciar } = useCarrito();
  const { tasa } = useTasaBCV();
  const enPagina = modo === "pagina";

  if (items.length === 0) {
    return (
      <div
        className={`flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center motion-safe:animate-aparecer ${
          enPagina ? "py-12" : ""
        }`}
      >
        <span className="mb-1 flex size-24 items-center justify-center rounded-chip bg-pico-azul-claro motion-safe:animate-flotar">
          <ShoppingCart className="size-11 text-pico-azul" strokeWidth={1.5} aria-hidden />
        </span>
        <p className="font-titulo text-2xl font-bold text-pico-azul">Tu carrito está vacío</p>
        <p className="max-w-60 text-sm text-gris-texto">Agrega productos del catálogo para armar tu pedido.</p>
        {enPagina ? (
          <Boton href="/" className="mt-2">
            <ArrowLeft className="size-4 transition-transform motion-safe:group-hover/boton:-translate-x-1" aria-hidden />
            Seguir comprando
          </Boton>
        ) : (
          <Boton onClick={alCerrar} className="mt-2">
            <ArrowLeft className="size-4 transition-transform motion-safe:group-hover/boton:-translate-x-1" aria-hidden />
            Seguir comprando
          </Boton>
        )}
        <Link
          href={RUTA_CALCULADORAS}
          onClick={alCerrar}
          className="group mt-3 inline-flex items-center gap-1.5 rounded-boton px-2 py-1 text-[13px] font-semibold text-pico-azul transition-colors hover:text-pico-rojo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
        >
          <IconoCalculadora className="size-5 motion-safe:group-hover:animate-sacudir" />
          ¿No sabes cuánto material necesitas? Calcúlalo
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul
        key={claveCascada}
        className={enPagina ? "space-y-2.5" : "flex-1 space-y-2.5 overflow-y-auto bg-campo p-3.5"}
      >
        {items.map(({ producto, cantidad }, i) => (
          // Tarjeta blanca (rediseño del 2026-12-05): foto de 74px, nombre, código, contador gris claro, precio en rojo y
          // la papelera en un cuadrito rojo suave arriba a la derecha.
          <li
            key={producto.id}
            className="group/item relative flex gap-3 rounded-[18px] bg-pico-blanco p-3 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_5%,transparent)] transition duration-300 hover:shadow-flota-hover motion-safe:animate-aparecer"
            style={{ animationDelay: `${150 + Math.min(i, 8) * 60}ms` }}
          >
            <ImagenProducto
              src={producto.imagen}
              alt={producto.nombre}
              sizes="74px"
              className="size-[74px] shrink-0 rounded-[14px] bg-campo transition-transform duration-300 motion-safe:group-hover/item:scale-105"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="line-clamp-2 pr-[26px] text-sm leading-tight font-semibold text-pico-azul">{tituloProducto(producto)}</p>
              {descripcionProducto(producto) && (
                <p className="mt-0.5 line-clamp-1 text-[12.5px] leading-snug text-gris-texto">{descripcionProducto(producto)}</p>
              )}
              <p className={`${plexMono.className} mt-0.5 text-[10.5px] max-md:text-[11px] text-gris-azulado`}>{producto.id}</p>
              <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center rounded-[10px] bg-campo">
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
                    className={`area-tactil grid size-[30px] cursor-pointer place-items-center rounded-[10px] text-gris-azulado transition-colors hover:text-pico-azul ${claseFoco}`}
                    aria-label={`Quitar una unidad de ${producto.nombre}`}
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span key={cantidad} className="w-[22px] text-center text-sm font-bold text-pico-azul tabular-nums motion-safe:animate-latido" aria-live="polite">
                    {cantidad}
                  </span>
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
                    className={`area-tactil grid size-[30px] cursor-pointer place-items-center rounded-[10px] text-gris-azulado transition-colors hover:text-pico-azul ${claseFoco}`}
                    aria-label={`Agregar una unidad de ${producto.nombre}`}
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <Precio valor={producto.precio * cantidad} className="text-[17px]!" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => quitar(producto.id)}
              className={`group/quitar absolute top-2.5 right-2.5 area-tactil grid size-[30px] cursor-pointer place-items-center rounded-[9px] bg-pico-rojo/8 transition-colors hover:bg-pico-rojo/15 ${claseFoco}`}
              aria-label={`Eliminar ${producto.nombre} del carrito`}
            >
              <IconoPapelera className="size-[18px] motion-safe:group-hover/quitar:animate-sacudir" />
            </button>
          </li>
        ))}      </ul>

      {enPagina ? (
        <>
          {/* Debajo de la lista, discreto: el aviso, seguir comprando y vaciar (antes iban en la barra fija y la hacían
              enorme en el teléfono). */}
          <div className="mt-4 space-y-3 px-1">
            <p className="text-xs leading-relaxed text-gris-texto">
              No cobramos en la web: te confirmamos disponibilidad y forma de pago por WhatsApp.
            </p>
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                className={`group inline-flex items-center gap-1.5 rounded-boton py-1 text-sm font-semibold text-pico-azul hover:underline ${claseFoco}`}
              >
                <ArrowLeft className="size-4 transition-transform duration-300 motion-safe:group-hover:-translate-x-1" aria-hidden />
                Seguir comprando
              </Link>
              <button
                type="button"
                onClick={vaciar}
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-boton px-2 py-1 text-sm font-semibold text-gris-texto transition-colors hover:text-pico-rojo ${claseFoco}`}
              >
                <Trash2 className="size-4 motion-safe:group-hover:animate-sacudir" aria-hidden />
                Vaciar carrito
              </button>
            </div>
          </div>

          {/* Pegada abajo (sobre la barra inferior del teléfono) mientras bajas: una sola franja delgada con el total y
              el botón, como en las apps de tiendas (pedido de persona B: antes era gigante). */}
          <div className="sticky bottom-[calc(var(--alto-barra-inferior)+0.5rem)] z-10 mt-4 flex items-center gap-3 rounded-tarjeta border border-gris-borde bg-pico-blanco/95 py-2.5 pr-2.5 pl-4 shadow-tarjeta-hover backdrop-blur-md md:bottom-4">
            <div className="min-w-0 leading-tight">
              <span className="block text-[11px] font-semibold tracking-wide text-gris-texto uppercase">Total</span>
              <span key={total} className="block motion-safe:animate-latido">
                <Precio valor={total} className="font-titulo text-xl" />
              </span>
            </div>
            {/* El pedido se cierra en /finalizar-pedido (retiro + pago) y de ahí sale a WhatsApp. */}
            <Boton href="/finalizar-pedido" className="ml-auto h-11 shrink-0 px-5 text-[15px]">
              Finalizar compra
              <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover/boton:translate-x-1" aria-hidden />
            </Boton>
          </div>
        </>
      ) : (
      // Abajo, fijo: total en rojo con su equivalente en Bs, "Finalizar compra →", los dos enlaces y la nota.
      <div className="bg-pico-blanco px-[18px] pt-4 pb-[18px] shadow-[0_-12px_24px_-18px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_35%,transparent)]">
        <div className="flex items-end justify-between">
          <span className="mb-1 text-sm font-semibold text-pico-azul">Total referencial</span>
          <span key={total} className="motion-safe:animate-latido">
            <Precio valor={total} centavos="text-[21px]" className="text-[36px]! leading-none tracking-[-0.02em] tabular-nums" />
          </span>
        </div>
        {tasa && (
          <p className={`${plexMono.className} mt-0.5 text-right text-[10.5px] max-md:text-[11px] text-gris-azulado`}>
            {formatearBs(total * tasa.tasa)} · Tasa BCV {formatearTasa(tasa.tasa)}
          </p>
        )}
        {/* El pedido se cierra en /finalizar-pedido (retiro + pago) y de ahí sale a WhatsApp. */}
        <Link
          href="/finalizar-pedido"
          onClick={alCerrar}
          className={`mt-3.5 flex h-[52px] items-center justify-center gap-2 rounded-[14px] bg-pico-rojo text-base font-bold text-pico-blanco shadow-[0_14px_24px_-14px_color-mix(in_srgb,var(--color-pico-rojo)_90%,transparent)] transition duration-200 hover:bg-pico-rojo-oscuro motion-safe:hover:-translate-y-0.5 ${claseFoco}`}
        >
          Finalizar compra →
        </Link>
        <div className="mt-3 flex justify-between text-[13px] font-semibold">
          <button type="button" onClick={alCerrar} className={`cursor-pointer text-pico-azul hover:underline ${claseFoco}`}>
            ← Seguir comprando
          </button>
          <button type="button" onClick={vaciar} className={`cursor-pointer text-pico-rojo-oscuro hover:underline ${claseFoco}`}>
            Vaciar carrito
          </button>
        </div>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-gris-azulado">
          <LogoWhatsApp className="size-[15px] shrink-0" />
          No cobramos en la web: confirmamos todo por WhatsApp.
        </p>
      </div>      )}
    </>
  );
}
