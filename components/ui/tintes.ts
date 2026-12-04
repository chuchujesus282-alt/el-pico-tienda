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
  /** Degradado vertical del fondo claro (arriba) al más oscuro (abajo): pie de ProductCard. */
  degradado: string;
};

const TORNILLERIA: Tinte = {
  fondo: "bg-tinte-tornilleria",
  fondoFuerte: "bg-tinte-tornilleria-fuerte",
  texto: "text-tinte-tornilleria-texto",
  degradado: "bg-gradient-to-b from-tinte-tornilleria to-tinte-tornilleria-fuerte",
};

const TINTES: Record<string, Tinte> = {
  tornilleria: TORNILLERIA,
  cerrajeria: {
    fondo: "bg-tinte-cerrajeria",
    fondoFuerte: "bg-tinte-cerrajeria-fuerte",
    texto: "text-tinte-cerrajeria-texto",
    degradado: "bg-gradient-to-b from-tinte-cerrajeria to-tinte-cerrajeria-fuerte",
  },
  pinturas: {
    fondo: "bg-tinte-pinturas",
    fondoFuerte: "bg-tinte-pinturas-fuerte",
    texto: "text-tinte-pinturas-texto",
    degradado: "bg-gradient-to-b from-tinte-pinturas to-tinte-pinturas-fuerte",
  },
  construccion: {
    fondo: "bg-tinte-construccion",
    fondoFuerte: "bg-tinte-construccion-fuerte",
    texto: "text-tinte-construccion-texto",
    degradado: "bg-gradient-to-b from-tinte-construccion to-tinte-construccion-fuerte",
  },
};

/** El tinte azul (el de tornillería): el ÚNICO que usa ProductCard (pedido de persona B: nada de colores por categoría). */
export const TINTE_AZUL = TORNILLERIA;

/** El tinte de una categoría por su slug (lib/categorias.ts); sin uno propio, el de tornillería. */
export function tinteDeCategoria(slug: string): Tinte {
  return TINTES[slug] ?? TORNILLERIA;
}
