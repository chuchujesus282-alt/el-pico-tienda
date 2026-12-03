import type { ComponentType } from "react";
import { BadgeDollarSign, Calculator, Store } from "lucide-react";
import IconoMensaje from "@/components/icons/pico/IconoMensaje";
import { partesDireccion } from "@/lib/tienda";

type Garantia = {
  titulo: string;
  texto: string;
  Icono: ComponentType<{ className?: string }>;
  /** Fondo y color del cuadro del ícono (clases completas: Tailwind solo genera las que encuentra tal cual). */
  tinte: string;
};

// El km de la tienda sale de lib/tienda.ts (la dirección escrita una sola vez).
const { km } = partesDireccion();

const GARANTIAS: Garantia[] = [
  {
    titulo: "Retiro en tienda",
    texto: `Arma tu pedido aquí y pásalo buscando en el ${km}.`,
    Icono: Store,
    tinte: "bg-pico-azul-claro text-pico-azul",
  },
  {
    titulo: "Pedido por WhatsApp",
    texto: "Te confirmamos disponibilidad y forma de pago.",
    Icono: IconoMensaje,
    tinte: "bg-tinte-verde text-estado-abierto",
  },
  {
    titulo: "Precio en $ y Bs",
    texto: "Calculado con la tasa oficial del BCV del día.",
    Icono: BadgeDollarSign,
    tinte: "bg-tinte-construccion text-tinte-construccion-texto",
  },
  {
    titulo: "Calculadoras gratis",
    texto: "Bloques, concreto, pintura y más, sin registrarte.",
    Icono: Calculator,
    tinte: "bg-tinte-cerrajeria text-tinte-cerrajeria-texto",
  },
];

/**
 * Garantías del inicio, antes del pie de página: cuatro tarjetas (sombra-flota) con su ícono en un cuadro de 44px con
 * su tinte: azul, verde, amarillo y rojo claros. En fila desde 1024px; 2×2 por debajo.
 */
export default function GarantiasInicio() {
  return (
    <section aria-label="Por qué comprar en El Pico">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {GARANTIAS.map(({ titulo, texto, Icono, tinte }) => (
          <li key={titulo} className="flex flex-col gap-3 rounded-[18px] bg-pico-blanco p-4 sombra-flota sm:flex-row sm:items-start sm:p-5">
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] ${tinte}`}>
              <Icono className="size-[22px]" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] leading-tight font-bold text-pico-azul">{titulo}</span>
              <span className="mt-1 block text-[13px] leading-snug text-gris-texto">{texto}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
