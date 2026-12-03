// Cuentas del panel de jornada de /horario (components/horario/PanelHorario.tsx). Lógica pura, con pruebas.
// TODO sale de lib/horario.ts (horas, feriados, abierto/cerrado, hora de Caracas): aquí no se escribe ninguna hora.

import { HORARIO, ahoraEnCaracas, estadoTienda, formatearFranja, formatearHora, tipoDeDia, type Franja } from "./horario";

/** La regla del panel va de 6:00 a 20:00 (minutos desde la medianoche). */
export const INICIO_REGLA = 6 * 60;
export const FIN_REGLA = 20 * 60;

const DIA_MS = 24 * 60 * 60 * 1000; // Caracas no cambia de hora en el año: sumar días en milisegundos es seguro.
const CORTOS = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

/** Dónde cae un minuto del día en la regla de 6:00 a 20:00, de 0 a 100 (sin salirse). */
export function enRegla(minutos: number): number {
  const pos = ((minutos - INICIO_REGLA) / (FIN_REGLA - INICIO_REGLA)) * 100;
  return Math.min(100, Math.max(0, pos));
}

/** 772 → "12 h 52 min"; 45 → "45 min"; 180 → "3 h". */
export function duracion(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** 480 → "8"; 510 → "8:30" (reloj de 24 h, para las cajitas de la semana). */
function horaCorta(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `${h}` : `${h}:${String(m).padStart(2, "0")}`;
}

/** { abre: 480, cierra: 1020 } → "8–17" (el panel le agrega " h"). */
export function franjaCorta({ abre, cierra }: Franja): string {
  return `${horaCorta(abre)}–${horaCorta(cierra)}`;
}

export type Jornada = {
  /** La misma respuesta que el resto del sitio (estadoTienda). */
  abierta: boolean;
  /** Franja de hoy (con feriados: un feriado usa el horario de sábado). */
  franja: Franja;
  /** Hora actual en Caracas, en minutos desde la medianoche. */
  minutos: number;
  /** Minutos que faltan para cerrar (si está abierta) o para abrir (si está cerrada). */
  faltan: number;
  /** "Hoy de 8:00 a. m. a 5:00 p. m. · cierra en 3 h 10 min" */
  subtitulo: string;
  /** El próximo cambio, corto: "cierra 5:00 p. m.", "abre 8:00 a. m." (hoy) o "abre mañana 9:00 a. m.". */
  cambio: string;
};

export function jornadaHoy(ahora: Date): Jornada {
  const hoy = ahoraEnCaracas(ahora);
  const franja = HORARIO[tipoDeDia(hoy)].franja;
  const { abierta } = estadoTienda(ahora);

  let faltan: number;
  let cambio: string;
  if (abierta) {
    faltan = franja.cierra - hoy.minutos;
    cambio = `cierra ${formatearHora(franja.cierra)}`;
  } else if (hoy.minutos < franja.abre) {
    faltan = franja.abre - hoy.minutos;
    cambio = `abre ${formatearHora(franja.abre)}`;
  } else {
    // Ya cerró: cuenta hasta la apertura de mañana (que puede ser sábado, feriado o domingo).
    const abreManana = HORARIO[tipoDeDia(ahoraEnCaracas(new Date(ahora.getTime() + DIA_MS)))].franja.abre;
    faltan = 24 * 60 - hoy.minutos + abreManana;
    cambio = `abre mañana ${formatearHora(abreManana)}`;
  }

  return {
    abierta,
    franja,
    minutos: hoy.minutos,
    faltan,
    subtitulo: `Hoy de ${formatearFranja(franja)} · ${abierta ? "cierra" : "abre"} en ${duracion(faltan)}`,
    cambio,
  };
}

export type DiaDeLaSemana = { corto: string; franja: Franja; hoy: boolean };

/** Lunes a domingo de la semana de hoy (en Caracas), cada día con su horario real (los feriados cuentan). */
export function semanaActual(ahora: Date): DiaDeLaSemana[] {
  const hoy = ahoraEnCaracas(ahora);
  const desdeLunes = (hoy.diaSemana + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const dia = ahoraEnCaracas(new Date(ahora.getTime() + (i - desdeLunes) * DIA_MS));
    return { corto: CORTOS[dia.diaSemana], franja: HORARIO[tipoDeDia(dia)].franja, hoy: i === desdeLunes };
  });
}

/** Semana sin fecha (para dibujar en el servidor, antes de saber el día): lunes a viernes, sábado y domingo. */
export const SEMANA_TIPO: DiaDeLaSemana[] = [1, 2, 3, 4, 5, 6, 0].map((d) => ({
  corto: CORTOS[d],
  franja: HORARIO[d === 0 ? "domingo" : d === 6 ? "sabado-feriado" : "semana"].franja,
  hoy: false,
}));
