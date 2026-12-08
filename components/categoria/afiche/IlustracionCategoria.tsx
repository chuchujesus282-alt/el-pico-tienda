import type { IlustracionAfiche } from "@/lib/afiches-categoria";

// Ilustraciones planas del afiche de cada categoría (viewBox 200×200): solo formas rellenas con los colores de la
// marca (tokens de app/globals.css), sin contornos finos, estilo ícono grande. Van dentro del círculo blanco cuando la
// categoría no tiene productos destacados con foto.

const AZUL = "var(--color-pico-azul)";
const AZUL_OSCURO = "var(--color-pico-azul-oscuro)";
const AZUL_CLARO = "var(--color-pico-azul-claro)";
const ROJO = "var(--color-pico-rojo)";
const ROJO_OSCURO = "var(--color-pico-rojo-oscuro)";
// 2026-12-08: sin amarillo; lo que era amarillo va en rojo.
const AMARILLO = "var(--color-pico-rojo)";
const AMARILLO_OSCURO = "var(--color-pico-rojo-oscuro)";
const GRIS = "var(--color-repisa-oscuro)";
const GRIS_CLARO = "var(--color-repisa-claro)";
const AGUA = "var(--color-tinte-pinturas-texto)";
const VERDE = "var(--color-grama)";
const VERDE_CLARO = "var(--color-grama-claro)";
const BLANCO = "var(--color-pico-blanco)";

const DIBUJOS: Record<IlustracionAfiche, React.ReactNode> = {
  // Martillo y llave cruzados.
  herramientas: (
    <>
      <g transform="rotate(45 100 100)">
        <rect x="90" y="40" width="20" height="120" rx="8" fill={GRIS} />
        <circle cx="100" cy="40" r="24" fill={GRIS} />
        <rect x="91" y="18" width="18" height="26" rx="3" fill={BLANCO} />
        <circle cx="100" cy="160" r="20" fill={GRIS} />
        <circle cx="100" cy="160" r="9" fill={BLANCO} />
      </g>
      <g transform="rotate(-45 100 100)">
        <rect x="91" y="72" width="18" height="96" rx="8" fill={ROJO} />
        <rect x="91" y="72" width="18" height="34" fill={AZUL_OSCURO} />
        <rect x="62" y="34" width="76" height="34" rx="7" fill={AZUL} />
        <rect x="62" y="34" width="22" height="34" rx="5" fill={AZUL_OSCURO} />
      </g>
    </>
  ),
  // Bloque y saco de cemento.
  construccion: (
    <>
      <rect x="22" y="104" width="92" height="56" rx="5" fill={GRIS_CLARO} />
      <rect x="32" y="116" width="30" height="32" rx="3" fill={GRIS} />
      <rect x="74" y="116" width="30" height="32" rx="3" fill={GRIS} />
      <path d="M112 66 Q110 56 122 54 L168 54 Q180 56 178 66 L182 158 Q182 166 172 166 L118 166 Q108 166 108 158 Z" fill={AMARILLO_OSCURO} />
      <path d="M118 58 L172 58 L176 160 L114 160 Z" fill={AMARILLO} />
      <rect x="124" y="92" width="42" height="30" rx="4" fill={ROJO} />
      <rect x="132" y="102" width="26" height="10" rx="2" fill={BLANCO} />
    </>
  ),
  // Tornillo y tuerca.
  tornilleria: (
    <>
      <g transform="rotate(-35 100 100)">
        <rect x="70" y="26" width="60" height="26" rx="6" fill={AZUL} />
        <rect x="96" y="30" width="8" height="18" rx="2" fill={AZUL_OSCURO} />
        <rect x="86" y="52" width="28" height="96" fill={GRIS} />
        {[60, 76, 92, 108, 124].map((y) => (
          <rect key={y} x="82" y={y} width="36" height="7" rx="3" fill={GRIS_CLARO} />
        ))}
        <path d="M86 148 L114 148 L100 172 Z" fill={GRIS} />
      </g>
      <polygon points="150,118 172,130 172,154 150,166 128,154 128,130" fill={AMARILLO} />
      <circle cx="150" cy="142" r="10" fill={BLANCO} />
    </>
  ),
  // Candado.
  cerrajeria: (
    <>
      <path d="M62 96 L62 70 Q62 34 100 34 Q138 34 138 70 L138 96 L118 96 L118 70 Q118 54 100 54 Q82 54 82 70 L82 96 Z" fill={GRIS} />
      <rect x="44" y="90" width="112" height="86" rx="14" fill={AMARILLO} />
      <rect x="44" y="90" width="112" height="16" rx="8" fill={AMARILLO_OSCURO} />
      <circle cx="100" cy="128" r="12" fill={AZUL_OSCURO} />
      <rect x="95" y="132" width="10" height="24" rx="4" fill={AZUL_OSCURO} />
    </>
  ),
  // Bombillo con rayo.
  electricidad: (
    <>
      <circle cx="100" cy="80" r="52" fill={AMARILLO} />
      <path d="M74 112 Q100 128 126 112 L122 134 L78 134 Z" fill={AMARILLO} />
      <path d="M106 46 L82 88 L100 88 L92 118 L120 74 L102 74 Z" fill={AZUL_OSCURO} />
      <rect x="78" y="138" width="44" height="10" rx="5" fill={GRIS} />
      <rect x="80" y="152" width="40" height="10" rx="5" fill={GRIS_CLARO} />
      <rect x="88" y="166" width="24" height="10" rx="5" fill={AZUL_OSCURO} />
    </>
  ),
  // Grifo con gotas.
  griferia: (
    <>
      <rect x="20" y="78" width="22" height="50" rx="5" fill={GRIS} />
      <rect x="38" y="86" width="96" height="30" rx="10" fill={GRIS_CLARO} />
      <path d="M116 86 Q156 86 156 120 L156 134 L132 134 L132 122 Q132 116 124 116 L116 116 Z" fill={GRIS_CLARO} />
      <rect x="80" y="62" width="12" height="26" fill={GRIS} />
      <rect x="62" y="52" width="48" height="14" rx="7" fill={AZUL} />
      <rect x="130" y="134" width="28" height="8" rx="3" fill={GRIS} />
      <path d="M144 150 Q152 162 152 168 A8 8 0 0 1 136 168 Q136 162 144 150 Z" fill={AGUA} />
      <path d="M144 178 Q148 184 148 187 A4 4 0 0 1 140 187 Q140 184 144 178 Z" fill={AGUA} />
    </>
  ),
  // Tobo de pintura y rodillo.
  pinturas: (
    <>
      <path d="M38 78 L132 78 L124 170 Q123 176 116 176 L54 176 Q47 176 46 170 Z" fill={AZUL_CLARO} />
      <rect x="34" y="70" width="102" height="14" rx="5" fill={GRIS} />
      <path d="M40 70 Q85 22 130 70" fill="none" stroke={GRIS} strokeWidth="6" />
      <rect x="48" y="110" width="74" height="34" fill={AZUL} />
      <rect x="56" y="120" width="40" height="14" rx="2" fill={AMARILLO} />
      <g transform="rotate(30 150 60)">
        <rect x="118" y="34" width="66" height="26" rx="8" fill={ROJO} />
        <rect x="146" y="60" width="9" height="26" fill={GRIS} />
        <rect x="142" y="84" width="17" height="52" rx="7" fill={AZUL_OSCURO} />
      </g>
    </>
  ),
  // Matera con planta.
  "hogar-y-jardin": (
    <>
      <path d="M100 118 Q58 104 52 56 Q92 60 100 112 Z" fill={VERDE} />
      <path d="M100 118 Q142 104 148 56 Q108 60 100 112 Z" fill={VERDE_CLARO} />
      <path d="M100 122 Q86 82 100 40 Q114 82 100 122 Z" fill={VERDE} />
      <rect x="54" y="116" width="92" height="18" rx="4" fill={ROJO_OSCURO} />
      <path d="M60 134 L140 134 L130 178 Q129 182 124 182 L76 182 Q71 182 70 178 Z" fill={ROJO} />
    </>
  ),
  // Casco.
  "seguridad-industrial": (
    <>
      <path d="M38 128 Q38 56 100 52 Q162 56 162 128 Z" fill={AMARILLO} />
      <rect x="92" y="50" width="16" height="78" rx="5" fill={AMARILLO_OSCURO} />
      <rect x="22" y="124" width="156" height="18" rx="9" fill={AMARILLO_OSCURO} />
      <path d="M56 142 L144 142 L140 152 Q100 164 60 152 Z" fill={AZUL_OSCURO} />
    </>
  ),
  // Caucho.
  vehiculos: (
    <>
      <circle cx="100" cy="100" r="74" fill={AZUL_OSCURO} />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x="94" y="22" width="12" height="16" rx="3" fill={AZUL} transform={`rotate(${i * 22.5} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="44" fill={GRIS_CLARO} />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x="95" y="62" width="10" height="34" rx="4" fill={GRIS} transform={`rotate(${i * 72} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="14" fill={ROJO} />
    </>
  ),
};

export default function IlustracionCategoria({ tipo, className = "" }: { tipo: IlustracionAfiche; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden focusable="false">
      {DIBUJOS[tipo]}
    </svg>
  );
}
