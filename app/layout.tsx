import type { Metadata } from "next";
import { Suspense } from "react";
import BarraNavegacion from "@/components/layout/BarraNavegacion";
import ProveedorCarrito from "@/components/carrito/ProveedorCarrito";
import SincronizarCuenta from "@/components/cuenta/SincronizarCuenta";
import BarraInferior from "@/components/layout/BarraInferior";
import { BarraSuperiorPorRuta } from "@/components/layout/BarraSuperiorMovil";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import HeaderSoloInicioMovil from "@/components/layout/HeaderSoloInicioMovil";
import NavCategorias from "@/components/layout/NavCategorias";
import OcultarEnRutas from "@/components/layout/OcultarEnRutas";
import { RUTAS_PANTALLA_COMPLETA } from "@/components/layout/pantallaCompleta";
import { chakra } from "@/components/producto-detalle/fuentes";
import "./globals.css";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";

export const metadata: Metadata = {
  title: {
    default: "Centro Ferretero El Pico",
    template: "%s | El Pico",
  },
  description: "Tienda en línea de Centro Ferretero El Pico, Caracas. Herramientas, grifería, electricidad, pinturas y más.",
  // Vista previa al compartir (WhatsApp, redes): la imagen general de El Pico (1200×630, logo sobre azul pico) para
  // todas las páginas. Producto y categoría ponen la suya en su generateMetadata (allí hay que repetir `images`, porque
  // un openGraph propio reemplaza a este entero). La dirección absoluta la arma Next con la del sitio en Vercel.
  openGraph: {
    siteName: "Centro Ferretero El Pico",
    locale: "es_VE",
    type: "website",
    images: [IMAGEN_COMPARTIR],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-VE" className={chakra.variable}>
      <body className="flex min-h-dvh flex-col">
        {/* Barra de carga al tocar un enlace (Suspense: lee la dirección sin volver dinámicas las páginas fijas). */}
        <Suspense fallback={null}>
          <BarraNavegacion />
        </Suspense>
        <ProveedorCarrito>
          {/* Con la sesión abierta, el carrito y los favoritos se guardan también en la cuenta. */}
          <SincronizarCuenta />
          <OcultarEnRutas prefijos={RUTAS_PANTALLA_COMPLETA}>
            <HeaderSoloInicioMovil>
              <Header />
            </HeaderSoloInicioMovil>
          </OcultarEnRutas>
          {/* Teléfono, páginas internas: barra azul "‹ página anterior", lupa y carrito (si la página no trae la suya). */}
          <BarraSuperiorPorRuta />
          <NavCategorias />
          <main className="flex-1">{children}</main>
          {/* Páginas de pantalla completa (iniciar sesión): sin header, footer ni barra inferior. */}
          <OcultarEnRutas prefijos={RUTAS_PANTALLA_COMPLETA}>
            <Footer />
            <BarraInferior />
          </OcultarEnRutas>
        </ProveedorCarrito>
      </body>
    </html>
  );
}
