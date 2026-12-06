import { Big_Shoulders, Chakra_Petch } from "next/font/google";

/**
 * "Rótulo" del cambio de imagen "Patio de obra" (2026-12-06): letra condensada de cartel para los títulos de sección
 * (900, mayúsculas) y los precios en $ (800). Es Big Shoulders Display: Google la juntó con sus hermanas en la familia
 * "Big Shoulders" (el tamaño grande es el "Display"). Clase de Tailwind: `font-rotulo` (globals.css).
 */
export const rotulo = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  weight: ["800", "900"],
  display: "swap",
  // next/font no tiene las medidas de esta familia para ajustar la letra de respaldo (avisaba en cada build).
  adjustFontFallback: false,
});

/** Letra del rebranding (esquinas cortadas, como el logo). Se aplica a TODA la tienda desde app/layout.tsx. */
export const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
