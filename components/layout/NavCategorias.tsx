import { getCategorias } from "@/lib/catalogo";
import type { Categoria } from "@/types/catalogo";
import EnlacesCategorias from "./EnlacesCategorias";
import OcultarEnRutas from "./OcultarEnRutas";

/**
 * Barra blanca con las categorías (y su menú desplegable al pasar el mouse), bajo el header blanco (desde 768px; en el teléfono no se muestra).
 * Solo va en las páginas de compra (inicio, categorías, buscar, favoritos): en las páginas
 * informativas, de cuenta y en finalizar pedido no se muestra. Para cambiarlo, edita SIN_BARRA.
 */
const SIN_BARRA = [
  "/producto/",
  "/ubicanos",
  "/horario",
  "/calculadoras",
  "/como-comprar",
  "/contacto",
  "/privacidad",
  "/iniciar-sesion",
  "/crear-cuenta",
  "/recuperar-contrasena",
  "/nueva-contrasena",
  "/verificar-correo",
  "/mi-cuenta",
  "/finalizar-pedido",
  "/mis-direcciones",
];

export default async function NavCategorias() {
  let categorias: Categoria[] = [];
  try {
    categorias = await getCategorias();
  } catch {
    // Si el catálogo no responde, la barra queda vacía pero la página sigue funcionando.
  }

  return (
    <OcultarEnRutas prefijos={SIN_BARRA}>
      {/* Solo desde 768px: en el teléfono las categorías están en la barra inferior (BarraInferiorMovil). */}
      {/* Blanca con sombra suave y una línea de 3px con los colores de la marca (rojo, amarillo, azul) abajo
          (rediseño del 2026-12-05; antes, azul pico con un borde rojo). z-30: su menú desplegable va sobre la página. */}
      <nav
        aria-label="Categorías"
        className="relative z-30 hidden border-t border-gris-borde bg-pico-blanco shadow-[0_10px_24px_-18px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent)] md:block"
      >
        <EnlacesCategorias categorias={categorias} />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px]"
          style={{
            background:
              "linear-gradient(90deg, var(--color-pico-rojo) 0 33%, var(--color-amarillo-obra) 33% 66%, var(--color-pico-azul) 66%)",
          }}
        />
      </nav>
    </OcultarEnRutas>
  );
}
