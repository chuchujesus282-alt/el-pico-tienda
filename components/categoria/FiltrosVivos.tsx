"use client";

import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Search } from "lucide-react";
import { avisarNavegacion } from "@/components/layout/BarraNavegacion";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { aPosicion, dePosicion, type Histograma, precioRedondo } from "@/lib/filtrosCategoria";
import { type EstadoCategoria, hrefCategoria } from "./rutas";
import estilos from "./FiltrosVivos.module.css";

// Piezas del panel "Filtros" que necesitan el navegador (FiltrosCategoria.tsx las arma). Todos los enlaces llevan
// data-sigue-abierto: en el teléfono el panel sigue abierto mientras se eligen filtros y lo cierra "Ver N productos".

const VISIBLES = 5;

/** Las primeras 5 filas y "Ver N más" / "Ver menos" para el resto. Si la elegida está más abajo, arranca abierta. */
export function ListaConMas({ filas, etiquetaMas, abierta = false }: { filas: ReactNode[]; etiquetaMas: string; abierta?: boolean }) {
  const [todas, setTodas] = useState(abierta);
  const sobran = filas.length - VISIBLES;
  return (
    <>
      <ul className="space-y-0.5">{todas || sobran <= 0 ? filas : filas.slice(0, VISIBLES)}</ul>
      {sobran > 0 && <BotonMas abierto={todas} onClick={() => setTodas(!todas)} etiqueta={etiquetaMas} />}
    </>
  );
}

function BotonMas({ abierto, onClick, etiqueta }: { abierto: boolean; onClick: () => void; etiqueta: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={abierto}
      className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-tinte-pinturas-texto hover:underline"
    >
      {abierto ? "Ver menos" : etiqueta}
      <ChevronDown className={`size-3.5 transition-transform duration-200 ${abierto ? "rotate-180" : ""}`} aria-hidden />
    </button>
  );
}

const miles = new Intl.NumberFormat("es-VE");
const enDolares = (n: number) => `$ ${new Intl.NumberFormat("es-VE", { maximumFractionDigits: 2 }).format(n)}`;

export type OpcionMarca = { nombre: string; cantidad: number; href: string; activa: boolean; /** Lo que se muestra si no es el nombre ("Otras marcas"). */ etiqueta?: string };

/** Marca: buscador, casillas con su cantidad (marcada en rojo), 5 a la vista y "Ver todas las marcas". */
export function FiltroMarcas({ marcas }: { marcas: OpcionMarca[] }) {
  const [texto, setTexto] = useState("");
  const [todas, setTodas] = useState(marcas.slice(VISIBLES).some((m) => m.activa));
  const id = useId();
  const buscado = texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  const filtradas = buscado
    ? marcas.filter((m) => (m.etiqueta ?? m.nombre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(buscado))
    : marcas;
  const visibles = buscado || todas ? filtradas : filtradas.slice(0, VISIBLES);

  return (
    <>
      {marcas.length > VISIBLES && (
        <label htmlFor={id} className="mb-2 flex items-center gap-2 rounded-[10px] bg-campo px-2.5 py-2 text-[13px]">
          <Search className="size-[15px] shrink-0 text-pico-azul" aria-hidden />
          <input
            id={id}
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar marca"
            className="w-full min-w-0 bg-transparent text-texto placeholder:text-gris-azulado focus:outline-none"
          />
        </label>
      )}
      <ul>
        {visibles.map((m) => (
          <li key={m.nombre}>
            <Link
              href={m.href}
              scroll={false}
              data-sigue-abierto=""
              role="checkbox"
              aria-checked={m.activa}
              className="group flex items-center gap-2.5 rounded-[8px] py-1.5 text-sm font-medium text-pico-azul focus-visible:outline-2 focus-visible:outline-pico-azul"
            >
              <span
                className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px] transition-colors ${
                  m.activa ? "border-pico-rojo bg-pico-rojo" : "border-campo-borde group-hover:border-gris-azulado"
                }`}
                aria-hidden
              >
                {m.activa && <Check className="size-3 text-pico-blanco" strokeWidth={3.5} />}
              </span>
              <span className="min-w-0 flex-1 truncate">{m.etiqueta ?? m.nombre}</span>
              <span className={`${plexMono.className} text-[11px] text-gris-azulado`}>{miles.format(m.cantidad)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {buscado && filtradas.length === 0 && <p className="py-1.5 text-[13px] text-gris-texto">No hay marcas con “{texto.trim()}”.</p>}
      {!buscado && filtradas.length > VISIBLES && (
        <BotonMas abierto={todas} onClick={() => setTodas(!todas)} etiqueta="Ver todas las marcas" />
      )}
    </>
  );
}

const ATAJOS: { etiqueta: string; min?: number; max?: number }[] = [
  { etiqueta: "Hasta $5", max: 5 },
  { etiqueta: "$5 – $50", min: 5, max: 50 },
  { etiqueta: "Más de $50", min: 50 },
];

/**
 * Precio en $: gráfica de cuántos productos hay en cada rango (escala logarítmica), barra con los dos controles,
 * casillas Mín./Máx. y tres atajos. El rango va en la URL (?pmin=&pmax=); al soltar un control (o escribir y Enter),
 * la página se vuelve a pedir con ese rango.
 */
export function FiltroPrecio({ slug, estado, histograma }: { slug: string; estado: EstadoCategoria; histograma: Histograma }) {
  // key: al cambiar el rango en la URL (atajo, "Limpiar", ✕ de la pastilla) los controles vuelven a leerlo.
  return <Rango key={`${estado.precioMin}-${estado.precioMax}`} slug={slug} estado={estado} histograma={histograma} />;
}

function Rango({ slug, estado, histograma }: { slug: string; estado: EstadoCategoria; histograma: Histograma }) {
  const router = useRouter();
  const { limites, cantidades } = histograma;
  const lo = limites[0];
  const hi = limites[limites.length - 1];
  const PASOS = 1000;
  const [desde, setDesde] = useState(estado.precioMin === undefined ? 0 : Math.round(aPosicion(estado.precioMin, lo, hi) * PASOS));
  const [hasta, setHasta] = useState(estado.precioMax === undefined ? PASOS : Math.round(aPosicion(estado.precioMax, lo, hi) * PASOS));
  // Hasta que se mueva un control, las casillas dicen el valor de la URL ($5 aunque el más barato con esa marca
  // cueste $13: la barra solo abarca los precios que hay).
  const [movido, setMovido] = useState(false);
  const espera = useRef(0);
  useEffect(() => () => clearTimeout(espera.current), []);

  const aplicar = (min: number | undefined, max: number | undefined) => {
    if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
    if (min === estado.precioMin && max === estado.precioMax) return;
    avisarNavegacion();
    router.push(hrefCategoria(slug, estado, { precioMin: min, precioMax: max }), { scroll: false });
  };
  const precioDe = (paso: number) => precioRedondo(dePosicion(paso / PASOS, lo, hi));
  // Al mover un control: se espera a que lo suelten (o dejen de tocar las flechas) para pedir la página.
  const alMover = (d: number, h: number) => {
    setDesde(d);
    setHasta(h);
    setMovido(true);
    clearTimeout(espera.current);
    espera.current = window.setTimeout(() => aplicar(d <= 0 ? undefined : precioDe(d), h >= PASOS ? undefined : precioDe(h)), 500);
  };

  const mostradoMin = !movido && estado.precioMin !== undefined ? estado.precioMin : desde <= 0 ? precioRedondo(lo) : precioDe(desde);
  const mostradoMax = !movido && estado.precioMax !== undefined ? estado.precioMax : hasta >= PASOS ? precioRedondo(hi) : precioDe(hasta);
  const mayor = Math.max(...cantidades, 1);
  const barras = cantidades.length;

  return (
    <div>
      {/* Gráfica: las barras dentro del rango elegido en azul pico, las demás en gris claro. */}
      <div className="mx-1.5 flex h-10 items-end gap-[3px]" aria-hidden>
        {cantidades.map((n, i) => {
          const dentro = ((i + 1) / barras) * PASOS > desde && (i / barras) * PASOS < hasta;
          return (
            <i
              key={i}
              className={`flex-1 rounded-t-[3px] transition-colors duration-200 ${dentro ? "bg-pico-azul" : "bg-gris-borde"}`}
              style={{ height: `${n === 0 ? 0 : Math.max(8, (n / mayor) * 100)}%` }}
            />
          );
        })}
      </div>
      <div className={estilos.rango} style={{ "--desde": desde / PASOS, "--hasta": hasta / PASOS } as CSSProperties}>
        <span className={estilos.riel} aria-hidden />
        <span className={estilos.relleno} aria-hidden />
        <input
          type="range"
          min={0}
          max={PASOS}
          value={desde}
          onChange={(e) => alMover(Math.min(Number(e.target.value), hasta), hasta)}
          aria-label="Precio mínimo"
          aria-valuetext={enDolares(mostradoMin)}
          className={estilos.control}
        />
        <input
          type="range"
          min={0}
          max={PASOS}
          value={hasta}
          onChange={(e) => alMover(desde, Math.max(Number(e.target.value), desde))}
          aria-label="Precio máximo"
          aria-valuetext={enDolares(mostradoMax)}
          className={estilos.control}
        />
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        <CasillaPrecio
          etiqueta="Mín."
          valor={mostradoMin}
          alCambiar={(v) => aplicar(v > 0 ? v : undefined, estado.precioMax)}
        />
        <span className="text-campo-borde" aria-hidden>
          —
        </span>
        <CasillaPrecio
          etiqueta="Máx."
          valor={mostradoMax}
          alCambiar={(v) => aplicar(estado.precioMin, v)}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {ATAJOS.map((a) => {
          const activo = estado.precioMin === a.min && estado.precioMax === a.max;
          return (
            <Link
              key={a.etiqueta}
              href={hrefCategoria(slug, estado, activo ? { precioMin: undefined, precioMax: undefined } : { precioMin: a.min, precioMax: a.max })}
              scroll={false}
              data-sigue-abierto=""
              aria-pressed={activo}
              className={`rounded-full px-2.5 py-[5px] text-xs font-semibold text-pico-azul transition-colors ${
                activo ? "bg-amarillo-claro ring-[1.5px] ring-amarillo-obra ring-inset" : "bg-campo hover:bg-campo-borde"
              }`}
            >
              {a.etiqueta}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/** "MÍN. $ 5": se escribe el monto y se aplica con Enter o al salir de la casilla. */
function CasillaPrecio({ etiqueta, valor, alCambiar }: { etiqueta: string; valor: number; alCambiar: (v: number) => void }) {
  const id = useId();
  const [texto, setTexto] = useState<string | null>(null);
  const confirmar = () => {
    if (texto === null) return;
    // "6.445" o "6.445,50": el punto separa los miles y la coma los decimales (como se muestra).
    const n = Number.parseFloat(texto.replace(/\./g, "").replace(",", "."));
    setTexto(null);
    if (Number.isFinite(n) && n >= 0 && n !== valor) alCambiar(n);
  };
  return (
    <label
      htmlFor={id}
      className={`${plexMono.className} flex-1 rounded-[10px] border-[1.5px] border-campo-borde px-2.5 py-1.5 text-[9.5px] max-md:text-[11px] tracking-[0.08em] text-gris-azulado uppercase focus-within:border-pico-azul`}
    >
      {etiqueta}
      <span className="mt-px flex items-baseline gap-1 font-sans text-sm font-semibold tracking-normal text-pico-azul normal-case">
        $
        <input
          id={id}
          inputMode="decimal"
          value={texto ?? new Intl.NumberFormat("es-VE", { maximumFractionDigits: 2 }).format(valor)}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur(), e.preventDefault())}
          className="w-full min-w-0 bg-transparent focus:outline-none"
        />
      </span>
    </label>
  );
}
