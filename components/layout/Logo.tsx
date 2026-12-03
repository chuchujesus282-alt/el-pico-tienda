import Link from "next/link";

type Props = {
  /** "normal" para el header; "grande" para el footer; "compacto": 30px en el teléfono y el normal desde 768px. */
  tamano?: "normal" | "grande" | "compacto";
  /**
   * Sin placa: montañas rojas (sobre fondo blanco, como en el header).
   * Con placa: cuadro rojo con montañas blancas (sobre fondos azules, como en el footer).
   */
  placa?: boolean;
  className?: string;
};

// Ancho y alto fijos (no solo el alto + aspect-square): Safari calcula el ancho de un SVG con w-full como si
// midiera 300px, y el logo empujaba el resto del header (en el teléfono quedaba solo en una fila o tapaba la tasa).
const tamanos = {
  normal: "size-11 md:size-14",
  grande: "size-16 md:size-20",
  compacto: "size-[30px] md:size-14",
};

/**
 * Isotipo del rebranding: las dos montañas (la izquierda calada, la derecha sólida), con las
 * proporciones del logo oficial. Es SVG: nítido en cualquier tamaño y toma el color con `fill-*`.
 */
export function Montanas({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="263 263 1474 999" className={className} aria-hidden>
      {/* Contorno de las dos montañas unidas, con el hueco triangular de la izquierda. */}
      <path
        fillRule="evenodd"
        d="M263 1262 L763 421 L988 800 L1250 263 L1737 1262 Z M482 1137 L763 665 L1043 1137 Z"
      />
    </svg>
  );
}

/** Logo de la tienda (solo las montañas): lleva al inicio. */
export default function Logo({ tamano = "normal", placa = true, nombreMovil = false, className = "" }: Props & { nombreMovil?: boolean }) {
  // Header del teléfono: montañas de 30px + "EL PICO" al lado, en el mismo enlace (desde 768px, solo las montañas).
  if (nombreMovil) {
    return (
      <Link
        href="/"
        aria-label="Centro Ferretero El Pico, ir al inicio"
        className={`group flex shrink-0 items-center gap-1.5 rounded-boton focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${className}`}
      >
        <span className={`flex items-center justify-center ${tamanos[tamano]}`}>
          <Montanas className="w-full fill-pico-rojo transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-105" />
        </span>
        <span className="text-[15px] leading-none font-bold tracking-[0.04em] whitespace-nowrap text-pico-azul md:hidden" aria-hidden>
          EL PICO
        </span>
      </Link>
    );
  }
  return (
    <Link
      href="/"
      aria-label="Centro Ferretero El Pico, ir al inicio"
      className={`group flex shrink-0 items-center justify-center rounded-tarjeta transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        placa
          ? // Cuadro rojo con sombra roja (rediseño; hoy solo lo usa el pie de página).
            "bg-pico-rojo p-2.5 shadow-[0_12px_24px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_75%,transparent)] hover:shadow-[0_16px_30px_-10px_color-mix(in_srgb,var(--color-pico-rojo)_85%,transparent)] focus-visible:outline-pico-blanco md:p-3"
          : "focus-visible:outline-pico-azul"
      } ${tamanos[tamano]} ${className}`}
    >
      <Montanas
        className={`w-full transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:scale-105 ${
          placa ? "fill-pico-blanco" : "fill-pico-rojo"
        }`}
      />
    </Link>
  );
}
