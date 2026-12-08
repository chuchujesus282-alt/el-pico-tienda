"use client";

import { useEffect, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconoCalcularMenu, IconoCategoriasMenu, IconoInicioMenu, IconoListaMenu } from "@/components/icons/IconosMenuMovil";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import type { ComponenteIcono } from "@/types/icono";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";

const subirSuave = () => {
  const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
};

// "NUEVO" sobre Mi lista: sale hasta la primera visita a /lista (se guarda en localStorage, siempre con try/catch).
const CLAVE_LISTA_VISTA = "el-pico:lista-vista";
const avisos = new Set<() => void>();
const suscribirLista = (aviso: () => void) => {
  avisos.add(aviso);
  return () => avisos.delete(aviso);
};
const listaVista = () => {
  try {
    return localStorage.getItem(CLAVE_LISTA_VISTA) === "1";
  } catch {
    return true;
  }
};
/** En el servidor no se sabe: no se dibuja la etiqueta (sale en el navegador si corresponde). */
const listaVistaServidor = () => true;
function marcarListaVista() {
  try {
    localStorage.setItem(CLAVE_LISTA_VISTA, "1");
  } catch {}
  avisos.forEach((a) => a());
}

type PropsPestana = {
  icono: ComponenteIcono;
  texto: string;
  activa: boolean;
  /** Etiqueta amarilla centrada arriba del ícono (ej. "NUEVO"). */
  etiqueta?: string;
};

/** Ícono de línea y su nombre debajo, en `pico-azul`; la pestaña activa, en `pico-rojo`. */
function Pestana({ icono: Icono, texto, activa, etiqueta }: PropsPestana) {
  return (
    <>
      <span className={`relative flex size-7 items-center justify-center transition-colors duration-200 ${activa ? "text-pico-rojo" : "text-pico-azul"}`}>
        <Icono className="size-[26px] transition-transform duration-300 motion-safe:group-active:scale-90" />
        {etiqueta && (
          // Centrada sobre el ícono: arriba a la derecha se salía 5px de la pantalla en la última pestaña (390px).
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-[6px] bg-amarillo-obra px-1.5 py-0.5 text-[11px] leading-none font-bold text-pico-azul-oscuro">
            {etiqueta}
          </span>
        )}
      </span>
      <span className={`text-[12px] leading-none font-semibold transition-colors ${activa ? "text-pico-rojo" : "text-pico-azul"}`}>{texto}</span>
    </>
  );
}

// min-h-11: zona táctil de al menos 44px (la celda mide 62px de alto).
const clasePestana =
  "group relative flex h-full min-h-11 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-tarjeta focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-pico-azul";

/**
 * Barra de navegación fija abajo, SOLO en el teléfono (debajo de 768px), en todas las páginas salvo la ficha de
 * producto y las calculadoras (allí va su barra de compra; globals.css la oculta con `data-barra-compra`).
 * Desde el 2026-12-07: Inicio, Categorías, WhatsApp (botón rojo redondo al centro, sobresale 22px), Calcular
 * (`/calculadoras`) y Mi lista (`/lista`, con "NUEVO" hasta la primera visita). La cuenta y el carrito están en la
 * cabecera (y el carrito también en la barra azul de las páginas internas). Íconos de línea `pico-azul` con un detalle
 * amarillo (components/icons/IconosMenuMovil.tsx); la activa en `pico-rojo`.
 * Su alto vive en `--alto-barra-inferior` (globals.css) y el relleno inferior del <body> lo reserva.
 */
export default function BarraInferiorMovil() {
  const ruta = usePathname();
  const vista = useSyncExternalStore(suscribirLista, listaVista, listaVistaServidor);

  useEffect(() => {
    if (ruta === "/lista") marcarListaVista();
  }, [ruta]);

  const activa =
    ruta === "/"
      ? "inicio"
      : ruta === "/categorias" || ruta.startsWith("/categoria/")
        ? "categorias"
        : ruta === "/calculadoras" || ruta.startsWith("/calculadoras/")
          ? "calcular"
          : ruta === "/lista"
            ? "lista"
            : null;

  /** Tocar la pestaña de la página en la que ya estás lleva al principio. */
  const alTocar = (href: string) => (e: MouseEvent) => {
    if (ruta === href) {
      e.preventDefault();
      subirSuave();
    }
  };

  const enlace = (id: NonNullable<typeof activa>, href: string, props: Omit<PropsPestana, "activa">) => (
    <li>
      <Link href={href} onClick={alTocar(href)} aria-current={activa === id ? "page" : undefined} className={clasePestana}>
        <Pestana activa={activa === id} {...props} />
      </Link>
    </li>
  );

  return (
    // `barra-inferior-movil`: globals.css la oculta en las páginas con barra de compra (producto, calculadoras).
    <div className="barra-inferior-movil md:hidden print:hidden">
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-42 bg-pico-blanco pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_20px_-12px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent)]"
      >
        <ul className="grid h-[62px] grid-cols-5 px-1">
          {enlace("inicio", "/", { icono: IconoInicioMenu, texto: "Inicio" })}
          {enlace("categorias", "/categorias", { icono: IconoCategoriasMenu, texto: "Categorías" })}
          <li className="flex flex-col items-center">
            {/* WhatsApp al centro: botón rojo redondo que sobresale 22px por arriba de la barra. */}
            <a
              href={enlaceWhatsApp(MENSAJE_CONSULTA)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
              className="group flex flex-col items-center gap-1 focus-visible:outline-none"
            >
              <span className="-mt-[22px] flex size-[52px] items-center justify-center rounded-full border-[3px] border-pico-blanco bg-pico-rojo text-pico-blanco shadow-[0_10px_20px_-8px_color-mix(in_srgb,var(--color-pico-rojo)_85%,transparent)] transition-transform duration-200 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-pico-azul motion-safe:group-active:scale-90">
                <LogoWhatsApp className="size-7" blanco />
              </span>
              <span className="text-[12px] leading-none font-semibold text-pico-azul">WhatsApp</span>
            </a>
          </li>
          {enlace("calcular", "/calculadoras", { icono: IconoCalcularMenu, texto: "Calcular" })}
          {enlace("lista", "/lista", { icono: IconoListaMenu, texto: "Mi lista", etiqueta: vista ? undefined : "NUEVO" })}
        </ul>
      </nav>
    </div>
  );
}
