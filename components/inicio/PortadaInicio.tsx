import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";

type Props = {
  /** Total real de productos del catálogo. */
  totalProductos: number;
  /** Cuántas calculadoras hay (CALCULADORAS.length). */
  calculadoras: number;
  /** "Km 6" (partesDireccion de lib/tienda.ts). */
  km: string;
  /** El carrusel de banners de siempre (BloqueBanners). */
  carrusel: ReactNode;
};

const miles = new Intl.NumberFormat("es-VE");

/**
 * Portada del inicio tipo cartel ("Patio de obra", ordenada el 2026-12-06).
 * Computadora: cuadrícula de 12 columnas (gap 16px) en el mismo Contenedor que los Pasillos. Izquierda 5 columnas,
 * derecha 7 (el carrusel); las dos de 470px de alto. A la izquierda, arriba (al ras del borde superior del banner): la
 * etiqueta en IBM Plex Mono rojo, "TODO PARA / TU OBRA" en el rótulo 900 (104px desde 1280px), el texto y los dos
 * botones; abajo (al ras del borde inferior del banner): las 3 cifras en tarjetas iguales (gap 10px): productos,
 * calculadoras y "KM 6 · retiro en tienda" en azul pico.
 * Teléfono: el banner arriba (200px), el título en dos líneas (52px), los dos botones a lo ancho y las cifras en una
 * fila compacta; sin la descripción. Así se ve sin bajar.
 */
export default function PortadaInicio({ totalProductos, calculadoras, km, carrusel }: Props) {
  const cifras = [
    { valor: totalProductos > 0 ? miles.format(totalProductos) : "", texto: "Productos", azul: false },
    { valor: calculadoras > 0 ? String(calculadoras) : "", texto: "Calculadoras", azul: false },
    { valor: km.toUpperCase(), texto: "Retiro en tienda", azul: true },
  ].filter((c) => c.valor);

  return (
    <section aria-labelledby="titulo-portada" className="grid gap-4 lg:grid-cols-12">
      <div className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-5 lg:h-[470px] lg:gap-6">
        <div>
          <p className={`${plexMono.className} text-[10.5px] leading-none tracking-[0.2em] text-pico-rojo uppercase md:text-[12px]`}>
            Centro Ferretero El Pico · Caracas
          </p>
          <h1
            id="titulo-portada"
            className="mt-2 font-rotulo text-[52px] leading-[0.86] font-black tracking-[0.005em] uppercase md:mt-3 md:text-[88px] lg:text-[84px] xl:text-[104px]"
          >
            <span className="block text-pico-azul">Todo para</span>
            <span className="block text-pico-rojo">tu obra</span>
          </h1>
          {/* En el teléfono la descripción no va: así la portada se ve entera sin bajar. */}
          <p className="mt-4 hidden max-w-[34rem] text-[15px] leading-relaxed text-gris-texto md:block xl:mt-5 xl:text-[17px]">
            Productos con precio en dólares y bolívares. Arma tu pedido aquí y lo confirmamos por WhatsApp.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 md:flex md:flex-wrap md:gap-3 xl:mt-6">
            <Link
              href="/categorias"
              className="inline-flex h-11 items-center justify-center rounded-[12px] bg-pico-azul-oscuro px-3 text-[13.5px] font-bold text-pico-blanco transition-colors hover:bg-pico-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-12 md:px-6 md:text-[15px]"
            >
              Ver categorías
            </Link>
            {/* Por ahora lleva a las calculadoras (pedido de persona B, 2026-12-06). */}
            <Link
              href="/calculadoras"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[12px] border-[1.5px] border-concreto bg-pico-blanco px-3 text-[13.5px] font-bold text-pico-azul transition-colors hover:border-pico-azul/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:h-12 md:px-6 md:text-[15px]"
            >
              {/* "Calcula tus materiales"; en el teléfono, sin "tus" (el botón va a media pantalla). */}
              <span>
                Calcula <span className="hidden md:inline">tus </span>materiales
              </span>
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </div>

        {cifras.length > 0 && (
          <dl className="grid grid-cols-3 gap-[10px]">
            {cifras.map((c) => (
              <div
                key={c.texto}
                className={`flex flex-col-reverse justify-end rounded-[14px] px-3 py-2.5 md:rounded-[16px] md:px-5 md:py-4 ${
                  c.azul ? "bg-pico-azul text-pico-blanco" : "bg-pico-blanco text-pico-azul sombra-flota"
                }`}
              >
                <dt
                  className={`${plexMono.className} mt-1 text-[8.5px] leading-tight tracking-[0.14em] uppercase md:mt-2 md:text-[10.5px] ${
                    c.azul ? "text-header-texto" : "text-gris-texto"
                  }`}
                >
                  {c.texto}
                </dt>
                <dd className="font-rotulo text-[26px] leading-[0.9] font-extrabold whitespace-nowrap md:text-[40px] xl:text-[46px]">{c.valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* El banner va primero en el teléfono (arriba de todo) y a la derecha desde 1024px. */}
      <div className="-order-1 min-w-0 lg:order-none lg:col-span-7">{carrusel}</div>
    </section>
  );
}
