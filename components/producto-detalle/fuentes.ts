import { Chakra_Petch } from "next/font/google";

/** Letra del rebranding (esquinas cortadas, como el logo). Se aplica a TODA la tienda desde app/layout.tsx. */
export const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["latin"],
  // Los cuatro pesos que usa la tienda (normal, medium, semibold y bold); con swap el texto sale al instante con la
  // letra del sistema y cambia al cargar (2026-12-07).
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
