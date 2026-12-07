"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { SlidersHorizontal, X } from "lucide-react";

type Props = {
  /** Cantidad de filtros activos, para el contador del botón. */
  activos: number;
  children: ReactNode;
};

const sinSuscripcion = () => () => {};

/**
 * Botón "Filtros" que abre el panel desde abajo (solo teléfono y tableta). El panel es el mismo de la barra lateral
 * (FiltrosCategoria): sus filtros llevan data-sigue-abierto y el panel queda abierto mientras se eligen; "Ver N
 * productos" (un enlace sin esa marca), la ✕, el fondo o Escape lo cierran.
 */
export default function PanelFiltrosMovil({ activos, children }: Props) {
  const [abierto, setAbierto] = useState(false);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);

  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", alPresionar);
    botonCerrar.current?.focus();
    return () => {
      document.body.style.overflow = overflowPrevio;
      document.removeEventListener("keydown", alPresionar);
    };
  }, [abierto]);

  // Al elegir un filtro (un enlace) se cierra el panel, salvo los que navegan DENTRO del árbol de subcategorías (bajar a
  // las hijas, volver, la ruta): llevan data-sigue-abierto y el panel se queda abierto para seguir eligiendo.
  const alHacerClic = (e: MouseEvent<HTMLDivElement>) => {
    const enlace = (e.target as HTMLElement).closest("a");
    if (enlace && !enlace.hasAttribute("data-sigue-abierto")) setAbierto(false);
  };

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-haspopup="dialog"
        className="group inline-flex h-10 items-center gap-2 rounded-[10px] bg-pico-blanco px-4 max-md:h-11 text-sm font-semibold text-pico-azul shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_8%,transparent)] transition duration-200 hover:bg-campo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
      >
        <SlidersHorizontal className="size-4 transition-transform duration-300 motion-safe:group-hover:rotate-90" aria-hidden />
        Filtros
        {activos > 0 && (
          <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-pico-rojo px-1 text-[10.5px] max-md:text-[11px] text-pico-blanco">
            {activos}
          </span>
        )}
      </button>

      {/* Portal al <body>: así "fixed" ocupa toda la pantalla aunque algún contenedor tenga animación. */}
      {montado &&
        createPortal(
          <div className={`fixed inset-0 z-50 lg:hidden ${abierto ? "" : "pointer-events-none"}`} inert={!abierto}>
            <div
              className={`absolute inset-0 bg-logo-marino-oscuro/60 transition-opacity duration-300 ${abierto ? "opacity-100" : "opacity-0"}`}
              onClick={() => setAbierto(false)}
              aria-hidden
            />
            {/* Sube desde abajo, hasta el 88 % del alto; por dentro se desplaza y "Ver N productos" queda pegado abajo. */}
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              className={`absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[22px] bg-pico-blanco shadow-tarjeta-hover transition-transform duration-300 ease-out ${
                abierto ? "translate-y-0" : "translate-y-full"
              }`}
            >
              <div className="relative flex h-6 shrink-0 justify-center pt-2" aria-hidden>
                <span className="h-1 w-10 rounded-full bg-campo-borde" />
              </div>
              <button
                ref={botonCerrar}
                type="button"
                onClick={() => setAbierto(false)}
                className="absolute top-1 right-2 z-10 rounded-full p-1.5 text-gris-azulado transition-colors hover:bg-campo hover:text-pico-azul"
                aria-label="Cerrar filtros"
              >
                <X className="size-5" />
              </button>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[var(--seguro-inferior)]" onClick={alHacerClic}>
                {children}
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </div>
  );
}
