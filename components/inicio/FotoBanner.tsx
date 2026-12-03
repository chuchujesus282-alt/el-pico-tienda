// Escena de FOTO QUIETA para un banner del carrusel central (hoy Herramientas, Construcción, Pinturas y Cerrajería).
// BannerInicio la monta cuando el banner trae `escenaFoto` (contenidoInicio.ts); el título, la descripción y el botón
// son los de BannerInicio, encima del degradado azul que también pone BannerInicio.
//
// Rediseño (2026-12-02): la foto CUBRE todo el banner (object-fit: cover) con el foco a la derecha, donde están los
// productos. Antes se veía entera, ajustada al alto, con la misma foto desenfocada rellenando la izquierda y un
// desenfoque de profundidad.
//
// NITIDEZ (persona A la veía "poco HD"): la foto se sirve TAL CUAL, sin next/image. El webp (el nuestro y el que
// genera next/image) borra la textura fina de estas fotos aun a calidad 100; AVIF y JPEG la conservan. Por eso va en
// <picture>: AVIF (calidad 80, liviano) para los navegadores que lo leen y JPEG (calidad 92, 4:4:4) de respaldo.
// Para sumar otro banner con foto: desde el PNG original, `<nombre>.avif` y `<nombre>.jpg` en public/banners/<categoría>/
// y `escenaFoto` en su banner (con `ancho` y `alto`). Nada más.

export type EscenaFoto = {
  /** Ruta en public/ de la foto en JPEG (la de respaldo). */
  src: string;
  /** La misma foto en AVIF (la que ven casi todos). */
  avif?: string;
  alt: string;
  /** Medidas de la foto (para reservar su lugar). Por defecto 2172×724. */
  ancho?: number;
  alto?: number;
};

export default function FotoBanner({
  src,
  avif,
  alt,
  ancho = 2172,
  alto = 724,
  prioritario = false,
}: EscenaFoto & { prioritario?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-pico-azul-oscuro">
      <picture>
        {avif && <source type="image/avif" srcSet={avif} />}
        {/* <img> y no next/image: se sirve tal cual para no perder nitidez (ver arriba). */}
        <img
          src={src}
          alt={alt}
          width={ancho}
          height={alto}
          decoding="async"
          loading={prioritario ? "eager" : "lazy"}
          fetchPriority={prioritario ? "high" : "auto"}
          className="absolute inset-0 size-full object-cover object-right"
        />
      </picture>
    </div>
  );
}
