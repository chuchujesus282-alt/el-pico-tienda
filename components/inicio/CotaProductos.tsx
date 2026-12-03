import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { cifraAproximada } from "@/lib/formato";
import styles from "./CotaProductos.module.css";

/** Datos de la cota de un banner del carrusel. */
export type DatosCota = {
  /** Total de productos de la categoría (el mismo de "Mostrando 24 de N" en su página). */
  total: number;
  /** Texto corto de la categoría (textosCategoria). */
  descripcion?: string;
  /** Solo etiqueta y cifra, arriba entre el título y los productos (banners cuya foto llega a la esquina). */
  compacta?: boolean;
};

type Props = DatosCota & {
  /** "01": el mismo número de la estación de la cinta métrica. */
  numero: string;
  /** "Pinturas": el mismo nombre de la estación. */
  nombre: string;
  activa: boolean;
};

/**
 * "Cota de plano" sobre el carrusel del inicio: cuántos productos tiene la categoría del banner ("+2.900"). Solo desde
 * 1024px (en pantallas menores taparía el banner). La dibuja CarruselBanners, una por diapositiva; solo se ve la activa.
 */
export default function CotaProductos({ total, descripcion, compacta = false, numero, nombre, activa }: Props) {
  return (
    <div
      className={`${styles.cota} ${compacta ? styles.centro : styles.derecha} ${activa ? styles.activa : ""} hidden lg:block`}
      aria-hidden={!activa}
    >
      <span className={`${styles.escuadra} ${styles.arriba}`} aria-hidden />
      <span className={`${styles.escuadra} ${styles.abajo}`} aria-hidden />
      <p className={`${plexMono.className} text-[10.5px] leading-none tracking-[.16em] text-amarillo-obra uppercase`}>
        {numero} / {nombre}
      </p>
      <p className="mt-1.5 text-[46px] leading-none font-bold">
        {cifraAproximada(total)}
        <span className="sr-only"> productos en catálogo</span>
      </p>
      {!compacta && (
        <>
          {descripcion && <p className="mt-2 text-[13px] leading-snug text-pico-blanco/85">{descripcion}</p>}
          <p className={`${plexMono.className} ${styles.lineaCota} mt-2.5 text-[10px] leading-none text-pico-blanco/60 uppercase`} aria-hidden>
            Productos en catálogo
          </p>
        </>
      )}
    </div>
  );
}
