import { getCategorias } from "@/lib/catalogo";
import type { Categoria } from "@/types/catalogo";
import EnlacesCategorias from "./EnlacesCategorias";
import OcultarEnRutas from "./OcultarEnRutas";

/**
 * Barra blanca con las categorías (y su menú desplegable al pasar el mouse), bajo el header blanco (desde 768px; en el teléfono no se muestra).
 * Solo va en las páginas de compra (inicio, categorías, buscar, favoritos, producto, finalizar pedido): en las
 * páginas informativas y de cuenta no se muestra. Para cambiarlo, edita SIN_BARRA.
 */
// Desde el 2026-12-06 la barra también sale en la ficha de producto y en finalizar pedido.
const SIN_BARRA = [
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
      {/* Azul oscuro con una línea amarilla de 3px abajo (2026-12-06; antes blanca con la línea de tres colores).
          z-30: su menú desplegable va sobre la página. */}
      <nav
        aria-label="Categorías"
        className="relative z-30 hidden border-t border-pico-blanco/10 bg-pico-azul-oscuro shadow-[0_10px_24px_-18px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent)] md:block"
      >
        <EnlacesCategorias categorias={categorias} />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-amarillo-obra" />
      </nav>
    </OcultarEnRutas>
  );
}
