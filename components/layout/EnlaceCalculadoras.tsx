"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoCintaLinea } from "@/components/icons/IconosCabecera";
import { claseAccionHeader, claseCuadritoHeader, estaEn } from "./accionHeader";

/** "Calculadoras" del header (cinta métrica): queda marcado mientras estás en /calculadoras o en una calculadora. */
export default function EnlaceCalculadoras() {
  const activo = estaEn(usePathname(), "/calculadoras");
  return (
    <Link href="/calculadoras" aria-current={activo ? "page" : undefined} className={claseAccionHeader()}>
      <span className={claseCuadritoHeader(activo)}>
        <IconoCintaLinea />
      </span>
      <span className="sr-only lg:not-sr-only">Calculadoras</span>
    </Link>
  );
}
