import Link from "next/link";
import { X } from "lucide-react";
import { type EstadoCategoria, hrefCategoria } from "./rutas";

type Props = {
  slug: string;
  estado: EstadoCategoria;
  /** Nombre del nivel del árbol de subcategorías en el que está (si hay). */
  nivel?: string;
};

const dolares = (n: number) => `$${new Intl.NumberFormat("es-VE", { maximumFractionDigits: 2 }).format(n)}`;

/** "$5 – $50", "Hasta $5", "Más de $50". null: sin rango. */
export function textoPrecio(min?: number, max?: number): string | null {
  if (min !== undefined && max !== undefined) return `${dolares(min)} – ${dolares(max)}`;
  if (max !== undefined) return `Hasta ${dolares(max)}`;
  if (min !== undefined) return `Más de ${dolares(min)}`;
  return null;
}

/** Pastillas blancas de los filtros puestos (y de la búsqueda), cada una con su × para quitarlo. */
export default function FiltrosActivos({ slug, estado, nivel }: Props) {
  const precio = textoPrecio(estado.precioMin, estado.precioMax);
  const chips = [
    estado.q && { etiqueta: `“${estado.q}”`, href: hrefCategoria(slug, estado, { q: undefined }) },
    // El nivel del árbol (?sub=, o el nombre de un enlace viejo): su × vuelve a "Todas".
    nivel && { etiqueta: nivel, href: hrefCategoria(slug, estado, { sub: undefined, subcategoria: undefined }) },
    ...estado.marcas.map((m) => ({ etiqueta: m, href: hrefCategoria(slug, estado, { marcas: estado.marcas.filter((x) => x !== m) }) })),
    precio && { etiqueta: precio, href: hrefCategoria(slug, estado, { precioMin: undefined, precioMax: undefined }) },
  ].filter((c): c is { etiqueta: string; href: string } => !!c);

  if (chips.length === 0) return null;

  return (
    <ul className="contents" aria-label="Filtros aplicados">
      {chips.map((chip) => (
        <li key={chip.etiqueta} className="motion-safe:animate-aparecer">
          <Link
            href={chip.href}
            scroll={false}
            className="group inline-flex items-center gap-1 rounded-full bg-pico-blanco py-1.5 max-md:min-h-11 pr-2 pl-3 text-[12.5px] font-semibold text-pico-azul shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_8%,transparent)] transition-colors hover:text-pico-rojo"
            aria-label={`Quitar filtro ${chip.etiqueta}`}
          >
            {chip.etiqueta}
            <span className="grid size-[18px] place-items-center rounded-full bg-campo transition-transform duration-200 motion-safe:group-hover:rotate-90">
              <X className="size-3" strokeWidth={2.5} aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
