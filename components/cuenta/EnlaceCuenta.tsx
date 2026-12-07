"use client";

import Link from "next/link";
import { IconoCascoLinea } from "@/components/icons/IconosCabecera";
import { claseAccionHeader, claseCuadritoHeader } from "@/components/layout/accionHeader";
import { usePrimerNombre } from "./FotoCuenta";

/**
 * Teléfono (2026-12-07): "Mi cuenta" pasó de la barra inferior a la fila compacta de la cabecera, junto al carrito.
 * Cuadrito de 36px (zona táctil de 44px con `area-tactil`): la persona con casco, o la inicial en el círculo amarillo.
 */
export function EnlaceCuentaMovil() {
  const nombre = usePrimerNombre();
  return (
    <Link
      href={nombre ? "/mi-cuenta" : "/iniciar-sesion"}
      aria-label={nombre ? `Mi cuenta (${nombre})` : "Mi cuenta"}
      className="area-tactil grid size-9 shrink-0 place-items-center rounded-[10px] bg-pico-blanco/8 ring-1 ring-pico-blanco/12 ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco md:hidden"
    >
      {nombre ? (
        <span aria-hidden className="grid size-6 place-items-center rounded-full bg-amarillo-obra text-xs leading-none font-bold text-pico-azul-oscuro">
          {nombre.charAt(0).toUpperCase()}
        </span>
      ) : (
        <IconoCascoLinea className="size-[22px]" />
      )}
    </Link>
  );
}

/**
 * "Mi cuenta" del header (desde 768px; en el teléfono está en la barra inferior), en su cuadrito: sin sesión, la
 * persona con casco (IconosCabecera) y lleva a `/iniciar-sesion`; con la sesión abierta, un círculo `amarillo-obra`
 * con la inicial en `pico-azul-oscuro` y "Hola, María", y lleva a `/mi-cuenta`.
 */
export default function EnlaceCuenta({ className = "" }: { className?: string }) {
  const nombre = usePrimerNombre();
  return (
    <Link
      href={nombre ? "/mi-cuenta" : "/iniciar-sesion"}
      aria-label={nombre ? `Mi cuenta (${nombre})` : undefined}
      className={`${claseAccionHeader()} ${className}`}
    >
      <span className={claseCuadritoHeader()}>
        {nombre ? (
          <span aria-hidden className="grid size-[26px] place-items-center rounded-full bg-amarillo-obra text-[13px] leading-none font-bold text-pico-azul-oscuro">
            {nombre.charAt(0).toUpperCase()}
          </span>
        ) : (
          <IconoCascoLinea />
        )}
      </span>
      <span className="sr-only lg:not-sr-only">{nombre ? `Hola, ${nombre}` : "Mi cuenta"}</span>
    </Link>
  );
}
