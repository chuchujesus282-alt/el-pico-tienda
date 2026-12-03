import { describe, expect, it } from "vitest";
import { HORARIO } from "@/lib/horario";
import { SEMANA_TIPO, duracion, enRegla, franjaCorta, jornadaHoy, semanaActual } from "@/lib/jornada";

// Caracas está en UTC-4 todo el año.
const caracas = (fecha: string, hora: string) => new Date(`${fecha}T${hora}:00-04:00`);

describe("enRegla", () => {
  it("6:00 es el 0 %, 20:00 el 100 % y no se sale", () => {
    expect(enRegla(6 * 60)).toBe(0);
    expect(enRegla(20 * 60)).toBe(100);
    expect(enRegla(13 * 60)).toBe(50);
    expect(enRegla(2 * 60)).toBe(0);
    expect(enRegla(23 * 60)).toBe(100);
  });
});

describe("duracion y franjaCorta", () => {
  it("escribe horas y minutos", () => {
    expect(duracion(772)).toBe("12 h 52 min");
    expect(duracion(45)).toBe("45 min");
    expect(duracion(180)).toBe("3 h");
  });
  it("horas cortas de 24 h", () => {
    expect(franjaCorta({ abre: 480, cierra: 1020 })).toBe("8–17");
    expect(franjaCorta({ abre: 510, cierra: 900 })).toBe("8:30–15");
  });
});

describe("jornadaHoy", () => {
  it("abierto: cuenta hasta el cierre de hoy", () => {
    const j = jornadaHoy(caracas("2026-12-02", "10:00")); // miércoles
    expect(j.abierta).toBe(true);
    expect(j.subtitulo).toBe("Hoy de 8:00 a. m. a 5:00 p. m. · cierra en 7 h");
    expect(j.cambio).toBe("cierra 5:00 p. m.");
  });
  it("antes de abrir: cuenta hasta la apertura de hoy", () => {
    const j = jornadaHoy(caracas("2026-12-02", "07:15"));
    expect(j.abierta).toBe(false);
    expect(j.subtitulo).toBe("Hoy de 8:00 a. m. a 5:00 p. m. · abre en 45 min");
    expect(j.cambio).toBe("abre 8:00 a. m.");
  });
  it("después de cerrar: cuenta hasta la apertura de mañana", () => {
    const j = jornadaHoy(caracas("2026-12-02", "19:08"));
    expect(j.abierta).toBe(false);
    expect(j.faltan).toBe(772);
    expect(j.subtitulo).toBe("Hoy de 8:00 a. m. a 5:00 p. m. · abre en 12 h 52 min");
  });
  it("sábado en la noche: el domingo abre a las 9:00", () => {
    const j = jornadaHoy(caracas("2026-12-05", "20:00"));
    expect(j.subtitulo).toBe("Hoy de 8:00 a. m. a 3:00 p. m. · abre en 13 h");
    expect(j.cambio).toBe("abre mañana 9:00 a. m.");
  });
});

describe("semanaActual", () => {
  it("lunes a domingo con el horario de cada día y hoy marcado", () => {
    const semana = semanaActual(caracas("2026-12-02", "10:00")); // miércoles
    expect(semana.map((d) => d.corto)).toEqual(["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"]);
    expect(semana.findIndex((d) => d.hoy)).toBe(2);
    expect(semana[0].franja).toEqual(HORARIO.semana.franja);
    expect(semana[5].franja).toEqual(HORARIO["sabado-feriado"].franja);
    expect(semana[6].franja).toEqual(HORARIO.domingo.franja);
  });
  it("un feriado entre semana usa el horario de sábado", () => {
    const semana = semanaActual(caracas("2026-10-14", "10:00")); // el lunes 12 de octubre es feriado
    expect(semana[0].franja).toEqual(HORARIO["sabado-feriado"].franja);
    expect(semana[1].franja).toEqual(HORARIO.semana.franja);
  });
  it("domingo: es el último de su semana", () => {
    const semana = semanaActual(caracas("2026-12-06", "10:00"));
    expect(semana.findIndex((d) => d.hoy)).toBe(6);
  });
  it("la semana sin fecha es la de siempre", () => {
    expect(SEMANA_TIPO.map((d) => franjaCorta(d.franja))).toEqual(["8–17", "8–17", "8–17", "8–17", "8–17", "8–15", "9–14"]);
  });
});
