"use client";

import Link from "next/link";
import { IconoCasco } from "@/components/icons/IconosPico";
import { claseAccionHeader, claseCuadritoHeader } from "@/components/layout/accionHeader";
import FotoCuenta, { usePrimerNombre } from "./FotoCuenta";

/**
 * "Mi cuenta" del header (desde 768px; en el teléfono está en la barra inferior), en su cuadrito: sin sesión, el
 * cliente con casco (IconosPico) y lleva a `/iniciar-sesion`; con la sesión abierta, la foto y "Hola, María", y lleva
 * a `/mi-cuenta`.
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
        {nombre ? <FotoCuenta className="size-7" /> : <IconoCasco className="size-6" />}
      </span>
      <span className="sr-only lg:not-sr-only">{nombre ? `Hola, ${nombre}` : "Mi cuenta"}</span>
    </Link>
  );
}
