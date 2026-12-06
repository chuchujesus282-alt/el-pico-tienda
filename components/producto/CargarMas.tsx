"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Producto } from "@/types/catalogo";
import GrillaProductos from "./GrillaProductos";

type Props = {
  /** Cuántos se ven ya en el teléfono (los de la página). También es desde dónde se pide lo siguiente. */
  mostrados: number;
  /** Total de la lista (con los filtros puestos). */
  total: number;
  /** /api/listado con los parámetros de la página, sin `desde` (app/api/listado/route.ts). */
  url: string;
  /** Las tarjetas sin la etiqueta de categoría (página de una categoría). */
  sinCategoria?: boolean;
};

const miles = new Intl.NumberFormat("es-VE");

/**
 * SOLO en el teléfono (bajo 768px), en lugar de la paginación con números: "Mostrando 48 de 2.713" y "Cargar más",
 * que agrega los siguientes 24 debajo. En la computadora no se dibuja (allí sigue la paginación de siempre). Lo nuevo
 * se pierde al cambiar un filtro u orden (la página se vuelve a armar desde el comienzo).
 */
export default function CargarMas({ mostrados, total, url, sinCategoria = false }: Props) {
  const [extra, setExtra] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const vistos = mostrados + extra.length;

  const cargar = async () => {
    setCargando(true);
    setError(false);
    try {
      const respuesta = await fetch(`${url}&desde=${vistos}`);
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      const { productos } = (await respuesta.json()) as { productos: Producto[] };
      // Sin repetir (si la lista cambió en el servidor entre una tanda y otra).
      setExtra((previos) => {
        const ya = new Set(previos.map((p) => p.id));
        return [...previos, ...productos.filter((p) => !ya.has(p.id))];
      });
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  };

  if (total <= 0) return null;

  return (
    <div className="md:hidden">
      {extra.length > 0 && <GrillaProductos productos={extra} sinCategoria={sinCategoria} className="mt-3" />}
      {/* Mientras llegan los siguientes: 4 tarjetas esqueleto en su lugar (no un hueco). */}
      {cargando && <GrillaProductos productos={[]} cargando cantidadEsqueletos={4} className="mt-3" />}
      <div className="mt-6 flex flex-col items-center gap-3">
        <p className="text-xs text-gris-texto" aria-live="polite">
          Mostrando {miles.format(Math.min(vistos, total))} de {miles.format(total)}
        </p>
        {vistos < total && (
          <button
            type="button"
            onClick={cargar}
            disabled={cargando}
            className="inline-flex h-11 min-w-44 items-center justify-center gap-2 rounded-[12px] bg-pico-azul px-6 text-sm font-semibold text-pico-blanco transition-colors hover:bg-pico-azul-oscuro disabled:opacity-70"
          >
            {cargando && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {cargando ? "Cargando…" : "Cargar más"}
          </button>
        )}
        {error && <p className="text-xs text-pico-rojo">No pudimos cargar más productos. Intenta de nuevo.</p>}
      </div>
    </div>
  );
}
