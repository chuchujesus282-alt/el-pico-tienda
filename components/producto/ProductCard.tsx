import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BotonFavorito from "@/components/favoritos/BotonFavorito";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import { TINTE_AZUL } from "@/components/ui/tintes";
import { categorias } from "@/lib/categorias";
import { descripcionProducto, tituloProducto } from "@/lib/formato";
import type { Producto } from "@/types/catalogo";
import BotonAgregar from "./BotonAgregar";
import ImagenProducto from "./ImagenProducto";
import PrecioBs from "./PrecioBs";

type Props = {
  producto: Producto;
  /** Primeras tarjetas visibles de una grilla: su foto se descarga de inmediato. */
  prioritario?: boolean;
  /**
   * Tarjeta mini del inicio en el teléfono ("Te puede interesar", fila de 3): foto de 78px, nombre de 10.5px, precio
   * de 13px y botón de 28px, sin chip de categoría, marca, descripción, precio en Bs ni corazón (no caben en ~110px).
   */
  mini?: boolean;
  /** Sin la etiqueta "● CATEGORÍA" sobre la foto: dentro de una página de categoría todas son de la misma. */
  sinCategoria?: boolean;
  className?: string;
};

/**
 * La única tarjeta de producto del sitio (rediseño del 2026-12-02). Tarjeta blanca que flota (sombra-flota y
 * sombra-flota-hover), la foto en su propio recuadro (la foto se acerca al pasar el mouse: zoom-foto) con el chip de
 * la categoría y el corazón encima, y abajo un pie con el degradado azul claro (el mismo en todas): marca, nombre (dos
 * líneas), descripción de Saint, precio en $ y en Bs, y el botón cuadrado de agregar.
 * Toda la tarjeta lleva al producto: el enlace es el nombre y su ::after la cubre entera; el corazón y el botón van
 * encima (z-10).
 * Teléfono (bajo 640px): versión compacta, con la foto de 108px de alto, textos de 12px y el botón de 32px.
 * Tarjeta de un grupo de medidas (`producto.variantes`, lib/agrupaciones.ts): "Desde" + el precio más bajo y, en vez de
 * "Agregar" y el corazón, "N medidas ›" (lleva a su página, donde se elige la medida y se marca favorita).
 */
export default function ProductCard({ producto, prioritario = false, mini = false, sinCategoria = false, className = "" }: Props) {
  const titulo = tituloProducto(producto);
  const descripcion = mini ? null : descripcionProducto(producto);
  // Todas las tarjetas con el mismo azul claro, sea cual sea la categoría (pedido de persona B: el amarillo, el rojo y
  // el celeste por categoría se veían como un color difuminado).
  const tinte = TINTE_AZUL;
  const categoria = mini || sinCategoria ? undefined : categorias.find((c) => c.slug === producto.categoriaSlug)?.nombre;
  const claseMonto = mini ? "text-[13px]! tabular-nums" : "text-base! tabular-nums sm:text-[22px]!";

  return (
    <article
      className={`group zoom-foto relative flex h-full flex-col overflow-hidden bg-pico-blanco sombra-flota sombra-flota-hover ${mini ? "rounded-2xl" : "rounded-[22px]"} ${className}`}
    >
      {/* Recuadro de la foto: 8px de margen, bordes de 16px, borde interno fino y una sombra interna suave abajo. */}
      <div className={`relative overflow-hidden border border-borde-foto bg-pico-blanco ${mini ? "m-1.5 rounded-xl" : "m-2 rounded-2xl"}`}>
        <ImagenProducto
          src={producto.imagen}
          alt={titulo}
          categoria={producto.categoriaSlug}
          subcategoria={producto.subcategoria}
          prioritario={prioritario}
          // Teléfono: 128px → el navegador pide como mucho la de 384px (pantallas 3×), nunca más de 400 (2026-12-07).
          sizes={mini ? "(max-width: 767px) 128px, 33vw" : "(min-width: 1536px) 240px, (min-width: 1024px) 20vw, (min-width: 768px) 30vw, 128px"}
          className={`bg-none! ${mini ? "aspect-auto! h-[78px]" : "max-sm:aspect-auto max-sm:h-[108px]"}`}
        />
        <span
          className="pointer-events-none absolute inset-0 shadow-[inset_0_-14px_18px_-16px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_30%,transparent)]"
          aria-hidden
        />
        {categoria && (
          <span
            className={`${plexMono.className} absolute top-2 left-2 flex max-w-[calc(100%-3.25rem)] max-md:hidden items-center gap-1 rounded-chip px-2 py-1 text-[9px] max-md:text-[11px] leading-none tracking-[0.08em] uppercase sm:top-2.5 sm:left-2.5 sm:text-[10px] ${tinte.fondo} ${tinte.texto}`}
          >
            <span aria-hidden>●</span>
            <span className="truncate">{categoria}</span>
          </span>
        )}
      </div>

      {/* Pie con el degradado azul claro (TINTE_AZUL, el mismo en todas las tarjetas). */}
      <div className={`flex flex-1 flex-col ${mini ? "px-2 pt-1 pb-1.5" : "px-3 pt-2 pb-3 sm:px-4 sm:pt-3 sm:pb-4"} ${tinte.degradado}`}>
        {!mini && (
          <p className={`${plexMono.className} h-4 truncate text-[10px] max-md:text-[11px] leading-4 tracking-[0.1em] uppercase sm:text-[10.5px] ${tinte.texto}`}>
            {producto.marca ?? ""}
          </p>
        )}
        {/* El enlace es el nombre; su ::after cubre toda la tarjeta (foto incluida). */}
        <h3
          className={`line-clamp-2 font-semibold text-pico-azul-oscuro ${
            mini ? "text-[10.5px] max-md:text-[11px] leading-[13px]" : "mt-0.5 text-[12px] leading-4 sm:text-[15px] sm:leading-5"
          }`}
        >
          <Link
            href={`/producto/${producto.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-pico-azul"
          >
            {titulo}
          </Link>
        </h3>
        {/* Descripción de Saint (el color, el modelo o "Ref. …"): distingue productos con el mismo nombre. Sin
            descripción no ocupa lugar; los precios quedan alineados igual (van al pie de la tarjeta). */}
        {descripcion && (
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-[14px] text-gris-texto sm:line-clamp-1 sm:text-sm sm:leading-[18px]">{descripcion}</p>
        )}

        {producto.variantes ? (
          // Grupo de medidas (lib/agrupaciones.ts): "Desde" el más barato y se elige la medida en su página.
          // En el teléfono el botón va DEBAJO del precio, a todo el ancho (2026-12-06: al lado chocaba con el precio).
          <div
            className={`mt-auto flex justify-between gap-1.5 max-md:flex-col max-md:items-stretch md:items-end ${mini ? "pt-1" : "gap-2 pt-2 sm:pt-3"}`}
          >
            <div className="flex min-w-0 flex-col">
              <span className="text-[10px] max-md:text-[11px] leading-none font-semibold text-gris-texto sm:text-[11px]">Desde</span>
              <Precio valor={producto.precio} className={claseMonto} />
              {/* En la tarjeta mini no va el precio en Bs: no cabe junto al botón y alargaba la tarjeta. */}
              {!mini && <PrecioBs usd={producto.precio} />}
            </div>
            <Link
              href={`/producto/${producto.id}`}
              tabIndex={-1}
              aria-hidden
              className={`relative z-10 inline-flex shrink-0 items-center gap-0.5 bg-pico-rojo font-semibold text-pico-blanco shadow-[0_10px_20px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] transition-colors duration-200 hover:bg-pico-rojo-oscuro max-md:w-full max-md:justify-center ${
                mini ? "h-7 rounded-[8px] px-1.5 text-[10px] max-md:text-[11px]" : "h-8 gap-1 rounded-[10px] px-2.5 text-xs max-md:h-11 max-md:rounded-[12px] max-md:text-sm sm:h-[46px] sm:rounded-[14px] sm:px-3 sm:text-sm"
              }`}
            >
              {/* A todo el ancho cabe "N medidas" también en el teléfono; la tarjeta mini desde 640px sigue con "N ›". */}
              {mini ? (
                <>
                  <span className="sm:hidden">{producto.variantes} medidas</span>
                  <span className="max-sm:hidden">{producto.variantes}</span>
                </>
              ) : (
                <span>{producto.variantes} medidas</span>
              )}
              <ChevronRight className={mini ? "size-3" : "size-4"} aria-hidden />
            </Link>
          </div>
        ) : (
          <div className={`mt-auto flex items-end justify-between gap-1.5 ${mini ? "pt-1" : "gap-2 pt-2 sm:pt-3"}`}>
            <div className="flex min-w-0 flex-col">
              <Precio valor={producto.precio} className={claseMonto} />
              {/* En la tarjeta mini no va el precio en Bs: no cabe junto al botón y alargaba la tarjeta. */}
              {!mini && <PrecioBs usd={producto.precio} />}
            </div>
            <BotonAgregar producto={producto} mini={mini} />
          </div>
        )}
      </div>

      {/* Corazón arriba a la derecha de la foto (fuera del enlace: un botón no puede ir dentro de <a>). En la tarjeta
          mini no va: no cabe sobre una foto de 78px. */}
      {!producto.variantes && !mini && <BotonFavorito productoId={producto.id} titulo={titulo} />}
    </article>
  );
}
