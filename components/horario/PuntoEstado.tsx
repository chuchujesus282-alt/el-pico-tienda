import styles from "./PuntoEstado.module.css";

/**
 * Punto que late delante de "Abierto/Cerrado" sobre fondo oscuro (paneles de /horario y /contacto): verde claro si
 * está abierta, rojo pico si está cerrada. `tamano` en px (12 por defecto).
 */
export default function PuntoEstado({ abierta, tamano = 12 }: { abierta: boolean; tamano?: number }) {
  return (
    <span
      className={`${styles.punto} ${abierta ? "text-estado-abierto-claro" : "text-pico-rojo"}`}
      style={{ width: tamano, height: tamano }}
      aria-hidden
    />
  );
}
