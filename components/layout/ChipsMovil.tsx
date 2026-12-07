import Link from "next/link";
import SelectorDireccion from "@/components/direcciones/SelectorDireccion";
import Contenedor from "@/components/ui/Contenedor";
import { categorias } from "@/lib/categorias";

/**
 * Teléfono (bajo 768px): fila de chips deslizable bajo el header compacto. Primero "Entregar en…" (el mismo selector
 * de dirección del header, en su variante chip) y luego las categorías, en el orden del menú (lib/categorias.ts).
 * Sale donde sale el header del teléfono (inicio y /buscar). Desde 768px no existe: ahí están la barra de categorías
 * y la píldora de dirección.
 */
export default function ChipsMovil() {
  return (
    <div className="md:hidden">
      {/* pb-2: la fila recorta por abajo (overflow), así queda lugar para la sombra de los chips. Compacta (inicio
          compacto del teléfono): chips de 28px. */}
      <Contenedor className="sin-scrollbar flex gap-2 overflow-x-auto pt-2 pb-2">
        <SelectorDireccion variante="chip" />
        {categorias.map((c) => (
          <Link
            key={c.slug}
            href={`/categoria/${c.slug}`}
            className="area-tactil flex h-7 shrink-0 items-center rounded-chip border border-gris-borde bg-pico-blanco px-3 text-[11.5px] font-semibold whitespace-nowrap text-pico-azul sombra-flota"
          >
            {c.nombre}
          </Link>
        ))}
      </Contenedor>
    </div>
  );
}
