"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoCinta } from "@/components/icons/IconosPico";
import { claseAccionHeader, claseCuadritoHeader, estaEn } from "./accionHeader";

/** "Calculadoras" del header (cinta métrica): queda marcado mientras estás en /calculadoras o en una calculadora. */
export default function EnlaceCalculadoras() {
  const activo = estaEn(usePathname(), "/calculadoras");
  return (
    <Link href="/calculadoras" aria-current={activo ? "page" : undefined} className={claseAccionHeader()}>
      <span className={claseCuadritoHeader(activo)}>
        <IconoCinta className="size-6" />
      </span>
      <span className="sr-only lg:not-sr-only">Calculadoras</span>
    </Link>
  );
}
