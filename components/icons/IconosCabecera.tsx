// Íconos de línea de la CABECERA azul (2026-12-07): trazo blanco de 1.8 con puntas y uniones redondeadas, sin
// rellenos de color y con un solo detalle en `rojo-claro` (2026-12-08; antes amarillo). El carrito va todo en blanco. Solo los usa la cabecera
// (Entregar en, Pega tu lista, Calculadoras, Favoritos, Mi cuenta, Carrito); en las páginas claras siguen los duotono de
// IconosPico.tsx. viewBox 24×24; el tamaño lo da `className`. Decorativos: aria-hidden.

type Props = { className?: string };

const BLANCO = { fill: "none", stroke: "var(--color-pico-blanco)", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const AMARILLO = { ...BLANCO, stroke: "var(--color-rojo-claro)" } as const; // el detalle (antes amarillo)

function Svg({ className = "", children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** "Entregar en": camión con las ruedas amarillas. */
export function IconoEntregaLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M12.5 15.5V6.5h-10v9h2M12.5 9.5h4l3.5 3.5v2.5h-1.5M8.5 15.5h6" {...BLANCO} />
      <circle cx="6.5" cy="15.5" r="2" {...AMARILLO} />
      <circle cx="16.5" cy="15.5" r="2" {...AMARILLO} />
    </Svg>
  );
}

/** Pega tu lista: hoja con los renglones rojos. */
export function IconoListaLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M14.5 3.5H7.5A2.5 2.5 0 0 0 5 6v12a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18V8z" {...BLANCO} />
      <path d="M14.5 3.5V8H19" {...BLANCO} />
      <path d="M8.5 11.5h7M8.5 14.5h7M8.5 17.5h4" {...AMARILLO} />
    </Svg>
  );
}

/** Calculadoras: cinta métrica con el ojo rojo. */
export function IconoCintaLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M16 13.5V9.5A3.5 3.5 0 0 0 12.5 6h-6A3.5 3.5 0 0 0 3 9.5v5A3.5 3.5 0 0 0 6.5 18H21v-3h-5" {...BLANCO} />
      <circle cx="9.5" cy="12" r="2.4" {...AMARILLO} />
    </Svg>
  );
}

/** Favoritos: corazón con el brillo rojo. */
export function IconoFavoritoLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" {...BLANCO} />
      <path d="M8 10.2a2 2 0 0 1 1.6-1.6" {...AMARILLO} />
    </Svg>
  );
}

/** Mi cuenta (sin sesión): persona con el casco rojo. */
export function IconoCascoLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5" {...BLANCO} />
      <path d="M8.9 10.2a3.1 3.1 0 0 0 6.2 0" {...BLANCO} />
      <path d="M7.6 8.2a4.4 4.4 0 0 1 8.8 0M6.5 8.2h11M12 3.8v1.9" {...AMARILLO} />
    </Svg>
  );
}

/** Carrito: todo en blanco (va sobre el botón rojo). */
export function IconoCarritoLinea({ className }: Props) {
  return (
    <Svg className={className}>
      <path d="M2.8 4h2.6l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.5a1.5 1.5 0 0 0 1.5-1.2L19.8 7H6.1" {...BLANCO} />
      <circle cx="9.5" cy="19.2" r="1.3" {...BLANCO} />
      <circle cx="16.5" cy="19.2" r="1.3" {...BLANCO} />
    </Svg>
  );
}
