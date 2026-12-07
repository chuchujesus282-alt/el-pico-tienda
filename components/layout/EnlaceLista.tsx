"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoLista } from "@/components/icons/IconosPico";
import { claseAccionHeader, claseCuadritoHeader, estaEn } from "./accionHeader";

/** "Pega tu lista" del header (hoja con lápiz), al lado de Calculadoras: queda marcado mientras estás en /lista. */
export default function EnlaceLista() {
  const activo = estaEn(usePathname(), "/lista");
  return (
    <Link href="/lista" aria-current={activo ? "page" : undefined} className={claseAccionHeader()}>
      <span className={claseCuadritoHeader(activo)}>
        <IconoLista className="size-6" />
      </span>
      <span className="sr-only lg:not-sr-only">Pega tu lista</span>
    </Link>
  );
}
