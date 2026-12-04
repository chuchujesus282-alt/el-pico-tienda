// Íconos duotono de la cabecera (rediseño del 2026-12-04, propuesta de persona B): línea azul pico de 1.8, puntas
// y uniones redondeadas, con un relleno de color. viewBox 24×24; el tamaño lo da `className` (ej. "size-6").
// Colores: solo tokens de app/globals.css. Decorativos: aria-hidden (el nombre lo lleva el enlace o el botón).

type Props = { className?: string };

const AZUL = "var(--color-pico-azul)";
const AMARILLO = "var(--color-amarillo-obra)";
const BLANCO = "var(--color-pico-blanco)";
const AZUL_CLARO = "var(--color-pico-azul-claro)";
const ROSADO = "var(--color-corazon-claro)";

/** Atributos de la línea azul de todos los íconos. */
const LINEA = { stroke: AZUL, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Svg({ className = "", children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** "Entregar en": camión de reparto con la caja amarilla. */
export function IconoEntrega({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M2.5 6.5h10v9h-10z" fill={AMARILLO} opacity={0.9} />
      <path d="M2.5 6.5h10v9h-10zM12.5 9.5h4l3.5 3.5v2.5h-7.5" fill="none" {...LINEA} />
      <circle cx="6.5" cy="17" r="2" fill={BLANCO} {...LINEA} />
      <circle cx="16.5" cy="17" r="2" fill={BLANCO} {...LINEA} />
    </Svg>
  );
}

/** Calculadoras: cinta métrica amarilla. */
export function IconoCinta({ className }: Props) {
  return (
    <Svg className={className}>
      <rect x="3" y="5" width="13" height="13" rx="3.5" fill={AMARILLO} />
      <rect x="3" y="5" width="13" height="13" rx="3.5" fill="none" {...LINEA} />
      <circle cx="9.5" cy="11.5" r="2.4" fill={BLANCO} {...LINEA} />
      <path d="M16 15.5h5v2.5h-5" fill={BLANCO} {...LINEA} />
      <path d="M18 15.5v1.2M20 15.5v1.2" fill="none" {...LINEA} />
    </Svg>
  );
}

/** Favoritos: corazón con relleno rosado y un brillo blanco. */
export function IconoFavorito({ className }: Props) {
  const corazon = "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z";
  return (
    <Svg className={className}>
      <path d={corazon} fill={ROSADO} />
      <path d={corazon} fill="none" {...LINEA} />
      <path d="M8 10.2a2 2 0 0 1 1.6-1.6" fill="none" stroke={BLANCO} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

/** Mi cuenta: cliente con casco de obra amarillo. */
export function IconoCasco({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" fill={AZUL_CLARO} {...LINEA} />
      <circle cx="12" cy="10.5" r="3.4" fill={BLANCO} {...LINEA} />
      <path d="M7.4 8.6a4.6 4.6 0 0 1 9.2 0z" fill={AMARILLO} {...LINEA} />
      <path d="M6.4 8.6h11.2M12 4.2v2.2" fill="none" {...LINEA} />
    </Svg>
  );
}

/** Carrito: en blanco, para ir sobre el botón rojo. */
export function IconoCarritoBlanco({ className }: Props) {
  return (
    <Svg className={className}>
      <path
        d="M6.6 7h13.2l-1.7 7.2a1.5 1.5 0 0 1-1.5 1.2H9.1a1.5 1.5 0 0 1-1.5-1.2z"
        fill={BLANCO}
        fillOpacity={0.28}
      />
      <path
        d="M2.8 4h2.6l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.5a1.5 1.5 0 0 0 1.5-1.2L19.8 7H6.1"
        fill="none"
        stroke={BLANCO}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="19.2" r="1.5" fill={BLANCO} />
      <circle cx="16.5" cy="19.2" r="1.5" fill={BLANCO} />
    </Svg>
  );
}

/** Buscar: lupa con el círculo relleno de azul claro. */
export function IconoLupa({ className }: Props) {
  return (
    <Svg className={className}>
      <circle cx="10.5" cy="10.5" r="6" fill={AZUL_CLARO} {...LINEA} />
      <path d="m15 15 5 5" fill="none" {...LINEA} strokeWidth={2.4} />
    </Svg>
  );
}
