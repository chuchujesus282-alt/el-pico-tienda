"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, UserRound } from "lucide-react";
import { useFavoritos } from "@/components/favoritos/almacenFavoritos";
import { IconoCascoLinea } from "@/components/icons/IconosCabecera";
import { claseAccionHeader, claseCuadritoHeader } from "@/components/layout/accionHeader";
import { authCliente } from "@/lib/authCliente";
import { usePrimerNombre } from "./FotoCuenta";

const sinSuscripcion = () => () => {};

/**
 * Teléfono (2026-12-07, en la fila de la cabecera, junto al carrito): círculo de 40px.
 * - Sin sesión: la persona en línea blanca sobre `pico-blanco/10`; lleva a /iniciar-sesion.
 * - Con sesión: círculo `amarillo-obra` con la inicial en `pico-azul-oscuro`. Al tocarlo se abre un menú bajo la
 *   cabecera: "Hola, Nombre", Mis pedidos, Favoritos (con la cantidad), Mis direcciones y Cerrar sesión. Se cierra al
 *   tocar fuera, con Escape, al elegir algo o al cambiar de página. En portal: la cabecera, con desenfoque al bajar,
 *   encerraría un "fixed".
 */
export function EnlaceCuentaMovil() {
  const nombre = usePrimerNombre();
  const { cantidad } = useFavoritos();
  const router = useRouter();
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [arriba, setArriba] = useState(0);
  const [saliendo, setSaliendo] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);

  // Al cambiar de página se cierra (en un cuadro aparte, no en el cuerpo del efecto).
  useEffect(() => {
    const cuadro = requestAnimationFrame(() => setAbierto(false));
    return () => cancelAnimationFrame(cuadro);
  }, [ruta]);

  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [abierto]);

  const claseCirculo =
    "area-tactil grid size-10 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco md:hidden";

  if (!nombre) {
    return (
      <Link href="/iniciar-sesion" aria-label="Mi cuenta: iniciar sesión" className={`${claseCirculo} bg-pico-blanco/10 text-pico-blanco`}>
        <UserRound className="size-[22px]" strokeWidth={1.9} aria-hidden />
      </Link>
    );
  }

  const abrir = () => {
    setArriba((boton.current?.getBoundingClientRect().bottom ?? 52) + 8);
    setAbierto((a) => !a);
  };

  const salir = async () => {
    setSaliendo(true);
    await authCliente.signOut();
    setSaliendo(false);
    setAbierto(false);
    router.push("/");
    router.refresh();
  };

  const claseFila =
    "flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 border-b border-gris-borde py-3 text-left text-[17px] font-semibold text-texto last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pico-azul";

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={abrir}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-label={`Mi cuenta (${nombre})`}
        className={`${claseCirculo} bg-amarillo-obra text-[17px] leading-none font-bold text-pico-azul-oscuro`}
      >
        <span aria-hidden>{nombre.charAt(0).toUpperCase()}</span>
      </button>
      {montado &&
        abierto &&
        createPortal(
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Tocar fuera cierra. */}
            <button type="button" className="absolute inset-0 cursor-default bg-pico-azul-oscuro/30" aria-label="Cerrar el menú de la cuenta" onClick={() => setAbierto(false)} />
            <div
              role="menu"
              aria-label="Mi cuenta"
              style={{ top: arriba }}
              className="absolute inset-x-3 rounded-[22px] bg-pico-blanco px-5 pt-4 pb-1.5 shadow-[0_24px_48px_-20px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_70%,transparent)] motion-safe:animate-aparecer"
            >
              <p className="pb-1 text-xl font-semibold text-texto">Hola, {nombre}</p>
              <Link role="menuitem" href="/mi-cuenta/pedidos" className={claseFila} onClick={() => setAbierto(false)}>
                Mis pedidos <ChevronRight className="size-4 shrink-0" aria-hidden />
              </Link>
              <Link role="menuitem" href="/favoritos" className={claseFila} onClick={() => setAbierto(false)}>
                Favoritos
                <span className="flex items-center gap-1">
                  {cantidad > 0 && <span className="tabular-nums">{cantidad}</span>}
                  <ChevronRight className="size-4 shrink-0" aria-hidden />
                </span>
              </Link>
              <Link role="menuitem" href="/mis-direcciones" className={claseFila} onClick={() => setAbierto(false)}>
                Mis direcciones <ChevronRight className="size-4 shrink-0" aria-hidden />
              </Link>
              <button role="menuitem" type="button" onClick={salir} disabled={saliendo} className={`${claseFila} disabled:opacity-50`}>
                {saliendo ? "Saliendo…" : "Cerrar sesión"} <ChevronRight className="size-4 shrink-0" aria-hidden />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * "Mi cuenta" del header (desde 768px; en el teléfono está en la barra inferior), en su cuadrito: sin sesión, la
 * persona con casco (IconosCabecera) y lleva a `/iniciar-sesion`; con la sesión abierta, un círculo `amarillo-obra`
 * con la inicial en `pico-azul-oscuro` y "Hola, María", y lleva a `/mi-cuenta`.
 */
export default function EnlaceCuenta({ className = "" }: { className?: string }) {
  const nombre = usePrimerNombre();
  return (
    <Link
      href={nombre ? "/mi-cuenta" : "/iniciar-sesion"}
      aria-label={nombre ? `Mi cuenta (${nombre})` : undefined}
      className={`${claseAccionHeader()} ${className}`}
    >
      <span className={claseCuadritoHeader()}>
        {nombre ? (
          <span aria-hidden className="grid size-[26px] place-items-center rounded-full bg-amarillo-obra text-[13px] leading-none font-bold text-pico-azul-oscuro">
            {nombre.charAt(0).toUpperCase()}
          </span>
        ) : (
          <IconoCascoLinea />
        )}
      </span>
      <span className="sr-only lg:not-sr-only">{nombre ? `Hola, ${nombre}` : "Mi cuenta"}</span>
    </Link>
  );
}
