"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Producto } from "@/types/catalogo";
import type { ItemCarrito } from "@/types/carrito";
import { registrarSenal } from "@/lib/recomendaciones/almacenPerfil";
import { registrarEvento } from "@/lib/eventos/cliente";
import { totalCarrito } from "@/lib/whatsapp";
import { guardarItems, obtenerItems, obtenerItemsServidor, suscribir } from "./almacenCarrito";
import AvisoAgregado from "./AvisoAgregado";
import PanelCarrito from "./PanelCarrito";

type ContextoCarrito = {
  items: ItemCarrito[];
  cantidadTotal: number;
  total: number;
  agregar: (producto: Producto, cantidad?: number) => void;
  cambiarCantidad: (id: string, cantidad: number) => void;
  quitar: (id: string) => void;
  vaciar: () => void;
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
};

const Contexto = createContext<ContextoCarrito | null>(null);

export function useCarrito() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useCarrito debe usarse dentro de <ProveedorCarrito>");
  return valor;
}

export default function ProveedorCarrito({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(suscribir, obtenerItems, obtenerItemsServidor);
  const [abierto, setAbierto] = useState(false);
  // Último producto agregado: el aviso "Agregado al carrito" (AvisoAgregado). `clave` reinicia sus 4 segundos.
  const [aviso, setAviso] = useState<{ producto: Producto; clave: number } | null>(null);
  const router = useRouter();

  const agregar = useCallback((producto: Producto, cantidad = 1) => {
    const actuales = obtenerItems();
    const existe = actuales.some((i) => i.producto.id === producto.id);
    guardarItems(
      existe
        ? actuales.map((i) => (i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i))
        : [...actuales, { producto, cantidad }],
    );
    // No abre el panel: el cliente sigue comprando; el aviso "Agregado al carrito" y el contador que late le confirman.
    setAviso({ producto, clave: Date.now() });
    registrarSenal({ tipo: "carrito", id: producto.id }); // perfil de "Te puede interesar"
    registrarEvento({ tipo: "carrito", producto: producto.id }); // análisis (lib/eventos/), en segundo plano
  }, []);

  const quitar = useCallback((id: string) => {
    guardarItems(obtenerItems().filter((i) => i.producto.id !== id));
  }, []);

  const cambiarCantidad = useCallback(
    (id: string, cantidad: number) => {
      if (cantidad < 1) return quitar(id);
      guardarItems(obtenerItems().map((i) => (i.producto.id === id ? { ...i, cantidad } : i)));
    },
    [quitar],
  );

  const vaciar = useCallback(() => guardarItems([]), []);
  // En el teléfono (debajo de 768px) el carrito es una página propia, la pestaña "Carrito" de la barra inferior.
  const abrir = useCallback(() => {
    if (window.matchMedia("(max-width: 767px)").matches) router.push("/carrito");
    else setAbierto(true);
  }, [router]);
  const cerrar = useCallback(() => setAbierto(false), []);
  const cerrarAviso = useCallback(() => setAviso(null), []);

  const valor = useMemo<ContextoCarrito>(
    () => ({
      items,
      cantidadTotal: items.reduce((suma, i) => suma + i.cantidad, 0),
      total: totalCarrito(items),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      abierto,
      abrir,
      cerrar,
    }),
    [items, agregar, cambiarCantidad, quitar, vaciar, abierto, abrir, cerrar],
  );

  return (
    <Contexto.Provider value={valor}>
      {children}
      <PanelCarrito />
      {aviso && !abierto && <AvisoAgregado producto={aviso.producto} clave={aviso.clave} alCerrar={cerrarAviso} verCarrito={abrir} />}
    </Contexto.Provider>
  );
}
