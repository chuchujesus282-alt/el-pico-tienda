"use client";

import { useSyncExternalStore } from "react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import PanelPlano from "@/components/ui/PanelPlano";
import { FIN_REGLA, INICIO_REGLA, SEMANA_TIPO, enRegla, franjaCorta, jornadaHoy, semanaActual } from "@/lib/jornada";
import styles from "./PanelHorario.module.css";

// Como HorarioEnVivo: la hora es la del navegador (en Caracas, lib/horario.ts), se revisa cada 30 s y el texto
// cambia cada minuto. En el servidor no se sabe la hora: se dibuja el panel sin estado y la semana de siempre.
function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 30_000);
  return () => clearInterval(id);
}
const minutoActual = () => Math.floor(Date.now() / 60_000);
const enServidor = () => null;

/** Marcas de la regla: una por cuarto de hora de 6:00 a 20:00; las de hora entera, largas. */
const MARCAS = Array.from({ length: (FIN_REGLA - INICIO_REGLA) / 15 + 1 }, (_, i) => INICIO_REGLA + i * 15);
/** Horas escritas bajo la regla, cada 2 h. */
const HORAS = Array.from({ length: (FIN_REGLA - INICIO_REGLA) / 120 + 1 }, (_, i) => INICIO_REGLA + i * 120);

const mono = plexMono.className;

/**
 * Panel de jornada de /horario: si está abierto ahora, cuánto falta para abrir o cerrar, la regla de hoy (6:00 a
 * 20:00) y la semana. Todo sale de lib/horario.ts a través de lib/jornada.ts (nada escrito a mano aquí).
 */
export default function PanelHorario() {
  const minuto = useSyncExternalStore(suscribir, minutoActual, enServidor);
  const ahora = minuto === null ? null : new Date(minuto * 60_000);
  const jornada = ahora ? jornadaHoy(ahora) : null;
  const semana = ahora ? semanaActual(ahora) : SEMANA_TIPO;
  const ahoraEnRegla = jornada && jornada.minutos >= INICIO_REGLA && jornada.minutos <= FIN_REGLA ? jornada.minutos : null;

  return (
    <PanelPlano aria-label="Horario de hoy y de la semana">
      <p className={`${mono} text-[11px] leading-none tracking-[.18em]`}>
        <span className="text-amarillo-obra">01</span>
        <span className="text-pico-blanco/60"> / HORARIO · CARACAS UTC−4</span>
      </p>

      {/* Título y subtítulo: solo en el navegador (dependen de la hora); el alto queda reservado. Sin role="status":
          la tabla de abajo (HorarioEnVivo) ya anuncia "Abierto/Cerrado ahora". */}
      <div className="mt-4 min-h-[4.75rem]">
        {jornada && (
          <>
            <h2 className="flex items-center gap-3 text-[34px] leading-tight font-bold">
              <span className={`${styles.punto} ${jornada.abierta ? "text-estado-abierto-claro" : "text-pico-rojo"}`} aria-hidden />
              {jornada.abierta ? "Abierto ahora" : "Cerrado ahora"}
            </h2>
            <p className="mt-1 text-[14.5px] text-pico-blanco/80">{jornada.subtitulo}</p>
          </>
        )}
      </div>

      {/* Regla del día. Decorativa: la tabla de abajo dice lo mismo en texto. */}
      <div className={`${mono} mt-7`} aria-hidden>
        <div className={styles.regla}>
          <span className={styles.base} />
          {MARCAS.map((m) => (
            <span key={m} className={`${styles.marca} ${m % 60 === 0 ? styles.marcaHora : ""}`} style={{ left: `${enRegla(m)}%` }} />
          ))}
          {jornada && (
            <span
              className={styles.barraHoy}
              style={{ left: `${enRegla(jornada.franja.abre)}%`, width: `${enRegla(jornada.franja.cierra) - enRegla(jornada.franja.abre)}%` }}
            />
          )}
          {ahoraEnRegla !== null && (
            <span className={styles.ahora} style={{ left: `${enRegla(ahoraEnRegla)}%` }}>
              AHORA
            </span>
          )}
        </div>
        <div className={`${styles.horas} text-[10px] text-pico-blanco/60`}>
          {HORAS.map((h) => (
            <span key={h} className={styles.hora} style={{ left: `${enRegla(h)}%` }}>
              {h / 60}:00
            </span>
          ))}
        </div>
      </div>

      {/* Semana: lunes a domingo, cada día con su barra dentro de la franja de 6:00 a 20:00. Siete columnas angostas
          en el teléfono (ahí la hora va sin " h"). */}
      <ul className="mt-7 grid grid-cols-7 gap-1 sm:gap-2" aria-label="Horario de esta semana">
        {semana.map((dia, i) => (
          <li
            key={i}
            className={`flex h-[120px] min-w-0 flex-col rounded-lg border bg-pico-blanco/6 p-1.5 sm:p-2 ${
              dia.hoy ? "border-amarillo-obra" : "border-pico-blanco/10"
            }`}
            aria-current={dia.hoy ? "date" : undefined}
          >
            <span className={`${mono} text-[10.5px] leading-tight font-medium ${dia.hoy ? "text-amarillo-obra" : "text-pico-blanco"}`}>
              {dia.corto}
            </span>
            <span className={`${mono} text-[10px] leading-tight whitespace-nowrap text-pico-blanco/60`}>
              {franjaCorta(dia.franja)}
              <span className="hidden sm:inline"> h</span>
            </span>
            <span className={`${styles.pista} mt-1.5`} aria-hidden>
              <span
                className={styles.barraDia}
                style={{
                  top: `${enRegla(dia.franja.abre)}%`,
                  height: `${enRegla(dia.franja.cierra) - enRegla(dia.franja.abre)}%`,
                  animationDelay: `${i * 70}ms`,
                }}
              />
            </span>
          </li>
        ))}
      </ul>
    </PanelPlano>
  );
}
