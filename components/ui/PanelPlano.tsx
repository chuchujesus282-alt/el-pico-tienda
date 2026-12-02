import type { ComponentPropsWithoutRef } from "react";
import styles from "./PanelPlano.module.css";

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
