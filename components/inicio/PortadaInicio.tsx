import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import ImagenProducto from "@/components/producto/ImagenProducto";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import { tituloProducto } from "@/lib/formato";
import type { Producto } from "@/types/catalogo";

type Props = {
  /** Total real de productos del catálogo. */
  totalProductos: number;
  /** Cuántas calculadoras hay (CALCULADORAS.length). */
  calculadoras: number;
  /** "Km 6" (partesDireccion de lib/tienda.ts). */
  km: string;
  /** El carrusel de banners de siempre (BloqueBanners), en su versión compacta. */
  carrusel: ReactNode;
  /** Producto destacado en la tarjetita blanca de arriba a la derecha del carrusel (opcional). */
  destacado?: Producto;
};

const miles = new Intl.NumberFormat("es-VE");

/**
 * Portada del inicio tipo cartel ("Patio de obra", 2026-12-06), en dos columnas sobre arena:
 * - Izquierda: "CENTRO FERRETERO EL PICO · CARACAS" (IBM Plex Mono rojo), "TODO PARA / TU OBRA" en el rótulo 900
 *   (azul y rojo; ~110px en la computadora, ~56px en el teléfono), una línea de texto, "Ver categorías" (azul oscuro) y
 *   un botón blanco que por ahora lleva a /calculadoras, y tres cifras en el rótulo: productos, calculadoras, km.
 * - Derecha (la columna más ancha): el carrusel de banners de siempre en una tarjeta de radio 20px sin marco blanco, alto
 *   como el cartel (500px; 560px desde 1280px), con un producto destacado en una tarjetita blanca.
 * En el teléfono, una columna: el cartel arriba y el carrusel debajo.
 */
export default function PortadaInicio({ totalProductos, calculadoras, km, carrusel, destacado }: Props) {
  const cifras = [
    { valor: miles.format(totalProductos), texto: "Productos" },
    { valor: String(calculadoras), texto: "Calculadoras" },
    { valor: km.toUpperCase(), texto: "Retiro en tienda" },
  ].filter((c) => c.valor && c.valor !== "0");

  return (
    <section aria-labelledby="titulo-portada" className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] xl:gap-14">
      <div className="min-w-0 pt-2 lg:pt-0">
        <p className={`${plexMono.className} text-[11px] leading-none tracking-[0.2em] text-pico-rojo uppercase md:text-[13px]`}>
          Centro Ferretero El Pico · Caracas
        </p>
        <h1 id="titulo-portada" className="mt-3 font-rotulo text-[56px] leading-[0.86] font-black tracking-[0.005em] uppercase md:mt-4 md:text-[88px] xl:text-[110px]">
          <span className="block text-pico-azul">Todo para</span>
          <span className="block text-pico-rojo">tu obra</span>
        </h1>
        <p className="mt-4 max-w-[34rem] text-[15px] leading-relaxed text-gris-texto md:mt-6 md:text-[17px]">
          Productos con precio en dólares y bolívares. Arma tu pedido aquí y lo confirmamos por WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5 md:mt-7 md:gap-3">
          <Link
            href="/categorias"
            className="inline-flex h-11 items-center rounded-[12px] bg-pico-azul-oscuro px-5 text-sm font-bold text-pico-blanco transition-colors hover:bg-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-[52px] md:px-6 md:text-base"
          >
            Ver categorías
          </Link>
          {/* Por ahora lleva a las calculadoras (pedido de persona B, 2026-12-06). */}
          <Link
            href="/calculadoras"
            className="inline-flex h-11 items-center gap-1.5 rounded-[12px] border-[1.5px] border-concreto bg-pico-blanco px-5 text-sm font-bold text-pico-azul transition-colors hover:border-pico-azul/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-[52px] md:px-6 md:text-base"
          >
            Calcula tus materiales
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {cifras.length > 0 && (
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 md:mt-9 md:gap-x-10">
            {cifras.map((c) => (
              <div key={c.texto} className="flex flex-col-reverse">
                <dt className={`${plexMono.className} mt-1 text-[10px] leading-none tracking-[0.18em] text-gris-texto uppercase md:text-[11px]`}>
                  {c.texto}
                </dt>
                <dd className="font-rotulo text-[34px] leading-[0.9] font-extrabold text-pico-azul md:text-[44px]">{c.valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="relative min-w-0">
        {carrusel}
        {destacado && (
          // Tarjetita blanca del destacado: arriba a la derecha, encima del carrusel (no recibe sus deslizamientos).
          <Link
            href={`/producto/${destacado.id}`}
            className="absolute top-3 right-3 z-20 flex items-center gap-2.5 rounded-[14px] bg-pico-blanco p-2 pr-3.5 shadow-[0_14px_28px_-14px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_60%,transparent)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:hover:-translate-y-0.5 md:top-5 md:right-5"
          >
            <ImagenProducto
              src={destacado.imagen}
              alt=""
              sizes="48px"
              categoria={destacado.categoriaSlug}
              subcategoria={destacado.subcategoria}
              className="size-10 rounded-[10px] md:size-12"
            />
            <span className="flex flex-col">
              <span className={`${plexMono.className} text-[9px] leading-none tracking-[0.14em] text-gris-texto uppercase md:text-[10px]`}>
                Destacado
              </span>
              <Precio valor={destacado.precio} tono="hereda" className="mt-1 text-[18px]! leading-none text-pico-rojo md:text-[22px]!" />
              <span className="sr-only">{tituloProducto(destacado)}</span>
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
