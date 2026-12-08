// Íconos del menú de abajo del teléfono (BarraInferiorMovil, 2026-12-07): línea de 1.9 con puntas redondeadas en el
// color del texto (`currentColor`: `pico-azul`, o `pico-rojo` en la pestaña activa) y un solo detalle `pico-rojo` (2026-12-08; antes amarillo).
// viewBox 24×24; el tamaño lo da `className`. Decorativos: aria-hidden.

type Props = { className?: string };

const LINEA = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const AMARILLO = "var(--color-pico-rojo)"; // el detalle (antes amarillo)

function Svg({ className = "", children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** Inicio: casa con la puerta amarilla. */
export function IconoInicioMenu({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M10 20.5v-5.2h4v5.2" fill={AMARILLO} />
      <path d="M3.8 10.6 12 3.8l8.2 6.8M5.8 9v10a1.5 1.5 0 0 0 1.5 1.5h9.4a1.5 1.5 0 0 0 1.5-1.5V9" {...LINEA} />
      <path d="M10 20.5v-5.2h4v5.2" {...LINEA} />
    </Svg>
  );
}

/** Categorías: cuatro cuadritos, uno rojo. */
export function IconoCategoriasMenu({ className }: Props) {
  return (
    <Svg className={className}>
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" fill={AMARILLO} />
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" {...LINEA} />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" {...LINEA} />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" {...LINEA} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" {...LINEA} />
    </Svg>
  );
}

/** Calcular: cinta métrica con el ojo rojo. */
export function IconoCalcularMenu({ className }: Props) {
  return (
    <Svg className={className}>
      <circle cx="9.5" cy="12" r="2.4" fill={AMARILLO} />
      <path d="M16 13.5V9.5A3.5 3.5 0 0 0 12.5 6h-6A3.5 3.5 0 0 0 3 9.5v5A3.5 3.5 0 0 0 6.5 18H21v-3h-5" {...LINEA} />
      <circle cx="9.5" cy="12" r="2.4" {...LINEA} />
    </Svg>
  );
}

/** Mi lista: hoja con los renglones rojos. */
export function IconoListaMenu({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M14.5 3.5H7.5A2.5 2.5 0 0 0 5 6v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18V8z" {...LINEA} />
      <path d="M14.5 3.5V8H19" {...LINEA} />
      <path d="M8.5 11.5h7M8.5 14.5h7M8.5 17.5h4" fill="none" stroke={AMARILLO} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}
