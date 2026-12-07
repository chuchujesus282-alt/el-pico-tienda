"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoFavoritoLinea } from "@/components/icons/IconosCabecera";
import { claseAccionHeader, claseCuadritoHeader, estaEn } from "@/components/layout/accionHeader";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { useFavoritos } from "./almacenFavoritos";

/**
 * "Favoritos" del header (desde 768px; en el teléfono está en la barra inferior): corazón en su cuadrito y, si hay
 * favoritos, una burbuja roja con la cantidad real (useFavoritos). En /favoritos queda marcado.
 */
export default function EnlaceFavoritos({ className = "" }: { className?: string }) {
  const { cantidad } = useFavoritos();
  const activo = estaEn(usePathname(), "/favoritos");
  return (
    <Link
      href="/favoritos"
      aria-label={`Favoritos (${cantidad} ${cantidad === 1 ? "producto" : "productos"})`}
      aria-current={activo ? "page" : undefined}
      className={`${claseAccionHeader()} ${className}`}
    >
      <span className={claseCuadritoHeader(activo)}>
        <IconoFavoritoLinea />
      </span>
      {cantidad > 0 && (
        <span
          key={cantidad}
          className={`${plexMono.className} absolute -top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-chip border-2 border-pico-blanco bg-pico-rojo px-1 text-[10px] max-md:text-[11px] font-semibold text-pico-blanco tabular-nums motion-safe:animate-latido`}
        >
          {cantidad > 99 ? "99+" : cantidad}
        </span>
      )}
      <span className="hidden lg:inline">Favoritos</span>
    </Link>
  );
}
