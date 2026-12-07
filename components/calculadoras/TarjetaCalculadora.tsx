import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Plano from "@/components/icons/pico/Plano";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import type { Calculadora } from "@/lib/calculadoras/tipos";
import styles from "./TarjetaCalculadora.module.css";

type Props = {
  calculadora: Calculadora;
  /** Nombre del grupo ("Obra gris"…), en la píldora blanca sobre la foto. */
  grupo?: string;
  prioritaria?: boolean;
};

/**
 * Tarjeta del listado de calculadoras (rediseño): foto de 150px arriba con la píldora de su grupo, título de 16.5px,
 * descripción y "Calcular →" en rojo. Toda la tarjeta es el enlace. Al pasar el mouse, el efecto de plano de siempre
 * (TarjetaCalculadora.module.css: sube, sombra azul, zoom de la foto, cuadrícula y nombre).
 */
export default function TarjetaCalculadora({ calculadora, grupo, prioritaria = false }: Props) {
  const Icono = calculadora.icono;
  return (
    <Link
      href={`/calculadoras/${calculadora.slug}`}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[18px] bg-pico-blanco sombra-flota focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${styles.tarjeta}`}
    >
      {/* Foto de los materiales de ese trabajo (public/calculadoras/); sin foto, fondo azul con el plano del ícono. */}
      <div className="relative h-[150px] overflow-hidden bg-gradient-to-br from-pico-azul to-pico-azul-oscuro">
        {calculadora.imagen ? (
          <Image
            src={calculadora.imagen}
            alt=""
            fill
            loading={prioritaria ? "eager" : undefined}
            fetchPriority={prioritaria ? "high" : undefined}
            sizes="(min-width: 1024px) 33vw, 50vw"
            className={`object-cover ${styles.foto}`}
          />
        ) : (
          <Plano Icono={Icono} className="absolute top-1/2 left-1/2 w-28 -translate-1/2" />
        )}
        <span className={styles.capa} aria-hidden />
        <span className={`${plexMono.className} ${styles.nombre}`} aria-hidden>
          {calculadora.titulo}
        </span>
        {grupo && (
          <span className="absolute top-2.5 left-2.5 rounded-chip bg-pico-blanco px-2.5 py-1 text-[10.5px] max-md:text-[11px] leading-none font-semibold text-pico-azul shadow-[0_4px_10px_-4px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_40%,transparent)]">
            {grupo}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-pico-rojo transition-transform duration-300 group-hover:scale-x-100" aria-hidden />
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="text-[15px] leading-tight font-bold text-pico-azul sm:text-[16.5px]">{calculadora.titulo}</h3>
        <p className="mt-1.5 line-clamp-3 flex-1 text-[13px] leading-snug text-gris-texto sm:text-sm">{calculadora.descripcion}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-pico-rojo">
          Calcular
          <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
