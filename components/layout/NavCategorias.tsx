import { getCategorias } from "@/lib/catalogo";
import type { Categoria } from "@/types/catalogo";
import EnlacesCategorias from "./EnlacesCategorias";
import OcultarEnRutas from "./OcultarEnRutas";

/**
 * Barra azul con las categorías, bajo el header blanco (desde 768px; en el teléfono no se muestra).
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
      {/* Azul pico parejo con un borde rojo de 3px abajo (rediseño; antes, degradado azul con un filete rojo fino). */}
      <nav aria-label="Categorías" className="relative hidden border-b-[3px] border-pico-rojo bg-pico-azul shadow-tarjeta md:block">
        <EnlacesCategorias categorias={categorias} />
      </nav>
    </OcultarEnRutas>
  );
}
