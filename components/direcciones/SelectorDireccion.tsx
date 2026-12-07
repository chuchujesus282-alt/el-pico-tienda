"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, ChevronDown, MapPinPlus, X } from "lucide-react";
import IconoUbicacion from "@/components/icons/pico/IconoUbicacion";
import { IconoEntregaLinea } from "@/components/icons/IconosCabecera";
import { IconoEntrega } from "@/components/icons/IconosPico";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Boton from "@/components/ui/Boton";
import { useDirecciones } from "./almacenDirecciones";

const sinSuscripcion = () => () => {};

/**
 * "Entregar en" del header, entre la tasa BCV y las calculadoras: misma píldora que la tasa (alto, borde,
 * círculo rojo) para que se vean como pareja. Abre la lista de direcciones guardadas para elegir a dónde
 * va el pedido; en finalizar pedido sale ya marcada (allí se puede cambiar, y esa es la que va a WhatsApp).
 * Con el texto solo en pantallas anchas (2xl), donde sobra ese espacio; antes es solo el círculo, para no
 * apretar el buscador. En el teléfono la lista sube como hoja desde abajo.
 */
export default function SelectorDireccion({
  className = "",
  variante = "pildora",
}: {
  className?: string;
  /**
   * "chip": chip pequeño con el texto "Entregar en …". "barra" (2026-12-07, ChipsMovil del teléfono): a todo el ancho,
   * 44px, con el nombre completo de la dirección. Las dos abren la misma lista.
   */
  variante?: "pildora" | "chip" | "barra";
}) {
  const { direcciones, elegida, elegir } = useDirecciones();
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const [abierto, setAbierto] = useState(false);
  // Desde 768px la lista cae bajo la píldora; aquí se guarda dónde.
  const [posicion, setPosicion] = useState<{ top: number; left: number } | null>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const idTitulo = useId();

  const abrir = () => {
    const r = boton.current?.getBoundingClientRect();
    if (r) setPosicion({ top: r.bottom + 10, left: Math.max(16, Math.min(r.left, window.innerWidth - 384 - 16)) });
    setAbierto(true);
  };

  useEffect(() => {
    if (!abierto) return;
    const cerrar = () => setAbierto(false);
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      cerrar();
      boton.current?.focus();
    };
    const escritorio = window.matchMedia("(min-width: 768px)").matches;
    const overflowPrevio = document.body.style.overflow;
    if (!escritorio) document.body.style.overflow = "hidden";
    document.addEventListener("keydown", alPresionar);
    // En escritorio la lista va pegada a la píldora: si la página se mueve, se cierra.
    if (escritorio) window.addEventListener("resize", cerrar);
    if (escritorio) window.addEventListener("scroll", cerrar, { passive: true });
    // Al abrir, el foco va a la dirección elegida (o al primer control).
    (panel.current?.querySelector<HTMLElement>("[aria-checked='true']") ?? panel.current?.querySelector<HTMLElement>("button, a"))?.focus();
    return () => {
      document.body.style.overflow = overflowPrevio;
      document.removeEventListener("keydown", alPresionar);
      window.removeEventListener("resize", cerrar);
      window.removeEventListener("scroll", cerrar);
    };
  }, [abierto]);

  const nombre = montado ? elegida?.nombre : undefined;

  return (
    <>
      {variante === "barra" ? (
        <button
          ref={boton}
          type="button"
          onClick={() => (abierto ? setAbierto(false) : abrir())}
          aria-haspopup="dialog"
          aria-expanded={abierto}
          aria-label={nombre ? `Entregar en ${nombre}. Cambiar dirección` : "Elegir dirección de entrega"}
          className={`flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-[12px] bg-pico-blanco px-2 text-left text-[14px] text-pico-azul sombra-flota focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${className}`}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-amarillo-claro">
            <IconoEntrega className="size-5" />
          </span>
          <span className="min-w-0 flex-1 truncate">
            {nombre ? (
              <>
                Entregar en <b className="font-semibold">{nombre}</b>
              </>
            ) : (
              <b className="font-semibold">Elige dónde te lo entregamos</b>
            )}
          </span>
          <ChevronDown className={`size-4 shrink-0 transition-transform duration-300 ${abierto ? "rotate-180" : ""}`} aria-hidden />
        </button>
      ) : variante === "chip" ? (
        <button
          ref={boton}
          type="button"
          onClick={() => (abierto ? setAbierto(false) : abrir())}
          aria-haspopup="dialog"
          aria-expanded={abierto}
          aria-label={nombre ? `Entregar en ${nombre}. Cambiar dirección` : "Elegir dirección de entrega"}
          className={`area-tactil flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-chip bg-pico-azul px-3 text-[11.5px] font-semibold whitespace-nowrap text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${className}`}
        >
          {/* Teléfono: el mismo chip de siempre; solo cambió el ícono (el camión de IconosPico, en su cuadrito). */}
          <span className="-ml-1.5 grid size-5 place-items-center rounded-chip bg-amarillo-claro">
            <IconoEntrega className="size-4" />
          </span>
          {/* Sin cortar el texto (2026-12-06): con un nombre corto, "Entregar en Casa"; si no cabe o no hay dirección,
              solo "Entregar" (el nombre completo lo dice el aria-label). */}
          <span>{nombre && nombre.length <= 12 ? `Entregar en ${nombre}` : "Entregar"}</span>
          <ChevronDown className={`size-3.5 shrink-0 transition-transform duration-300 ${abierto ? "rotate-180" : ""}`} aria-hidden />
        </button>
      ) : (
      <button
        ref={boton}
        type="button"
        onClick={() => (abierto ? setAbierto(false) : abrir())}
        aria-haspopup="dialog"
        aria-expanded={abierto}
        aria-label={nombre ? `Entregar en ${nombre}. Cambiar dirección` : "Elegir dirección de entrega"}
        // Rediseño del 2026-12-04: blanco con borde fino, el camión (IconosPico) en un cuadrito amarillo claro y, desde
        // 1280px, "ENTREGAR EN" en mono y la dirección con una flechita roja. Sin el punto rojo de antes.
        className={`group/dir flex h-[46px] shrink-0 cursor-pointer items-center gap-2.5 rounded-[14px] border-[1.5px] border-pico-blanco/18 bg-pico-blanco/6 p-1.5 [--icono-linea:var(--color-pico-blanco)] transition duration-200 hover:border-pico-blanco/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco xl:pr-3.5 ${className}`}
      >
        {/* Ícono de línea de la cabecera (2026-12-07), en el mismo cuadrito que los accesos de la derecha. */}
        <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-pico-blanco/8 ring-1 ring-pico-blanco/12 ring-inset transition-colors duration-200 group-hover/dir:bg-amarillo-obra/16 group-hover/dir:ring-amarillo-obra/50">
          <IconoEntregaLinea className="size-[22px]" />
        </span>
        <span className="hidden min-w-0 flex-col items-start leading-none xl:flex" aria-hidden>
          <span className={`${plexMono.className} text-[9.5px] max-md:text-[11px] leading-none tracking-[0.14em] text-header-etiqueta`}>ENTREGAR EN</span>
          <span key={nombre ?? "-"} className="mt-[3px] flex items-center gap-1.5 text-sm font-semibold text-pico-blanco">
            <span className="max-w-40 truncate">{nombre ?? "Elige dirección"}</span>
            <ChevronDown
              className={`size-3.5 shrink-0 text-pico-blanco transition-transform duration-300 ${abierto ? "rotate-180" : ""}`}
              strokeWidth={3}
              aria-hidden
            />
          </span>
        </span>
      </button>
      )}

      {montado &&
        createPortal(
          <div className={`fixed inset-0 z-50 ${abierto ? "" : "pointer-events-none"}`} inert={!abierto}>
            <div
              className={`absolute inset-0 bg-texto/40 transition-opacity duration-300 md:bg-transparent ${abierto ? "opacity-100" : "opacity-0"}`}
              onClick={() => setAbierto(false)}
              aria-hidden
            />
            <div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby={idTitulo}
              style={posicion ? ({ "--arriba": `${posicion.top}px`, "--izquierda": `${posicion.left}px` } as CSSProperties) : undefined}
              className={`absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col rounded-t-banner bg-pico-blanco pb-[env(safe-area-inset-bottom)] shadow-tarjeta-hover transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:inset-x-auto md:top-(--arriba) md:bottom-auto md:left-(--izquierda) md:max-h-[min(32rem,calc(100dvh-var(--arriba)-1rem))] md:w-96 md:rounded-banner md:border md:border-gris-borde md:pb-0 ${
                abierto
                  ? "translate-y-0 opacity-100"
                  : "translate-y-full opacity-0 md:-translate-y-2 motion-reduce:translate-y-0"
              }`}
            >
              <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-chip bg-gris-borde md:hidden" aria-hidden />
              <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
                <div>
                  <h2 id={idTitulo} className="text-lg leading-tight font-bold text-pico-azul">
                    ¿A dónde va tu pedido?
                  </h2>
                  <p className="mt-1 text-[13px] text-gris-texto">Puedes cambiarla al finalizar el pedido.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAbierto(false)}
                  aria-label="Cerrar"
                  className="-mt-1 -mr-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-chip text-gris-texto transition-colors hover:bg-gris-fondo hover:text-pico-azul focus-visible:outline-2 focus-visible:outline-pico-azul"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>

              {direcciones.length > 0 ? (
                <ul role="radiogroup" aria-labelledby={idTitulo} className="flex flex-col gap-1 overflow-y-auto overscroll-contain px-3">
                  {direcciones.map((d, i) => {
                    const marcada = elegida?.id === d.id;
                    return (
                      // Al abrir, las direcciones entran en cascada.
                      <li
                        key={d.id}
                        className={abierto ? "motion-safe:animate-aparecer" : ""}
                        style={{ animationDelay: `${80 + i * 60}ms` }}
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={marcada}
                          onClick={() => {
                            elegir(d.id);
                            setAbierto(false);
                          }}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-tarjeta px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pico-azul ${
                            marcada ? "bg-pico-azul-claro" : "hover:bg-gris-fondo"
                          }`}
                        >
                          <span
                            className={`flex size-10 shrink-0 items-center justify-center rounded-chip transition-colors ${
                              marcada ? "bg-pico-azul text-pico-blanco" : "bg-gris-fondo text-pico-azul"
                            }`}
                          >
                            {marcada ? <Check className="size-5" strokeWidth={2.5} aria-hidden /> : <IconoUbicacion className="size-6" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-pico-azul">{d.nombre}</span>
                            <span className="block truncate text-[13px] text-gris-texto">{d.descripcion}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mx-5 rounded-tarjeta bg-gris-fondo px-4 py-5 text-center text-sm text-gris-texto">
                  Aún no tienes direcciones guardadas. Agrega una y aparecerá aquí.
                </p>
              )}

              <div className="mt-3 flex flex-col gap-2 border-t border-gris-borde px-5 pt-4 pb-5">
                <Boton href="/mis-direcciones/nueva" anchoCompleto onClick={() => setAbierto(false)} className="h-11">
                  <MapPinPlus className="size-4.5" aria-hidden />
                  Agregar dirección
                </Boton>
                {direcciones.length > 0 && (
                  <Link
                    href="/mis-direcciones"
                    onClick={() => setAbierto(false)}
                    className="area-tactil self-center text-sm font-semibold text-pico-azul underline-offset-4 hover:underline"
                  >
                    Ver mis direcciones
                  </Link>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
