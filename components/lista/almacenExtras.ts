"use client";

import { useCallback, useSyncExternalStore } from "react";

// Líneas de "Pega tu lista" que no se encontraron (o que el cliente marcó "pregúntale a la tienda"): no van al
// carrito, pero sí al mensaje de WhatsApp del pedido como "También necesito: …" (components/finalizar-pedido/).
// Se guardan en el navegador (localStorage `el-pico:lista-extra`) al tocar "Agregar todo al carrito".

const CLAVE = "el-pico:lista-extra";
const EVENTO = "el-pico:lista-extra";
const VACIO: string[] = [];

let ultimoTexto: string | null = null;
let ultimoValor: string[] = VACIO;

function leer(): string[] {
  let texto: string | null = null;
  try {
    texto = window.localStorage.getItem(CLAVE);
  } catch {
    return VACIO;
  }
  if (texto === ultimoTexto) return ultimoValor;
  ultimoTexto = texto;
  try {
    const dato: unknown = JSON.parse(texto ?? "[]");
    ultimoValor = Array.isArray(dato) ? dato.filter((l): l is string => typeof l === "string" && l.trim() !== "").slice(0, 50) : VACIO;
  } catch {
    ultimoValor = VACIO;
  }
  return ultimoValor;
}

function suscribir(avisar: () => void) {
  window.addEventListener("storage", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

/** Guarda (reemplaza) las líneas extra. Vacío: las borra. */
export function guardarExtras(lineas: string[]) {
  try {
    if (lineas.length) window.localStorage.setItem(CLAVE, JSON.stringify(lineas.slice(0, 50)));
    else window.localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento (modo privado): no quedan guardadas.
  }
  window.dispatchEvent(new Event(EVENTO));
}

/** Las líneas extra guardadas y cómo quitarlas (una o todas). */
export function useExtrasLista() {
  const extras = useSyncExternalStore(suscribir, leer, () => VACIO);
  const quitar = useCallback((linea?: string) => guardarExtras(linea === undefined ? [] : leer().filter((l) => l !== linea)), []);
  return { extras, quitar };
}
