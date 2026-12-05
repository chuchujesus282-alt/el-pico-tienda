"use client";

import type { Variante } from "@/lib/agrupaciones";
import { descripcionProducto } from "@/lib/formato";
import AccionesCompra from "./AccionesCompra";
import BloquePrecio from "./BloquePrecio";
import { useMedidaElegida } from "./MedidaElegida";

type Props = {
  variantes: Variante[];
  /** Código de la medida que se abre marcada. */
  seleccionInicial: string;
};

/**
 * Página de un producto con medidas (lib/agrupaciones.ts: llave combinada Acesa, dados…): el precio, la barra de
 * medidas (por secciones: milímetros/pulgadas o encastre) justo antes de la cantidad y "Agregar", con lo de la medida
 * elegida. Al carrito, a favoritos y a "Comprar ahora" va la MEDIDA elegida (su código de Saint), con su nombre
 * ("Llave combinada Acesa 10 mm"). La medida elegida vive en ProveedorMedida (MedidaElegida.tsx): la comparten la
 * foto, la línea del código y la ficha técnica, y queda en la dirección (?medida=CODIGO).
 */
export default function CompraConVariantes({ variantes, seleccionInicial }: Props) {
  const { id, elegir } = useMedidaElegida(seleccionInicial);
  const actual = variantes.find((v) => v.id === id) ?? variantes[0];
  // La descripción de Saint que no es una referencia (esas van en la línea "Ref. …"): el color o el modelo.
  const descripcion = descripcionProducto(actual.producto);
  const detalle = descripcion && !descripcion.startsWith("Ref. ") ? descripcion : null;

  // Secciones en el orden de las variantes (ya vienen ordenadas); una sola sección no lleva encabezado.
  const secciones: { titulo: string | null; variantes: Variante[] }[] = [];
  for (const v of variantes) {
    const ultima = secciones.at(-1);
    if (ultima && ultima.titulo === v.seccion) ultima.variantes.push(v);
    else secciones.push({ titulo: v.seccion, variantes: [v] });
  }
  const conTitulos = secciones.length > 1;

  return (
    <>
      <BloquePrecio producto={actual.producto} />

      <fieldset className="mt-5 flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-pico-azul">
          Medida: <span className="text-base font-bold">{actual.etiqueta}</span>
          <span className="ml-2 font-normal text-gris-texto">({variantes.length} disponibles)</span>
          {detalle && <span className="mt-1 block text-base font-normal text-gris-texto">{detalle}</span>}
        </legend>
        {secciones.map((s) => (
          <div key={s.titulo ?? "todas"} role="radiogroup" aria-label={s.titulo ?? "Medidas"}>
            {conTitulos && s.titulo && (
              <p className="mb-1.5 text-[11px] font-semibold tracking-[0.12em] text-gris-texto uppercase">{s.titulo}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {s.variantes.map((v) => {
                const activa = v.id === actual.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={activa}
                    onClick={() => elegir(v.id)}
                    className={`inline-flex h-11 min-w-14 items-center justify-center rounded-[10px] border-[1.5px] px-3 text-sm font-bold tabular-nums transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:active:scale-[0.97] ${
                      activa
                        ? "border-pico-azul bg-pico-azul text-pico-blanco"
                        : "border-campo-borde bg-pico-blanco text-pico-azul hover:border-pico-azul"
                    }`}
                  >
                    {v.etiqueta}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </fieldset>

      <AccionesCompra producto={actual.producto} />
    </>
  );
}
