"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid } from "lucide-react";
import IconoCarrito from "@/components/icons/pico/IconoCarrito";
import IconoMensaje from "@/components/icons/pico/IconoMensaje";
import FotoCuenta, { usePrimerNombre } from "@/components/cuenta/FotoCuenta";
import type { ComponenteIcono } from "@/types/icono";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";

const subirSuave = () => {
  const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
};

/** Contador rojo sobre el ícono del carrito. Late cada vez que cambia. */
function Contador({ valor }: { valor: number }) {
  if (valor <= 0) return null;
  return (
    <span
      key={valor}
      className="absolute -top-1.5 left-[calc(50%+0.3rem)] flex min-w-[18px] items-center justify-center rounded-chip bg-pico-rojo px-1 text-[10px] leading-[18px] font-bold text-pico-blanco tabular-nums ring-2 ring-pico-blanco motion-safe:animate-latido"
    >
      <span className="numero-rodante">{valor > 99 ? "99+" : valor}</span>
    </span>
  );
}

type PropsPestana = {
  icono: ComponenteIcono;
  texto: string;
  activa: boolean;
  contador?: number;
  /** Marca el ícono como destino de la foto que vuela al carrito (`volarAlCarrito`). */
  destinoCarrito?: boolean;
};

/** Ícono fino y su nombre debajo, en gris; la pestaña activa, en rojo pico. */
function Pestana({ icono: Icono, texto, activa, contador = 0, destinoCarrito = false }: PropsPestana) {
  return (
    <>
      <span
        data-destino-carrito={destinoCarrito || undefined}
        className={`relative flex size-7 items-center justify-center transition-colors duration-200 ${
          activa ? "text-pico-rojo [--icono-acento:currentColor]" : "text-gris-texto [--icono-acento:currentColor] group-hover:text-pico-azul"
        }`}
      >
        <Icono className="size-6 transition-transform duration-300 motion-safe:group-active:scale-90" />
        <Contador valor={contador} />
      </span>
      <span className={`text-[10.5px] leading-none transition-colors ${activa ? "font-bold text-pico-rojo" : "font-medium text-gris-texto"}`}>
        {texto}
      </span>
    </>
  );
}

const clasePestana =
  "group grupo-icono relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-tarjeta focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-pico-azul";

/**
 * Barra de navegación fija abajo, SOLO en el teléfono (debajo de 768px), en TODAS las páginas (rediseño, paso 9):
 * blanca, 62px, sombra hacia arriba y cinco lugares: Inicio `/`, Categorías `/categorias`, al centro WhatsApp (cuadro
 * verde de 48px que sobresale 22px, borde blanco y sombra verde; el mismo enlace del pie de página), Carrito `/carrito`
 * (con su contador) y Cuenta (`/iniciar-sesion`, o `/mi-cuenta` con la sesión abierta). La pestaña activa va en rojo
 * pico. Calcular y Favoritos ya no están aquí (decisión de persona B): las calculadoras siguen a un toque desde el
 * inicio y Favoritos, en Mi cuenta y en el corazón de cada producto.
 * Su alto vive en `--alto-barra-inferior` (globals.css) y el `div` de abajo lo reserva al final de la página, así el
 * pie no queda tapado; las barras fijas de producto y calculadoras se apoyan encima.
 */
export default function BarraInferiorMovil() {
  const ruta = usePathname();
  const { cantidadTotal } = useCarrito();
  const nombre = usePrimerNombre();

  const enCuenta = ruta.startsWith("/iniciar-sesion") || ruta.startsWith("/crear-cuenta") || ruta.startsWith("/mi-cuenta");
  const activa =
    ruta === "/"
      ? "inicio"
      : ruta === "/categorias" || ruta.startsWith("/categoria/")
        ? "categorias"
        : ruta === "/carrito"
          ? "carrito"
          : enCuenta
            ? "cuenta"
            : null;

  /** Tocar la pestaña de la página en la que ya estás lleva al principio. */
  const alTocar = (href: string) => (e: MouseEvent) => {
    if (ruta === href) {
      e.preventDefault();
      subirSuave();
    }
  };

  const enlace = (id: NonNullable<typeof activa>, href: string, props: Omit<PropsPestana, "activa">, etiqueta?: string) => (
    <li>
      <Link href={href} onClick={alTocar(href)} aria-current={activa === id ? "page" : undefined} aria-label={etiqueta} className={clasePestana}>
        <Pestana activa={activa === id} {...props} />
      </Link>
    </li>
  );

  return (
    <div className="md:hidden print:hidden">
      {/* Reserva el alto de la barra al final de la página, así el pie no queda tapado. */}
      <div className="h-(--alto-barra-inferior)" aria-hidden />

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-42 bg-pico-blanco pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_20px_-12px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent)]"
      >
        <ul className="grid h-[62px] grid-cols-5 px-1">
          {enlace("inicio", "/", { icono: House, texto: "Inicio" })}
          {enlace("categorias", "/categorias", { icono: LayoutGrid, texto: "Categorías" })}
          <li className="flex flex-col items-center">
            {/* WhatsApp al centro: sobresale 22px por arriba de la barra. */}
            <a
              href={enlaceWhatsApp(MENSAJE_CONSULTA)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
              className="group flex flex-col items-center gap-1 focus-visible:outline-none"
            >
              <span className="-mt-[22px] flex size-12 items-center justify-center rounded-[14px] border-[3px] border-pico-blanco bg-whatsapp text-whatsapp-texto shadow-[0_10px_20px_-8px_color-mix(in_srgb,var(--color-whatsapp)_85%,transparent)] transition-transform duration-200 [--icono-acento:currentColor] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-pico-azul motion-safe:group-active:scale-90">
                <IconoMensaje className="size-6" />
              </span>
              <span className="text-[10.5px] leading-none font-medium text-gris-texto">WhatsApp</span>
            </a>
          </li>
          {enlace(
            "carrito",
            "/carrito",
            { icono: IconoCarrito, texto: "Carrito", contador: cantidadTotal, destinoCarrito: true },
            `Carrito (${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"})`,
          )}
          {/* Con la sesión abierta: la foto del cliente y "Mi cuenta". */}
          {enlace("cuenta", nombre ? "/mi-cuenta" : "/iniciar-sesion", { icono: FotoCuenta, texto: nombre ? "Mi cuenta" : "Cuenta" })}
        </ul>
      </nav>
    </div>
  );
}
