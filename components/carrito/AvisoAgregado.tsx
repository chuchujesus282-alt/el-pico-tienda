"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "lucide-react";
import ImagenProducto from "@/components/producto/ImagenProducto";
import { tituloProducto } from "@/lib/formato";
import type { Producto } from "@/types/catalogo";

const sinSuscripcion = () => () => {};
const DURACION = 4000;

/**
 * Aviso pequeño al agregar un producto al carrito (2026-12-06): la miniatura, el nombre, "Agregado al carrito" y
 * "Ver carrito". Abajo a la derecha; en el teléfono, a lo ancho y encima de la barra inferior (1,75rem más arriba: la bola de WhatsApp sobresale 22px). Se va solo a los 4 s
 * (cada producto nuevo lo reinicia) o con la ×. Lo monta ProveedorCarrito. Con "reducir movimiento", sin animación.
 */
export default function AvisoAgregado({
  producto,
  clave,
  alCerrar,
  verCarrito,
}: {
  producto: Producto;
  /** Cambia con cada agregado: reinicia los 4 s y la animación. */
  clave: number;
  alCerrar: () => void;
  verCarrito: () => void;
}) {
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);

  useEffect(() => {
    const reloj = window.setTimeout(alCerrar, DURACION);
    return () => window.clearTimeout(reloj);
  }, [clave, alCerrar]);

  if (!montado) return null;
  const nombre = tituloProducto(producto);

  return createPortal(
    <div
      key={clave}
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-[calc(var(--alto-barra-inferior)+1.75rem+var(--seguro-inferior))] z-45 flex items-center gap-3 rounded-[16px] bg-pico-blanco p-2.5 pr-3 shadow-[0_18px_40px_-16px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_55%,transparent)] ring-1 ring-pico-azul/10 motion-safe:animate-aparecer md:inset-x-auto md:right-6 md:bottom-6 md:w-[22rem]"
    >
      <span className="relative shrink-0">
        <ImagenProducto
          src={producto.imagen}
          alt=""
          sizes="48px"
          categoria={producto.categoriaSlug}
          subcategoria={producto.subcategoria}
          className="size-12 rounded-[10px]"
        />
        <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full border-2 border-pico-blanco bg-estado-abierto text-pico-blanco">
          <Check className="size-3" strokeWidth={3.5} aria-hidden />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-estado-abierto">Agregado al carrito</span>
        <span className="mt-0.5 line-clamp-1 text-sm font-semibold text-pico-azul">{nombre}</span>
      </span>
      <button
        type="button"
        onClick={() => {
          alCerrar();
          verCarrito();
        }}
        className="shrink-0 cursor-pointer rounded-[10px] bg-pico-rojo px-3 py-2 text-[13px] font-bold whitespace-nowrap text-pico-blanco transition-colors hover:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-rojo"
      >
        Ver carrito
      </button>
      <button
        type="button"
        onClick={alCerrar}
        aria-label="Cerrar aviso"
        className="-mr-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-gris-azulado transition-colors hover:bg-campo hover:text-pico-azul"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>,
    document.body,
  );
}
