import type { ComponentPropsWithoutRef } from "react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import styles from "./PanelPlano.module.css";

/** Etiqueta de arriba del panel ("01 / HORARIO · …"): IBM Plex Mono 11px, el número en amarillo obra, el resto en blanco al 60 %. */
export function EtiquetaPanel({ numero, texto }: { numero: string; texto: string }) {
  return (
    <p className={`${plexMono.className} titulo-etiqueta text-[11px] leading-none tracking-[.18em]`}>
      <span className="text-amarillo-obra">{numero}</span>
      <span className="text-pico-blanco/60"> / {texto}</span>
    </p>
  );
}

/**
 * Panel azul de "plano técnico": fondo pico-azul con cuadrícula sutil, bordes de 22px, texto blanco y escuadras
 * amarillo obra arriba a la izquierda y abajo a la derecha. Lo usa /horario (PanelHorario); pensado también para
 * Contacto. Acepta los atributos de un <section> (aria-label, id…).
 */
export default function PanelPlano({ children, className = "", ...resto }: ComponentPropsWithoutRef<"section">) {
  return (
    <section {...resto} className={`${styles.panel} ${className}`}>
      <span className={`${styles.escuadra} ${styles.arriba}`} aria-hidden />
      <span className={`${styles.escuadra} ${styles.abajo}`} aria-hidden />
      <div className="relative">{children}</div>
    </section>
  );
}
