/**
 * Tintes por categoría del rediseño (tokens --color-tinte-* de app/globals.css): un fondo claro, un fondo un poco más
 * oscuro y un color de texto. Solo cuatro categorías tienen el suyo; las demás usan el de tornillería (azul).
 * Las clases van escritas completas a propósito: Tailwind solo genera las que encuentra tal cual en el código.
 *
 *   const t = tinteDeCategoria("pinturas");
 *   <section className={`${t.fondo} ${t.texto}`}>…<span className={t.fondoFuerte} /></section>
 */
export type Tinte = {
  /** Fondo claro (secciones, tarjetas). */
  fondo: string;
  /** Fondo un poco más oscuro (chips, bandas, hover). */
  fondoFuerte: string;
  /** Texto y acentos sobre esos fondos. */
  texto: string;
};

const TORNILLERIA: Tinte = {
  fondo: "bg-tinte-tornilleria",
  fondoFuerte: "bg-tinte-tornilleria-fuerte",
  texto: "text-tinte-tornilleria-texto",
};

const TINTES: Record<string, Tinte> = {
  tornilleria: TORNILLERIA,
  cerrajeria: {
    fondo: "bg-tinte-cerrajeria",
    fondoFuerte: "bg-tinte-cerrajeria-fuerte",
    texto: "text-tinte-cerrajeria-texto",
  },
  pinturas: {
    fondo: "bg-tinte-pinturas",
    fondoFuerte: "bg-tinte-pinturas-fuerte",
    texto: "text-tinte-pinturas-texto",
  },
  construccion: {
    fondo: "bg-tinte-construccion",
    fondoFuerte: "bg-tinte-construccion-fuerte",
    texto: "text-tinte-construccion-texto",
  },
};

/** El tinte de una categoría por su slug (lib/categorias.ts); sin uno propio, el de tornillería. */
export function tinteDeCategoria(slug: string): Tinte {
  return TINTES[slug] ?? TORNILLERIA;
}
