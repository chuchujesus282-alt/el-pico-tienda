import { useId } from "react";
import { BLOQUES } from "@/lib/calculadoras/constantes";
import { numero } from "@/lib/calculadoras/util";

// Medidas del dibujo (unidades del viewBox): lugar para las cotas a la izquierda y abajo.
const ANCHO = 400;
const ALTO = 230;
const IZQ = 48;
const ARRIBA = 16;
const DER = 16;
const ABAJO = 42;
// Tope de bloques que se dibujan por fila y por columna: con paredes muy largas los bloques serían rayas.
const MAX_COLUMNAS = 36;
const MAX_FILAS = 22;

type Props = {
  /** Metros (0 o vacío: todavía no hay medida). */
  largo: number;
  alto: number;
  /** Bloque que se dibuja (las medidas salen de BLOQUES de constantes.ts). */
  tipo?: "arcilla" | "concreto";
  className?: string;
};

/**
 * Dibujo de la pared en estilo plano para las calculadoras de paredes (panel de CalculadoraProyecto): fondo azul pico con
 * cuadrícula, la pared a escala con sus bloques amarillos (uno rojo) en hilada trabada y las cotas de largo y alto.
 * Cambia con las medidas. Solo dibuja: el cálculo es el de la calculadora (lib/calculadoras/).
 */
export default function MuroPlano({ largo, alto, tipo = "arcilla", className = "" }: Props) {
  const id = useId();
  const listo = largo > 0 && alto > 0;
  const zonaAncho = ANCHO - IZQ - DER;
  const zonaAlto = ALTO - ARRIBA - ABAJO;

  // La pared a escala dentro de la zona, apoyada abajo a la izquierda.
  const escala = listo ? Math.min(zonaAncho / largo, zonaAlto / alto) : 0;
  const anchoPared = largo * escala;
  const altoPared = alto * escala;
  const x0 = IZQ;
  const y0 = ARRIBA + zonaAlto - altoPared;

  const bloque = BLOQUES[tipo];
  const columnas = listo ? Math.min(MAX_COLUMNAS, Math.max(1, Math.ceil(largo / (bloque.largoM + BLOQUES.juntaM)))) : 0;
  const filas = listo ? Math.min(MAX_FILAS, Math.max(1, Math.ceil(alto / (bloque.altoM + BLOQUES.juntaM)))) : 0;
  const bw = columnas ? anchoPared / columnas : 0;
  const bh = filas ? altoPared / filas : 0;
  const junta = Math.min(1.5, bw * 0.08, bh * 0.08);
  const rojo = { fila: Math.floor(filas / 2), columna: Math.floor(columnas / 2) };

  const bloques: { x: number; y: number; w: number; rojo: boolean }[] = [];
  for (let f = 0; f < filas; f++) {
    // Hilada trabada: las filas impares corren medio bloque.
    const corrimiento = f % 2 === 1 ? -bw / 2 : 0;
    for (let c = 0; c <= columnas; c++) {
      const x = x0 + corrimiento + c * bw;
      if (x >= x0 + anchoPared) continue;
      bloques.push({ x, y: y0 + altoPared - (f + 1) * bh, w: bw, rojo: f === rojo.fila && c === rojo.columna });
    }
  }

  const texto = (valor: number) => `${numero(valor)} m`;

  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      className={className}
      role="img"
      aria-label={listo ? `Pared de ${texto(largo)} de largo por ${texto(alto)} de alto` : "Dibujo de la pared: escribe el largo y el alto"}
    >
      <defs>
        <pattern id={`${id}-cuadricula`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="var(--color-pico-blanco)" strokeOpacity="0.07" />
        </pattern>
        <clipPath id={`${id}-pared`}>
          <rect x={x0} y={y0} width={anchoPared} height={altoPared} />
        </clipPath>
      </defs>
      <rect width={ANCHO} height={ALTO} fill="var(--color-pico-azul)" />
      <rect width={ANCHO} height={ALTO} fill={`url(#${id}-cuadricula)`} />

      {listo ? (
        <>
          <rect x={x0} y={y0} width={anchoPared} height={altoPared} fill="var(--color-pico-azul-oscuro)" />
          <g clipPath={`url(#${id}-pared)`}>
            {bloques.map((b, i) => (
              <rect
                key={i}
                x={b.x + junta / 2}
                y={b.y + junta / 2}
                width={Math.max(0, b.w - junta)}
                height={Math.max(0, bh - junta)}
                rx={Math.min(1.5, bh * 0.1)}
                fill={b.rojo ? "var(--color-pico-rojo)" : "var(--color-amarillo-obra)"}
              />
            ))}
          </g>

          {/* Cota del largo (abajo) y del alto (a la izquierda). */}
          <g stroke="var(--color-pico-blanco)" strokeOpacity="0.75" strokeWidth="1">
            <line x1={x0} y1={y0 + altoPared + 14} x2={x0 + anchoPared} y2={y0 + altoPared + 14} />
            <line x1={x0} y1={y0 + altoPared + 8} x2={x0} y2={y0 + altoPared + 20} />
            <line x1={x0 + anchoPared} y1={y0 + altoPared + 8} x2={x0 + anchoPared} y2={y0 + altoPared + 20} />
            <line x1={x0 - 14} y1={y0} x2={x0 - 14} y2={y0 + altoPared} />
            <line x1={x0 - 20} y1={y0} x2={x0 - 8} y2={y0} />
            <line x1={x0 - 20} y1={y0 + altoPared} x2={x0 - 8} y2={y0 + altoPared} />
          </g>
          <g fill="var(--color-pico-blanco)" fontSize="12" fontFamily="var(--font-plex-mono, monospace)" fontWeight="500">
            <text x={x0 + anchoPared / 2} y={y0 + altoPared + 32} textAnchor="middle">
              {texto(largo)}
            </text>
            <text x={x0 - 22} y={y0 + altoPared / 2} textAnchor="middle" transform={`rotate(-90 ${x0 - 22} ${y0 + altoPared / 2})`}>
              {texto(alto)}
            </text>
          </g>
        </>
      ) : (
        <text
          x={ANCHO / 2}
          y={ALTO / 2}
          textAnchor="middle"
          fill="var(--color-pico-blanco)"
          fillOpacity="0.75"
          fontSize="13"
          fontFamily="var(--font-plex-mono, monospace)"
        >
          Escribe el largo y el alto
        </text>
      )}
    </svg>
  );
}
