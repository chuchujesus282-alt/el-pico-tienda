import type { ReactNode } from "react";

// Ícono de cada categoría (rediseño de la barra de categorías, 2026-12-05): un cuadrito de color (radio 7 en un
// viewBox de 24) con el dibujo en línea blanca, como los de IconosPico. El tamaño lo da `className` ("size-6", "size-10").
// Colores: solo tokens de app/globals.css. Decorativo: el nombre lo lleva el enlace.

const BLANCO = "var(--color-pico-blanco)";
const AZUL_OSCURO = "var(--color-pico-azul-oscuro)";
const ROJO = "var(--color-pico-rojo)";
const ROJO_CLARO = "var(--color-rojo-claro)";

type Diseno = { fondo: string; linea: string; dibujo: ReactNode };

const DISENOS: Record<string, Diseno> = {
  // Martillo.
  herramientas: {
    fondo: "var(--color-pico-rojo)",
    linea: BLANCO,
    dibujo: (
      <>
        <path d="M5 19 13 11" />
        <path d="M14 4l6 6-3 3-6-6z" />
      </>
    ),
  },
  // Bloques y saco.
  construccion: {
    fondo: ROJO,
    linea: BLANCO,
    dibujo: (
      <>
        <rect x="3" y="11" width="18" height="9" rx="1" />
        <path d="M3 15.5h18M9 11v4.5M15 15.5V20M6 4h8l2 7H4z" />
      </>
    ),
  },
  // Tornillo.
  tornilleria: {
    fondo: "var(--color-cat-tornilleria)",
    linea: BLANCO,
    dibujo: (
      <>
        <path d="M9 3h6M10 3v4h4V3M12 7v14" />
        <path d="M10 10l4 1M10 13l4 1M10 16l4 1" />
      </>
    ),
  },
  // Candado.
  cerrajeria: {
    fondo: "var(--color-pico-azul)",
    linea: BLANCO,
    dibujo: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
  // Rayo rojo claro.
  electricidad: {
    fondo: AZUL_OSCURO,
    linea: ROJO_CLARO,
    dibujo: <path d="M13 2 5 14h6l-1 8 8-12h-6z" />,
  },
  // Grifo con su gota.
  griferia: {
    fondo: "var(--color-tinte-pinturas-texto)",
    linea: BLANCO,
    dibujo: (
      <>
        <path d="M4 8h10a4 4 0 0 1 4 4v1h-3v-1a1 1 0 0 0-1-1H4z" />
        <path d="M8 4h4M10 4v4" />
        <path d="M16.5 16c-1 1.5-1 3 0 3.5 1-.5 1-2 0-3.5z" />
      </>
    ),
  },
  // Rodillo.
  pinturas: {
    fondo: "var(--color-cat-pinturas)",
    linea: BLANCO,
    dibujo: (
      <>
        <rect x="4" y="4" width="13" height="6" rx="1.5" />
        <path d="M17 7h3v5h-8v3M11 15h2v6h-2z" />
      </>
    ),
  },
  // Matera con su planta.
  "hogar-y-jardin": {
    fondo: "var(--color-cat-jardin)",
    linea: BLANCO,
    dibujo: (
      <>
        <path d="M12 13c-4-1-6-5-5-9 4 1 6 5 5 9zM12 13c3-1 5-4 4-8-3 1-5 4-4 8z" />
        <path d="M6 14h12l-2 7H8z" />
      </>
    ),
  },
  // Casco.
  "seguridad-industrial": {
    fondo: "var(--color-pico-rojo-oscuro)",
    linea: BLANCO,
    dibujo: (
      <>
        <path d="M3 16a9 9 0 0 1 18 0z" />
        <path d="M2 16h20M12 7v4" />
      </>
    ),
  },
  // Caucho.
  vehiculos: {
    fondo: "var(--color-afiche-vehiculos)",
    linea: BLANCO,
    dibujo: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
};

/** Una categoría sin diseño propio: cuadrito azul pico con una caja. */
const GENERICO: Diseno = {
  fondo: "var(--color-pico-azul)",
  linea: BLANCO,
  dibujo: <path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" />,
};

export default function IconoCategoria({ slug, className = "size-6" }: { slug: string; className?: string }) {
  const { fondo, linea, dibujo } = DISENOS[slug] ?? GENERICO;
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden focusable="false">
      {/* --cat-fondo y --cat-linea (CSS) cambian los colores: la barra de categorías los pone de un solo estilo. */}
      <rect width="24" height="24" rx="7" fill={`var(--cat-fondo, ${fondo})`} />
      <g
        transform="translate(2.5 2.5) scale(.79)"
        fill="none"
        stroke={`var(--cat-linea, ${linea})`}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {dibujo}
      </g>
    </svg>
  );
}
