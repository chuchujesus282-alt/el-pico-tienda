"use client";

import { useEffect } from "react";

/**
 * Marca <html> según cuánto se bajó la página. No dibuja nada.
 * - `data-desplazado` en cuanto se baja un poco: el Header se vuelve translúcido, con desenfoque, y achica el logo.
 * - `data-compacto` al pasar de 120px (2026-12-06): el Header queda más bajo (menos relleno, logo más chico) y
 *   `--alto-header` baja a 73px (globals.css). La barra de estado y la de categorías no son fijas: a esa altura ya se
 *   fueron con la página. Se quita al volver por encima de 80px (ese margen evita que parpadee justo en el borde,
 *   porque al compactarse la página se mueve unos píxeles).
 */
export default function MarcaDesplazamiento() {
  useEffect(() => {
    const html = document.documentElement;
    let desplazado = false;
    let compacto = false;
    const revisar = () => {
      const y = window.scrollY;
      const bajado = y > 8;
      if (bajado !== desplazado) {
        desplazado = bajado;
        if (bajado) html.setAttribute("data-desplazado", "");
        else html.removeAttribute("data-desplazado");
      }
      const compactar = compacto ? y > 80 : y > 120;
      if (compactar !== compacto) {
        compacto = compactar;
        if (compactar) html.setAttribute("data-compacto", "");
        else html.removeAttribute("data-compacto");
      }
    };
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    return () => {
      window.removeEventListener("scroll", revisar);
      html.removeAttribute("data-desplazado");
      html.removeAttribute("data-compacto");
    };
  }, []);
  return null;
}
