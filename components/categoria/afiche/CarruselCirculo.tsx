"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PrecioBs from "@/components/producto/PrecioBs";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import type { IlustracionAfiche } from "@/lib/afiches-categoria";
import IlustracionCategoria from "./IlustracionCategoria";
import estilos from "./CarruselCirculo.module.css";

/** Lo que el círculo necesita de cada producto (solo eso viaja al navegador). */
export type ProductoCirculo = { id: string; titulo: string; imagen: string; precio: number; desde: boolean };

type Props = {
  productos: ProductoCirculo[];
  ilustracion: IlustracionAfiche | null;
};

/** Cápsulas a la vista a la izquierda del círculo. */
const CAPSULAS = 3;
/** La cápsula que va a entrar se monta (y su foto se descarga) este tiempo después de cada cambio: ~1 s antes del siguiente. */
const PRECARGA_MS = 3000;
// Mismo `sizes` en el círculo y en las cápsulas: next/image pide la MISMA foto, así al crecer no se descarga otra.
const TAMANOS = "(min-width: 1280px) 300px, (min-width: 1024px) 260px, 200px";

const dosCifras = (n: number) => String(n).padStart(2, "0");
const PUESTOS = [estilos.puesto0, estilos.puesto1, estilos.puesto2, estilos.puesto3, estilos.puesto4];

/**
 * Círculo blanco del afiche de la categoría. Con menos de 2 productos con foto: la ilustración, quieta. Con más, un
 * carrusel: a la izquierda, detrás, una fila de 3 cápsulas con los que vienen (cada una más chica, más abajo y más
 * transparente). Cada 4 s toda la fila avanza un puesto: la 1.ª crece hasta ocupar el círculo, las demás se acercan y
 * entra una nueva desde la izquierda; el actual se achica y se va a la derecha. Abajo, "03 / 20" y una barrita que se
 * llena en esos 4 s. Se pausa con el mouse encima y con la pestaña oculta; en el teléfono se desliza con el dedo; con
 * "reducir movimiento" no avanza solo (las flechas del contador sí). Todo el círculo lleva a la ficha del producto.
 * Fotos: solo la actual, las 3 cápsulas y, poco antes de cada cambio, la que va a entrar.
 */
export default function CarruselCirculo({ productos, ilustracion }: Props) {
  const n = productos.length;
  // Pasos dados (puede ser negativo si se va hacia atrás): el actual es paso mod n. Cada elemento lleva de key su paso,
  // así al avanzar el MISMO elemento cambia de puesto y la transición CSS lo mueve.
  const [paso, setPaso] = useState(0);
  const [encima, setEncima] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [reducido, setReducido] = useState(false);
  const [precargadoEn, setPrecargadoEn] = useState<number | null>(null);
  // Hasta el primer cambio no hay ficha que se va (así al abrir la página no se descarga su foto).
  const [movido, setMovido] = useState(false);
  const toque = useRef<number | null>(null);
  const mover = (delta: number) => {
    setMovido(true);
    setPaso((p) => p + delta);
  };

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const leer = () => setReducido(consulta.matches);
    leer();
    consulta.addEventListener("change", leer);
    const visibilidad = () => setOculta(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", visibilidad);
    return () => {
      consulta.removeEventListener("change", leer);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, []);

  // La cápsula que va a entrar se monta PRECARGA_MS después de cada cambio (precargadoEn = ese paso).
  useEffect(() => {
    const t = window.setTimeout(() => setPrecargadoEn(paso), PRECARGA_MS);
    return () => window.clearTimeout(t);
  }, [paso]);
  const precargar = precargadoEn === paso;

  if (n < 2) {
    return (
      <div className={estilos.escena}>
        <div className={`${estilos.puesto0} ${estilos.ficha} ${estilos.quieto}`}>
          {ilustracion && <IlustracionCategoria tipo={ilustracion} className={estilos.ilustracion} />}
        </div>
      </div>
    );
  }

  const indice = (k: number) => (((paso + k) % n) + n) % n;
  const actual = productos[indice(0)];
  const visibles = Math.min(CAPSULAS, n - 1);
  const pausado = encima || oculta;
  // k = -1: el que se va; 0: el círculo; 1…visibles: las cápsulas; visibles + 1: la que va a entrar (invisible).
  const fichas: number[] = [];
  for (let k = movido ? -1 : 0; k <= visibles + (precargar ? 1 : 0); k++) fichas.push(k);

  return (
    <div
      className={estilos.escena}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current === null) return;
        const dx = e.changedTouches[0].clientX - toque.current;
        toque.current = null;
        if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
      }}
    >
      {fichas.map((k) => {
        const producto = productos[indice(k)];
        const clase = k < 0 ? estilos.sale : PUESTOS[Math.min(k, 4)];
        return (
          <span
            key={paso + k}
            className={`${estilos.ficha} ${clase} ${k > visibles ? estilos.oculta : ""}`}
            aria-hidden
          >
            <span className={estilos.foto}>
              <Image src={producto.imagen} alt="" fill sizes={TAMANOS} priority={paso === 0 && k === 0} className="object-contain" />
            </span>
            {k === 0 && (
              <span className={estilos.pildora}>
                <span className="flex items-baseline gap-1">
                  {producto.desde && <span className="text-[10px] max-md:text-[11px] font-semibold text-pico-blanco/70">Desde</span>}
                  <Precio valor={producto.precio} className="text-[14px]! leading-4 font-semibold! text-pico-blanco! tabular-nums" />
                </span>
                <PrecioBs usd={producto.precio} className="text-[10px]! max-md:text-[11px]! leading-3! text-pico-blanco/70!" />
              </span>
            )}
          </span>
        );
      })}

      {/* El enlace es el círculo entero (transparente, por encima de las fotos). */}
      <Link href={`/producto/${actual.id}`} className={estilos.enlace} aria-label={`Ver ${actual.titulo}`} />

      <div className={`${plexMono.className} ${estilos.contador}`}>
        <button type="button" onClick={() => mover(-1)} aria-label="Producto anterior" className={estilos.flecha}>
          <ChevronLeft className="size-3.5" aria-hidden />
        </button>
        <span className="flex flex-col items-center gap-1">
          <span aria-live="polite" aria-atomic className="tabular-nums">
            {dosCifras(indice(0) + 1)} / {dosCifras(n)}
          </span>
          <span className={estilos.riel} aria-hidden>
            {/* Se llena en 4 s; al terminar, pasa al siguiente (un solo reloj: se pausa con la barra). */}
            {!reducido && (
              <span
                key={paso}
                className={estilos.progreso}
                style={{ animationPlayState: pausado ? "paused" : "running" }}
                onAnimationEnd={() => mover(1)}
              />
            )}
          </span>
        </span>
        <button type="button" onClick={() => mover(1)} aria-label="Producto siguiente" className={estilos.flecha}>
          <ChevronRight className="size-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
