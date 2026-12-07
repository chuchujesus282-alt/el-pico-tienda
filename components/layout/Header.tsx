import BuscadorConSugerencias from "@/components/busqueda/BuscadorConSugerencias";
import EnlaceCuenta, { EnlaceCuentaMovil } from "@/components/cuenta/EnlaceCuenta";
import SelectorDireccion from "@/components/direcciones/SelectorDireccion";
import EnlaceFavoritos from "@/components/favoritos/EnlaceFavoritos";
import Contenedor from "@/components/ui/Contenedor";
import BarraEstado from "./BarraEstado";
import BotonCarrito from "./BotonCarrito";
import ChipsMovil from "./ChipsMovil";
import EnlaceCalculadoras from "./EnlaceCalculadoras";
import EnlaceLista from "./EnlaceLista";
import Logo from "./Logo";
import MarcaDesplazamiento from "./MarcaDesplazamiento";

/**
 * Arriba, la barra de estado (abierto/cerrado, dirección, tasa BCV, WhatsApp), que se va con la página. Debajo, el
 * header (azul pico desde el 2026-12-06; antes blanco) con sombra-flota, fijo arriba al bajar:
 * - Desde 768px: logo, buscador (fondo `campo`, borde fino), "Entregar en" (camión en cuadrito amarillo claro), y a la
 *   derecha Pega tu lista, Calculadoras, Favoritos y Mi cuenta (ícono en un cuadrito de 38px con el nombre debajo) y el Carrito
 *   (botón rojo con "CARRITO" y el total). Íconos duotono de components/icons/IconosPico.tsx (rediseño del
 *   2026-12-04). Mide lo mismo que antes (--alto-header: 89px).
 * - En el teléfono: UNA fila compacta (logo de 30px + "EL PICO", buscador de 36px y carrito de 38×36) y debajo una
 *   fila de chips deslizables ("Entregar en…" y las categorías), que se va con la página.
 * La tasa BCV ya no va en una píldora del header: está en la barra de estado.
 */
export default function Header() {
  return (
    <>
      <BarraEstado />
      {/* Al bajar la página (html[data-desplazado]) se vuelve translúcido con desenfoque y, desde 768px, el logo se
          achica un poco (solo transform: el alto no cambia). */}
      {/* Azul pico (2026-12-06; antes blanco). El logo va en una cajita blanca: las montañas siguen rojas sobre blanco.
          Dentro de la cajita el logo es más chico (24px en el teléfono, 44px desde 768px) para que el alto no cambie. */}
      <header className="sticky top-0 z-40 bg-pico-azul sombra-flota transition-[background-color] duration-300 md:border-b md:border-pico-blanco/10 [html[data-desplazado]_&]:bg-pico-azul/90 [html[data-desplazado]_&]:backdrop-blur-md">
        <MarcaDesplazamiento />
        {/* Compacta (html[data-compacto], al pasar de 120px; MarcaDesplazamiento): desde 768px menos relleno (73px en vez
            de 89px) y el logo más chico, en 0,25 s. Con "reducir movimiento", sin transición. */}
        <Contenedor className="flex items-center gap-2.5 py-1.5 motion-safe:transition-[padding] motion-safe:duration-[250ms] md:gap-x-6 md:py-4 lg:gap-x-8 md:[html[data-compacto]_&]:py-2">
          {/* Teléfono (2026-12-07): solo la montaña, en una cajita blanca de 40px (antes con "EL PICO" al lado). */}
          <span className="grid size-10 shrink-0 origin-left place-items-center rounded-[12px] bg-pico-blanco motion-safe:transition-transform motion-safe:duration-[250ms] ease-(--curva-suave) [&>a]:size-6 md:size-auto md:p-1.5 md:[&>a]:size-11 md:[html[data-desplazado]_&]:scale-[0.88] md:[html[data-compacto]_&]:scale-[0.8]">
            <Logo tamano="compacto" placa={false} />
          </span>

          {/* Búsqueda inteligente con sugerencias en vivo (lib/recomendaciones/); Enter lleva a /buscar. Compacto en el
              teléfono, grande desde 768px. */}
          <BuscadorConSugerencias compacto className="min-w-0 flex-1 md:hidden" />
          {/* Más ancho en pantallas grandes: con 45rem fijos quedaba un hueco grande antes de los accesos (2026-12-05). */}
          <BuscadorConSugerencias className="hidden md:block md:max-w-[45rem] md:min-w-0 md:flex-1 xl:max-w-[54rem] 2xl:max-w-[64rem]" />

          {/* "Entregar en": la dirección a la que va el pedido. En el teléfono va en la fila de chips (ChipsMovil). */}
          <div className="hidden md:contents">
            <SelectorDireccion />
          </div>

          <div className="flex shrink-0 items-center gap-1 md:ml-auto md:gap-3 lg:gap-6 xl:gap-8">
            {/* Calculadoras, favoritos y Mi cuenta: en el teléfono viven en la barra inferior (BarraInferiorMovil). Separados
                entre sí parejo (gap-2 → gap-5) y del carrito por el gap de afuera. */}
            <div className="hidden md:flex md:items-center md:gap-2 lg:gap-4 xl:gap-5">
              <EnlaceLista />
              <EnlaceCalculadoras />
              <EnlaceFavoritos className="hidden md:flex" />
              <EnlaceCuenta className="hidden md:flex" />
            </div>
            {/* Teléfono: Mi cuenta junto al carrito (salió de la barra inferior el 2026-12-07). */}
            <EnlaceCuentaMovil />
            <BotonCarrito />
          </div>
        </Contenedor>
      </header>
      <ChipsMovil />
    </>
  );
}
