"use client";

import { useSyncExternalStore } from "react";

// La hora del navegador, revisada cada 30 s (el valor cambia una vez por minuto). En el servidor no se sabe la hora
// del cliente: devuelve null y el componente dibuja su versión sin estado. Lo usan PanelHorario y ChipEstadoTienda.
function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 30_000);
  return () => clearInterval(id);
}
const minutoActual = () => Math.floor(Date.now() / 60_000);
const enServidor = () => null;

/** El momento actual redondeado al minuto, o null en el servidor (y en el primer dibujo antes de hidratar). */
export function useMinuto(): Date | null {
  const minuto = useSyncExternalStore(suscribir, minutoActual, enServidor);
  return minuto === null ? null : new Date(minuto * 60_000);
}
