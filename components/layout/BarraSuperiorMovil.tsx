"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Search } from "lucide-react";
import { IconoCarritoLinea } from "@/components/icons/IconosCabecera";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { RUTAS_CON_HEADER_MOVIL, RUTAS_PANTALLA_COMPLETA } from "./pantallaCompleta";

// Teléfono (debajo de 768px), páginas internas (2026-12-07): en lugar de la ruta de navegación, una barra azul fija
// arriba de 56px con "‹ Categoría o página anterior", la lupa (→ /buscar) y el carrito (→ /carrito, con su cantidad).
// Desde 768px no existe. Dos formas de usarla:
// - Propia: la página la dibuja con su texto (`<BarraSuperiorMovil texto href />`: producto, categoría y toda página con
//   EncabezadoPagina + `ruta`).
// - Por defecto: la monta el layout (`<BarraSuperiorPorRuta />`) con el texto según la dirección, y reserva los 56px.
//   Si la página dibujó la suya, la del layout no se ve (CSS en globals.css: `body:has([data-barra-superior="propia"])`)
//   pero su espacio se queda. Por eso una barra propia solo va en páginas donde el layout pone la suya (no en `/`,
//   `/buscar` ni en las de pantalla completa).

const claseBoton =
  "relative grid size-11 shrink-0 place-items-center rounded-[12px] bg-pico-blanco/8 text-pico-blanco ring-1 ring-pico-blanco/12 ring-inset transition-colors duration-200 active:bg-amarillo-obra/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco";

function CarritoBarra() {
  const { cantidadTotal } = useCarrito();
  return (
    <Link href="/carrito" aria-label={`Carrito (${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"})`} className={claseBoton} data-destino-carrito>
      <IconoCarritoLinea className="size-[22px]" />
      {cantidadTotal > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-chip border-2 border-pico-azul bg-amarillo-obra px-1 text-[11px] leading-none font-bold text-pico-azul-oscuro tabular-nums">
          {cantidadTotal > 99 ? "99+" : cantidadTotal}
        </span>
      )}
    </Link>
  );
}

type Props = {
  /** Lo que dice junto a la flecha: la categoría o la página anterior (o la actual con su cantidad, en una categoría). */
  texto: string;
  /** A dónde lleva la flecha. */
  href: string;
  /** Interno: "defecto" la usa BarraSuperiorPorRuta. */
  tipo?: "propia" | "defecto";
};

export default function BarraSuperiorMovil({ texto, href, tipo = "propia" }: Props) {
  return (
    <div data-barra-superior={tipo} className="md:hidden print:hidden">
      {/* El alto lo reserva SIEMPRE la del layout (la "defecto"), aunque se vea la propia encima: si la propia reservara
          el suyo, la página saltaría 56px al llegar (mientras carga solo está la del layout). */}
      {tipo === "defecto" && <div className="h-14" aria-hidden />}
      <div data-barra-fija className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-2 bg-pico-azul pr-2 pl-1 shadow-[0_8px_20px_-14px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_80%,transparent)]">
        <Link
          href={href}
          className="flex h-11 min-w-0 flex-1 items-center gap-1 rounded-[12px] pr-2 text-[17px] font-semibold text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco"
        >
          <ChevronLeft className="size-6 shrink-0" aria-hidden />
          <span className="sr-only">Volver a </span>
          <span className="truncate">{texto}</span>
        </Link>
        <Link href="/buscar" aria-label="Buscar productos" className={claseBoton}>
          <Search className="size-5" aria-hidden />
        </Link>
        <CarritoBarra />
      </div>
    </div>
  );
}

/** Páginas sin barra propia: el texto y el destino de la flecha según la dirección (lo más específico primero). */
const POR_RUTA: { prefijo: string; texto: string; href: string }[] = [
  { prefijo: "/mi-cuenta/pedidos/", texto: "Mis pedidos", href: "/mi-cuenta/pedidos" },
  { prefijo: "/mi-cuenta/pedidos", texto: "Mi cuenta", href: "/mi-cuenta" },
  { prefijo: "/mis-direcciones/nueva", texto: "Mis direcciones", href: "/mis-direcciones" },
  { prefijo: "/mis-direcciones", texto: "Mi cuenta", href: "/mi-cuenta" },
  { prefijo: "/calculadoras/", texto: "Calculadoras", href: "/calculadoras" },
];

/** La barra por defecto del layout (ver arriba). No sale en Inicio, /buscar ni en las páginas de pantalla completa. */
export function BarraSuperiorPorRuta() {
  const ruta = usePathname();
  if (RUTAS_CON_HEADER_MOVIL.some((r) => (r === "/" ? ruta === "/" : ruta.startsWith(r)))) return null;
  if (RUTAS_PANTALLA_COMPLETA.some((r) => ruta.startsWith(r))) return null;
  const destino = POR_RUTA.find((r) => ruta.startsWith(r.prefijo)) ?? { texto: "Inicio", href: "/" };
  return <BarraSuperiorMovil texto={destino.texto} href={destino.href} tipo="defecto" />;
}
