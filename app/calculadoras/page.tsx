import type { Metadata } from "next";
import CabeceraCalculadoras from "@/components/calculadoras/CabeceraCalculadoras";
import ListadoCalculadoras from "@/components/calculadoras/ListadoCalculadoras";
import Contenedor from "@/components/ui/Contenedor";

// Calculadoras de proyectos — responsable: persona B (rama `calculadoras`).
// Las calculadoras salen de lib/calculadoras/registro.ts: agregar una ahí la muestra aquí sola.

export const metadata: Metadata = {
  title: "Calcula tu proyecto",
  description: "Calculadoras de materiales de construcción: bloques, concreto, friso, cabillas, pintura, cerámica, techos y más.",
};

/**
 * Rediseño: cabecera azul a todo el ancho (ruta, título, pasos y collage de fotos) y, montada sobre su borde, la barra
 * de pestañas que filtra la grilla de calculadoras por tipo de trabajo. Cada calculadora abre su página (con el panel).
 */
export default function PaginaCalculadoras() {
  return (
    <>
      <CabeceraCalculadoras />
      <Contenedor className="space-y-8 pb-6 md:pb-10">
        <ListadoCalculadoras />
        <p className="rounded-tarjeta bg-pico-blanco px-4 py-3 text-[13px] leading-relaxed text-gris-texto sombra-flota md:px-5">
          <strong className="font-semibold text-pico-azul">Cálculos referenciales.</strong> Las cantidades pueden variar según la obra; consulta con tu
          maestro de obra o con nosotros.
        </p>
      </Contenedor>
    </>
  );
}
