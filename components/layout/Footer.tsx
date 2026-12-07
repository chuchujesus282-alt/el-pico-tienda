import Link from "next/link";
import { ChevronRight } from "lucide-react";
import EstadoHorario from "@/components/horario/EstadoHorario";
import { LOGOS_PAGO, LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import type { MetodoPago } from "@/components/finalizar-pedido/pedido";
import IconoUbicacion from "@/components/icons/pico/IconoUbicacion";
import Boton from "@/components/ui/Boton";
import Contenedor from "@/components/ui/Contenedor";
import Revelar from "@/components/ui/Revelar";
import { getCategorias } from "@/lib/catalogo";
import { TIENDA } from "@/lib/tienda";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";
import type { Categoria } from "@/types/catalogo";
import Logo, { Montanas } from "./Logo";

// Columnas de enlaces (2026-12-06): "La tienda" y "Ayuda".
const tienda = [
  { texto: "Ubícanos", href: "/ubicanos" },
  { texto: "Horario", href: "/horario" },
  { texto: "Cómo comprar", href: "/como-comprar" },
  { texto: "Contacto", href: "/contacto" },
];
const ayuda = [
  { texto: "Calculadoras", href: "/calculadoras" },
  { texto: "Mi cuenta", href: "/mi-cuenta" },
  { texto: "Favoritos", href: "/favoritos" },
  { texto: "Privacidad", href: "/privacidad" },
];

/** Formas de pago del pie: los mismos logos de finalizar pedido (LogosPedido.tsx). */
const FORMAS_DE_PAGO: { metodo: MetodoPago; nombre: string }[] = [
  { metodo: "divisas", nombre: "Divisas" },
  { metodo: "pago-movil", nombre: "Pago móvil" },
  { metodo: "transferencia", nombre: "Transferencia" },
  { metodo: "zelle", nombre: "Zelle" },
  { metodo: "usdt", nombre: "USDT" },
  { metodo: "cashea", nombre: "Cashea" },
];

function TituloColumna({ children }: { children: string }) {
  return (
    <h2 className="mb-5 flex items-center gap-2 text-sm font-bold tracking-[0.2em] text-pico-blanco uppercase">
      <span className="h-4 w-1 -skew-x-12 rounded-sm bg-pico-rojo" aria-hidden />
      {children}
    </h2>
  );
}

/** Enlace con flecha roja que avanza y subrayado rojo que crece desde la izquierda. */
function Enlace({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 rounded-sm text-sm text-pico-blanco/75 transition-colors duration-200 hover:text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco"
    >
      <ChevronRight
        className="size-3.5 text-pico-rojo transition-transform duration-200 motion-safe:group-hover:translate-x-1"
        aria-hidden
      />
      <span className="relative transition-transform duration-200 motion-safe:group-hover:translate-x-0.5">
        {children}
        <span
          className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-pico-rojo transition-transform duration-300 ease-out group-hover:scale-x-100"
          aria-hidden
        />
      </span>
    </Link>
  );
}

export default async function Footer() {
  let categorias: Categoria[] = [];
  try {
    categorias = await getCategorias();
  } catch {
    // Sin catálogo, el footer se muestra sin la columna de categorías.
  }

  return (
    // En el teléfono más corto: sin la columna de categorías (ya están en la pestaña "Categorías" de la barra de abajo)
    // y con menos aire (pedido de persona B, menos ruido).
    <footer className="relative isolate mt-10 overflow-hidden bg-gradient-to-br from-pico-azul via-pico-azul to-pico-azul-oscuro text-pico-blanco md:mt-24">
      {/* Montañas del logo, grandes y tenues, meciéndose despacio de fondo. */}
      <Montanas className="pointer-events-none absolute -right-20 -bottom-16 -z-10 w-[30rem] fill-pico-blanco/[0.04] motion-safe:animate-deriva md:w-[46rem]" />
      <Montanas className="pointer-events-none absolute top-24 -left-24 -z-10 hidden w-80 -scale-x-100 fill-pico-blanco/[0.025] lg:block" />

      {/* Filete rojo con un brillo que lo recorre. */}
      <div className="relative h-1 overflow-hidden bg-pico-rojo" aria-hidden>
        <span className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-pico-blanco/60 to-transparent motion-safe:animate-destello" />
      </div>

      {/* 4 columnas parejas desde 1024px (2026-12-06): la tienda · categorías · "La tienda" · "Ayuda". */}
      <Contenedor className="grid grid-cols-2 gap-x-6 gap-y-8 py-8 md:gap-y-10 md:py-12 lg:grid-cols-[1fr_1.35fr_1fr_1fr] lg:gap-10 lg:py-16">
        <Revelar className="col-span-2 space-y-5 md:col-span-1 md:space-y-6">
          <div className="flex items-center gap-4">
            <Logo tamano="grande" />
            <p className="leading-none">
              <span className="block text-[11px] font-semibold tracking-[0.24em] whitespace-nowrap text-pico-blanco/70 uppercase">
                Centro Ferretero
              </span>
              <span className="block text-4xl font-bold tracking-wide text-pico-blanco uppercase">El Pico</span>
              <span className="mt-2 block text-xs font-semibold tracking-[0.18em] whitespace-nowrap text-pico-blanco/70">RIF {TIENDA.rif}</span>
            </p>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-pico-blanco/75">
            Tu ferretería de confianza en Caracas. Todo para construir, reparar y mejorar tu espacio.
          </p>
          <div className="flex flex-col items-start gap-3">
            <Boton
              href={enlaceWhatsApp(MENSAJE_CONSULTA)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <LogoWhatsApp className="size-6" blanco />
              Escríbenos por WhatsApp
            </Boton>
            {/* Si la tienda está abierta o cerrada en este momento (con la hora del navegador). */}
            <EstadoHorario />
          </div>
        </Revelar>

        {categorias.length > 0 && (
          <Revelar retraso={100} className="col-span-2 max-md:hidden md:col-span-1">
            <nav aria-label="Categorías">
              <TituloColumna>Categorías</TituloColumna>
              {/* Columna más ancha y nombres en una línea (2026-12-07): "Seguridad industrial" se partía. */}
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 whitespace-nowrap">
                {categorias.map((c) => (
                  <li key={c.slug}>
                    <Enlace href={`/categoria/${c.slug}`}>{c.nombre}</Enlace>
                  </li>
                ))}
              </ul>
            </nav>
          </Revelar>
        )}

        <Revelar retraso={200}>
          <nav aria-label="La tienda">
            <TituloColumna>La tienda</TituloColumna>
            <ul className="grid gap-3">
              {tienda.map(({ texto, href }) => (
                <li key={texto}>
                  <Enlace href={href}>{texto}</Enlace>
                </li>
              ))}
            </ul>
          </nav>
        </Revelar>

        <Revelar retraso={300}>
          <nav aria-label="Ayuda">
            <TituloColumna>Ayuda</TituloColumna>
            <ul className="grid gap-3">
              {ayuda.map(({ texto, href }) => (
                <li key={texto}>
                  <Enlace href={href}>{texto}</Enlace>
                </li>
              ))}
            </ul>
          </nav>
        </Revelar>
      </Contenedor>

      {/* Formas de pago: los logos de finalizar pedido en cuadritos de 32px. */}
      <Contenedor className="pb-6 md:pb-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-pico-blanco/10 pt-6">
          <h2 className="text-xs font-bold tracking-[0.2em] text-pico-blanco/70 uppercase">Formas de pago</h2>
          <ul className="flex flex-wrap gap-2" aria-label="Formas de pago">
            {FORMAS_DE_PAGO.map(({ metodo, nombre }) => (
              <li
                key={metodo}
                title={nombre}
                className="grid size-8 place-items-center rounded-[9px] bg-pico-blanco/6 [&_img]:size-6! [&_svg]:size-6!"
              >
                {LOGOS_PAGO[metodo]}
                <span className="sr-only">{nombre}</span>
              </li>
            ))}
          </ul>
        </div>
      </Contenedor>

      {/* Línea final: copyright y RIF a la izquierda, la ciudad a la derecha. */}
      <div className="border-t border-pico-blanco/10 bg-pico-azul-oscuro/40">
        <Contenedor className="flex flex-col items-center gap-2 py-4 text-[11px] text-pico-blanco/60 sm:flex-row sm:justify-between md:py-5 md:text-xs">
          <span className="text-center sm:text-left">
            © {new Date().getFullYear()} Centro Ferretero El Pico · RIF {TIENDA.rif} · Todos los derechos reservados.
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold tracking-[0.18em] uppercase">
            <IconoUbicacion className="size-4 text-pico-blanco/70" />
            Caracas · Venezuela
          </span>
        </Contenedor>
      </div>
    </footer>
  );
}
