"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

// El código del producto que se está viendo. En un producto con medidas (lib/agrupaciones.ts) cambia al elegir otra
// medida (CompraConVariantes), y con él el favorito de la foto, la línea "Ref. · código · Compartir", la ficha técnica
// y el mensaje de WhatsApp de "Cómo lo recibo". En un producto suelto es siempre su código.

const Contexto = createContext<{ id: string; elegir: (id: string) => void } | null>(null);

export function ProveedorMedida({ inicial, children }: { inicial: string; children: ReactNode }) {
  const [id, setId] = useState(inicial);
  const elegir = (nuevo: string) => {
    setId(nuevo);
    // La medida queda en la dirección (?medida=CODIGO): compartir o recargar abre la misma.
    const url = new URL(window.location.href);
    url.searchParams.set("medida", nuevo);
    window.history.replaceState(window.history.state, "", url);
  };
  return <Contexto.Provider value={{ id, elegir }}>{children}</Contexto.Provider>;
}

/** El código elegido; sin proveedor, el que se pasa. */
export function useMedidaElegida(porDefecto: string): { id: string; elegir: (id: string) => void } {
  const valor = useContext(Contexto);
  return valor ?? { id: porDefecto, elegir: () => {} };
}

/** Lo que cambia con la medida: nombre, referencia y la medida misma. */
export type DatosMedida = { titulo: string; referencia: string | null; medida: string | null };
