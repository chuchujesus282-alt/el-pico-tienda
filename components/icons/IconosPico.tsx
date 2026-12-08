// Íconos duotono de la cabecera (rediseño del 2026-12-04, propuesta de persona B): línea azul pico de 1.8, puntas
// y uniones redondeadas, con un relleno de color. viewBox 24×24; el tamaño lo da `className` (ej. "size-6").
// Colores: solo tokens de app/globals.css. Decorativos: aria-hidden (el nombre lo lleva el enlace o el botón).

type Props = { className?: string };

const AZUL = "var(--color-pico-azul)";
const AMARILLO = "var(--color-pico-rojo)"; // 2026-12-08: el relleno que era amarillo, en rojo
const BLANCO = "var(--color-pico-blanco)";
const AZUL_CLARO = "var(--color-pico-azul-claro)";
const ROSADO = "var(--color-corazon-claro)";

/** Atributos de la línea azul de todos los íconos. */
// El color de la línea se puede cambiar con la variable CSS --icono-linea (la cabecera azul la pone en blanco).
const LINEA = { stroke: "var(--icono-linea, var(--color-pico-azul))", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Svg({ className = "", children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** "Entregar en": camión de reparto con la caja roja. */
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

/** Calculadoras: cinta métrica roja. */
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

/** Pega tu lista: hoja de cuaderno blanca con renglones y un lápiz rojo. */
export function IconoLista({ className }: Props) {
  return (
    <Svg className={className}>
      <rect x="4" y="3.5" width="12.5" height="17" rx="2.5" fill={BLANCO} {...LINEA} />
      <path d="M7.2 8.5h6.3M7.2 12h6.3M7.2 15.5h3.5" fill="none" {...LINEA} />
      <path d="M14.5 19.5l.6-3 5-5a1.4 1.4 0 0 1 2 2l-5 5z" fill={AMARILLO} {...LINEA} />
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

/** Mi cuenta: cliente con casco de obra rojo. */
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

/** Carrito (cabecera del panel "Mi carrito"): la canasta roja. */
export function IconoCarritoPico({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M6.6 7h13.2l-1.7 7.2a1.5 1.5 0 0 1-1.5 1.2H9.1a1.5 1.5 0 0 1-1.5-1.2z" fill={AMARILLO} />
      <path d="M2.8 4h2.6l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.5a1.5 1.5 0 0 0 1.5-1.2L19.8 7H6.1" fill="none" {...LINEA} />
      <circle cx="9.5" cy="19.2" r="1.5" fill={AZUL} />
      <circle cx="16.5" cy="19.2" r="1.5" fill={AZUL} />
    </Svg>
  );
}

/** Quitar del carrito: papelera con relleno rosado. */
export function IconoPapelera({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M5 7h14l-1.2 12.2a1.6 1.6 0 0 1-1.6 1.3H7.8a1.6 1.6 0 0 1-1.6-1.3z" fill={ROSADO} />
      <path d="M4 7h16M9 7V4.5h6V7M6.2 7l1 12.2a1.6 1.6 0 0 0 1.6 1.3h6.4a1.6 1.6 0 0 0 1.6-1.3l1-12.2M10 11v6M14 11v6" fill="none" {...LINEA} />
    </Svg>
  );
}

/** "No cobramos en la web": candado con el cuerpo rojo. */
export function IconoCandado({ className }: Props) {
  return (
    <Svg className={className}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill={AMARILLO} {...LINEA} />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" {...LINEA} />
    </Svg>
  );
}

/** Dirección de la tienda: pin con relleno rosado y el punto rojo. */
export function IconoPin({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" fill={ROSADO} {...LINEA} />
      <circle cx="12" cy="9.8" r="2.3" fill="var(--color-pico-rojo)" />
    </Svg>
  );
}

/** Horario: reloj con relleno rojo suave. */
export function IconoReloj({ className }: Props) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.5" fill="var(--color-rojo-suave)" {...LINEA} />
      <path d="M12 7.5V12l3 2" fill="none" {...LINEA} />
    </Svg>
  );
}