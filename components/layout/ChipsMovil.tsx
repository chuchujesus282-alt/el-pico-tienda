import SelectorDireccion from "@/components/direcciones/SelectorDireccion";
import Contenedor from "@/components/ui/Contenedor";

/**
 * Teléfono (bajo 768px), bajo la cabecera del inicio y de /buscar: "Entregar en…" a todo el ancho (el mismo selector de
 * dirección del header, variante "barra"). Desde el 2026-12-07 ya no lleva la fila de categorías: están en el botón
 * "Categorías" del menú de abajo. Desde 768px no existe: ahí están la barra de categorías y la píldora de dirección.
 */
export default function ChipsMovil() {
  return (
    <div className="md:hidden">
      <Contenedor className="pt-2.5 pb-1">
        <SelectorDireccion variante="barra" />
      </Contenedor>
    </div>
  );
}
