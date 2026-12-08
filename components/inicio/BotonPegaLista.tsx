import Link from "next/link";
import { ChevronRight, PencilLine } from "lucide-react";

/**
 * Teléfono (bajo 768px; 2026-12-07): botón `pico-rojo` a todo el ancho (2026-12-08; antes amarillo), arriba de las secciones del inicio:
 * "✎ Pega tu lista y armamos tu pedido ›", lleva a /lista. Desde 768px no sale (allí está el acceso del header).
 */
export default function BotonPegaLista() {
  return (
    <Link
      href="/lista"
      className="flex min-h-[52px] items-center gap-2.5 rounded-[16px] bg-pico-rojo px-4 text-[15px] text-pico-blanco shadow-[0_12px_24px_-14px_color-mix(in_srgb,var(--color-pico-rojo-oscuro)_90%,transparent)] transition-colors active:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:hidden"
    >
      <PencilLine className="size-[18px] shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <b className="font-bold">Pega tu lista</b> y armamos tu pedido
      </span>
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </Link>
  );
}
