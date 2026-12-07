"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import BotonFavorito from "@/components/favoritos/BotonFavorito";
import { useMinuto } from "@/components/horario/useMinuto";
import IconoMensaje from "@/components/icons/pico/IconoMensaje";
import { IconoEntrega } from "@/components/icons/IconosPico";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { jornadaHoy } from "@/lib/jornada";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import CodigoCompartir from "./CodigoCompartir";
import { type DatosMedida, useMedidaElegida } from "./MedidaElegida";

// Piezas de la página de producto que siguen a la medida elegida (MedidaElegida.tsx) o a la hora del navegador.
// `datos`: por código, lo que cambia con la medida (en un producto suelto, una sola entrada).

type ConDatos = { codigo: string; datos: Record<string, DatosMedida> };

/** Favorito redondo blanco de 44px arriba a la derecha de la foto (de la medida elegida). */
export function FavoritoFoto({ codigo, datos }: ConDatos) {
  const { id } = useMedidaElegida(codigo);
  return <BotonFavorito productoId={id} titulo={datos[id]?.titulo ?? ""} className="top-4! right-4! [&>button]:size-11! [&_svg]:size-[22px]!" />;
}

/** "Ref. 05708 · ⧉ 3M0015 · Compartir", bajo el título. */
export function LineaCodigo({ codigo, datos }: ConDatos) {
  const { id } = useMedidaElegida(codigo);
  const referencia = datos[id]?.referencia;
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-gris-azulado">
      {referencia && (
        <>
          <span>Ref. {referencia}</span>
          <i className="size-[3px] rounded-full bg-campo-borde" aria-hidden />
        </>
      )}
      <CodigoCompartir codigo={id} titulo={datos[id]?.titulo ?? ""} />
    </div>
  );
}

type FilaFicha = { etiqueta: string; valor: string | null };

/**
 * "Ficha técnica": marca, referencia, medida, tipo y código en una cuadrícula de 3 columnas (etiqueta pequeña en IBM
 * Plex Mono arriba, valor debajo). Solo los datos que tiene el producto: no se inventa nada.
 */
export function FichaTecnica({ codigo, datos, marca, tipo }: ConDatos & { marca: string | null; tipo: string | null }) {
  const { id } = useMedidaElegida(codigo);
  const filas: FilaFicha[] = [
    { etiqueta: "Marca", valor: marca },
    { etiqueta: "Referencia", valor: datos[id]?.referencia ?? null },
    { etiqueta: "Medida", valor: datos[id]?.medida ?? null },
    { etiqueta: "Tipo", valor: tipo },
    { etiqueta: "Código El Pico", valor: id },
  ].filter((f) => f.valor);
  return (
    <section aria-labelledby="titulo-ficha" className="mt-5 rounded-[22px] border border-gris-borde/70 bg-pico-blanco px-5 py-5 md:px-[22px]">
      <h2 id="titulo-ficha" className="mb-3.5 flex items-center gap-2.5 text-base font-bold text-pico-azul">
        <span className="grid size-5 place-items-center" aria-hidden>
          <svg viewBox="0 0 24 24" className="size-5">
            <rect x="4" y="3.5" width="16" height="17" rx="3" fill="var(--color-pico-azul-claro)" stroke="var(--color-pico-azul)" strokeWidth="1.8" />
            <path d="M8 9h8M8 13h8M8 17h5" fill="none" stroke="var(--color-pico-azul)" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        Ficha técnica
      </h2>
      <dl className="grid grid-cols-2 border-t border-gris-borde/70 sm:grid-cols-3">
        {filas.map((f) => (
          <div key={f.etiqueta} className="border-b border-gris-borde/70 pt-3 pr-3 pb-2.5">
            <dt className={`${plexMono.className} text-[10px] max-md:text-[11px] tracking-[0.12em] text-gris-azulado uppercase`}>{f.etiqueta}</dt>
            <dd className="mt-0.5 text-[14.5px] font-semibold break-words text-pico-azul">{f.valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Fila({ icono, titulo, texto, enlace }: { icono: ReactNode; titulo: string; texto: ReactNode; enlace: ReactNode }) {
  return (
    <li className="flex items-center gap-3.5 border-b border-gris-borde/70 py-3.5 last:border-b-0">
      <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-pico-blanco text-pico-azul shadow-[inset_0_0_0_1.5px_var(--color-campo-borde)]" aria-hidden>
        {icono}
      </span>
      <div className="min-w-0 flex-1">
        <b className="block text-[14.5px] text-pico-azul">{titulo}</b>
        <span className="mt-0.5 block text-[12.5px] text-gris-azulado">{texto}</span>
      </div>
      {enlace}
    </li>
  );
}

// area-tactil: "Ver mapa", "Elegir" y "Escribir" se tocan con 44×44px aunque se vean chicos (2026-12-07).
const claseEnlace = "area-tactil shrink-0 text-[12.5px] font-semibold whitespace-nowrap text-tinte-pinturas-texto hover:underline";

/**
 * "Cómo lo recibo": retiro en la tienda (dirección y la próxima apertura o cierre, de lib/tienda.ts y lib/horario.ts,
 * al minuto), delivery (se elige la dirección al finalizar el pedido) y dudas por WhatsApp con el nombre y el código
 * del producto en el mensaje.
 */
export function ComoLoRecibo({ codigo, datos, direccion }: ConDatos & { direccion: string }) {
  const { id } = useMedidaElegida(codigo);
  const ahora = useMinuto();
  const jornada = ahora ? jornadaHoy(ahora) : null;
  const titulo = datos[id]?.titulo ?? "";
  return (
    <section aria-label="Cómo lo recibo" className="mt-5 rounded-[20px] bg-pico-blanco px-[18px] py-1.5 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_6%,transparent)]">
      <ul>
        <Fila
          icono={<Store className="size-5" strokeWidth={1.8} />}
          titulo="Retira en la tienda"
          texto={
            <>
              {direccion}
              {/* La hora depende del navegador: en el servidor queda solo la dirección. */}
              {jornada && <> · {jornada.cambio}</>}
            </>
          }
          enlace={
            <Link href="/ubicanos" className={claseEnlace}>
              Ver mapa
            </Link>
          }
        />
        <Fila
          icono={<IconoEntrega className="size-5" />}
          titulo="Delivery en Caracas"
          texto="Guarda tu dirección y elígela al finalizar el pedido"
          enlace={
            <Link href="/mis-direcciones" className={claseEnlace}>
              Elegir
            </Link>
          }
        />
        <Fila
          icono={<IconoMensaje className="size-5" />}
          titulo="¿Tienes dudas con este producto?"
          texto="Te respondemos por WhatsApp"
          enlace={
            <a
              href={enlaceWhatsApp(`¡Hola, El Pico! Tengo una duda con este producto: ${titulo} (Cód. ${id}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className={claseEnlace}
            >
              Escribir
            </a>
          }
        />
      </ul>
    </section>
  );
}
