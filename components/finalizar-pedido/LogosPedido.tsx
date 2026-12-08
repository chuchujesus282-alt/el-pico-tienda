import Image from "next/image";
import type { ReactNode } from "react";
import type { FormaRetiro, MetodoPago } from "./pedido";

// Logos de las formas de retiro y los métodos de pago (rediseño del 2026-12-05): un cuadrito de color lleno de 30px
// (radio 8px) con el dibujo en blanco. Zelle, USDT y Cashea son sus logos (public/pagos/). Colores: solo tokens.

const AZUL = "var(--color-pico-azul)";
const AZUL_OSCURO = "var(--color-pico-azul-oscuro)";
const ROJO = "var(--color-pico-rojo)";
// 2026-12-08: sin amarillo; los detalles que eran amarillos van en rojo.
const AMARILLO = "var(--color-pico-rojo)";
const VERDE = "var(--color-logo-divisas)";
const BLANCO = "var(--color-pico-blanco)";

const linea = (color: string, grosor = 2) =>
  ({ fill: "none", stroke: color, strokeWidth: grosor, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

function Cuadro({ fondo, children }: { fondo: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 30 30" className="size-[30px]" aria-hidden focusable="false">
      <rect width="30" height="30" rx="8" fill={fondo} />
      <g transform="translate(3 3)">{children}</g>
    </svg>
  );
}

const imagen = (src: string, alt: string) => (
  <Image src={src} alt={alt} width={30} height={30} className="size-[30px] rounded-[8px]" />
);

export const LOGOS_RETIRO: Record<FormaRetiro, ReactNode> = {
  // Tienda blanca con el toldo rojo.
  pickup: (
    <Cuadro fondo={AZUL}>
      <path d="M5 11v8.5h14V11M10 19.5v-4.5h4v4.5" {...linea(BLANCO)} />
      <path d="M3.5 10.5 5.5 5h13l2 5.5" {...linea(BLANCO)} />
      <path d="M3.5 10.5a2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0z" fill={AMARILLO} stroke={AMARILLO} strokeWidth={1.2} strokeLinejoin="round" />
    </Cuadro>
  ),
  // Moto blanca con la caja de reparto amarilla.
  delivery: (
    <Cuadro fondo={ROJO}>
      <circle cx="6" cy="16.5" r="2.6" {...linea(BLANCO)} />
      <circle cx="18" cy="16.5" r="2.6" {...linea(BLANCO)} />
      <path d="M8.6 16.5h6.4l2-5h-3.6l-2 3" {...linea(BLANCO)} />
      <path d="M15 7.5h2.4l1.6 4" {...linea(BLANCO)} />
      <rect x="3" y="7" width="6.5" height="5.5" rx="1.2" fill={AMARILLO} stroke={AMARILLO} />
    </Cuadro>
  ),
  // Camión azul oscuro sobre rojo.
  flete: (
    <Cuadro fondo={AMARILLO}>
      <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3.5 3.5v2.5h-7.5" {...linea(AZUL_OSCURO)} />
      <path d="M3.5 7.5h9v7h-9z" fill={AZUL_OSCURO} opacity={0.18} />
      <circle cx="6.5" cy="17" r="2" fill={AMARILLO} stroke={AZUL_OSCURO} strokeWidth={2} />
      <circle cx="17" cy="17" r="2" fill={AMARILLO} stroke={AZUL_OSCURO} strokeWidth={2} />
    </Cuadro>
  ),
};

export const LOGOS_PAGO: Record<MetodoPago, ReactNode> = {
  // Billete con $.
  divisas: (
    <Cuadro fondo={VERDE}>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" {...linea(BLANCO)} />
      <path d="M12 9.2v5.6M13.6 10.1h-2.2a1 1 0 0 0 0 2h1.2a1 1 0 0 1 0 2h-2.3" {...linea(BLANCO, 1.6)} />
    </Cuadro>
  ),
  // Teléfono con check.
  "pago-movil": (
    <Cuadro fondo={ROJO}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" {...linea(BLANCO)} />
      <path d="M10.5 18.5h3" {...linea(BLANCO)} />
      <path d="M9.5 9.5l2 2 3.5-4" {...linea(BLANCO, 1.8)} />
    </Cuadro>
  ),
  // Banco con el techo rojo.
  transferencia: (
    <Cuadro fondo={AZUL}>
      <path d="M3 9.5 12 4l9 5.5z" fill={AMARILLO} stroke={AMARILLO} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M5.5 11v6M9.8 11v6M14.2 11v6M18.5 11v6M3 19.5h18" {...linea(BLANCO)} />
    </Cuadro>
  ),
  // Círculo partido.
  combinado: (
    <Cuadro fondo={AMARILLO}>
      <circle cx="12" cy="12" r="8" fill="none" stroke={AZUL_OSCURO} strokeWidth={2.2} />
      <path d="M12 4v8l5.7 5.7" fill="none" stroke={AZUL_OSCURO} strokeWidth={2.2} />
      <path d="M12 4a8 8 0 0 1 5.7 13.7L12 12z" fill={AZUL_OSCURO} />
    </Cuadro>
  ),
  zelle: imagen("/pagos/zelle.png", ""),
  usdt: imagen("/pagos/usdt.png", ""),
  cashea: imagen("/pagos/cashea.png", ""),
};

/**
 * El logo de WhatsApp: el globo verde con el teléfono blanco. `blanco`: el globo blanco con el teléfono rojo, para los
 * botones de WhatsApp, que desde el 2026-12-06 son todos rojo pico (con el texto blanco).
 */
export function LogoWhatsApp({ className = "size-[22px]", blanco = false }: { className?: string; blanco?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden focusable="false">
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill={blanco ? BLANCO : "var(--color-whatsapp)"} />
      <path d="M9 8.8c.2 2.9 3.3 6 6.2 6.2l1.2-1.6-1.9-1-.9.8a4.6 4.6 0 0 1-2.8-2.8l.8-.9-1-1.9z" fill={blanco ? ROJO : BLANCO} />
    </svg>
  );
}
