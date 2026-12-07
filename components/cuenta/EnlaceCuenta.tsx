"use client";

import Link from "next/link";
import { IconoCascoLinea } from "@/components/icons/IconosCabecera";
import { claseAccionHeader, claseCuadritoHeader } from "@/components/layout/accionHeader";
import { usePrimerNombre } from "./FotoCuenta";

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
