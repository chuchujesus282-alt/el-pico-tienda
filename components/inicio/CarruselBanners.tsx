"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";

type Props = {
  /** Banners ya renderizados (uno por diapositiva). */
  diapositivas: ReactNode[];
  /** Texto accesible de cada diapositiva, en el mismo orden. */
  etiquetas: string[];
  /** Nombre corto de cada diapositiva para la cinta métrica ("Pinturas"); si falta, la etiqueta. */
  nombres?: string[];
  className?: string;
};

const INTERVALO_MS = 6000;

const claseFoco = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco";

// Flechas difuminadas a cada lado, por dentro del banner: vidrio esmerilado azul translúcido con aro blanco;
// al pasar el mouse se llenan de blanco. z-20: el banner activo va en z-10 y sin esto las tapa.
// En el teléfono no se muestran (taparían el texto): ahí se pasa deslizando con el dedo.
const claseFlecha = `absolute top-1/2 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-chip bg-pico-azul-oscuro/25 text-pico-blanco ring-1 ring-pico-blanco/40 backdrop-blur-md transition duration-300 ease-(--curva-suave) hover:bg-pico-blanco hover:text-pico-azul motion-safe:active:scale-95 md:flex ${claseFoco}`;

/** Marcas de la cinta métrica: cortas (6px) cada 10px y largas (14px) cada 50px, sobre la línea base. */
const MARCAS_CINTA = {
  backgroundImage: [
    "repeating-linear-gradient(to right, color-mix(in srgb, var(--color-pico-blanco) 55%, transparent) 0 1px, transparent 1px 50px)",
    "repeating-linear-gradient(to right, color-mix(in srgb, var(--color-pico-blanco) 35%, transparent) 0 1px, transparent 1px 10px)",
  ].join(", "),
  backgroundSize: "100% 14px, 100% 6px",
  backgroundPosition: "left bottom, left bottom",
  backgroundRepeat: "no-repeat",
};

/** El conjunto de diapositivas dibujadas, con estas también (el mismo objeto si ya estaban: no vuelve a dibujar). */
function sumar(montadas: ReadonlySet<number>, ...cuales: number[]): ReadonlySet<number> {
  return cuales.every((c) => montadas.has(c)) ? montadas : new Set([...montadas, ...cuales]);
}

/**
 * Carrusel del banner principal. Pasa solo, salvo que el usuario lo pause, lo navegue a mano
 * o prefiera movimiento reducido; también se detiene mientras el mouse o el foco están encima.
 * Indicador: "cinta métrica" a lo ancho del borde de abajo, con una estación por diapositiva, un puntero rojo sobre
 * la activa y una barra amarilla que es el reloj de la diapositiva (la MISMA cuenta que la hace pasar).
 */
export default function CarruselBanners({ diapositivas, etiquetas, nombres = etiquetas, className = "" }: Props) {
  const total = diapositivas.length;
  const [indice, setIndice] = useState(0);
  const [encima, setEncima] = useState(false);
  const [detenido, setDetenido] = useState(false);
  const inicioToque = useRef<number | null>(null);
  /** Cuánto lleva la diapositiva actual (ms). Se guarda al pausar, así al reanudar sigue desde ahí. */
  const transcurrido = useRef(0);
  /** Barra amarilla de avance: se dibuja desde el mismo reloj, sin volver a dibujar el carrusel en cada cuadro. */
  const barra = useRef<HTMLSpanElement>(null);

  /** Navegación manual: el usuario toma el control y el carrusel deja de pasar solo. */
  const ir = (nuevo: number) => {
    setDetenido(true);
    setIndice((nuevo + total) % total);
  };

  // Corre solo si nadie lo detuvo y el mouse o el foco no están encima.
  const corriendo = !encima && !detenido && total > 1;

  // Diapositivas que ya se dibujaron (2026-12-07): al abrir, SOLO la primera. Estaban todas apiladas en el mismo lugar,
  // así que `loading="lazy"` no frenaba nada y el teléfono bajaba las fotos de las 6 (~1 MB) antes de mostrar la página.
  // Ahora la siguiente se prepara cuando la página terminó de cargar y cada vez que se avanza; una vez dibujada, se
  // queda. Se ve igual: la que entra ya está lista.
  const [montadas, setMontadas] = useState<ReadonlySet<number>>(() => new Set([0]));

  // Diapositiva nueva: el reloj vuelve a cero y se prepara la que sigue (en un cuadro aparte, no en el cuerpo del efecto).
  useEffect(() => {
    transcurrido.current = 0;
    if (indice === 0) return; // la segunda la prepara el efecto de abajo, al terminar de cargar la página
    const cuadro = requestAnimationFrame(() => setMontadas((m) => sumar(m, indice, (indice + 1) % total)));
    return () => cancelAnimationFrame(cuadro);
  }, [indice, total]);

  useEffect(() => {
    if (total < 2) return;
    const preparar = () => window.setTimeout(() => setMontadas((m) => sumar(m, 1)), 1200);
    if (document.readyState === "complete") {
      const t = preparar();
      return () => clearTimeout(t);
    }
    let t = 0;
    const alCargar = () => (t = preparar());
    window.addEventListener("load", alCargar, { once: true });
    return () => {
      window.removeEventListener("load", alCargar);
      clearTimeout(t);
    };
  }, [total]);

  // EL reloj del carrusel: cuenta el tiempo de la diapositiva, llena la barra con ese mismo valor y, al llegar a
  // INTERVALO_MS, pasa a la siguiente. Al pausar se detiene y guarda lo que llevaba. Con movimiento reducido no corre
  // (como antes: no pasa solo).
  useEffect(() => {
    if (!corriendo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const base = transcurrido.current;
    const inicio = performance.now();
    let cuadro = requestAnimationFrame(function paso(ahora) {
      const t = base + Math.max(0, ahora - inicio);
      transcurrido.current = t;
      if (barra.current) barra.current.style.transform = `scaleX(${Math.min(1, t / INTERVALO_MS)})`;
      if (t >= INTERVALO_MS) {
        setIndice((i) => (i + 1) % total);
        return;
      }
      cuadro = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [indice, corriendo, total]);

  if (total === 0) return null;

  /** Posición de cada estación en la cinta (% del ancho de la regla). */
  const posicion = (i: number) => 2 + (i * 96) / total;
  const finAvance = indice < total - 1 ? posicion(indice + 1) : 100;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Promociones destacadas"
      // Las esquinas y el marco los pone quien lo usa (BloqueBanners: marco-foto).
      className={`relative overflow-hidden ${className}`}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setEncima(false)}
      onTouchStart={(e) => (inicioToque.current = e.touches[0].clientX)}
      onTouchCancel={() => (inicioToque.current = null)}
      onTouchEnd={(e) => {
        if (inicioToque.current === null) return;
        const distancia = e.changedTouches[0].clientX - inicioToque.current;
        inicioToque.current = null;
        if (Math.abs(distancia) > 40) ir(indice + (distancia < 0 ? 1 : -1));
      }}
    >
      {/* Las diapositivas van apiladas en la misma celda: la actual aparece con un fundido y un desplazamiento
          corto; las demás se desvanecen hacia el lado contrario. data-activa dispara la cascada del texto. */}
      <div className="grid h-full">
        {diapositivas.map((diapositiva, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${total}: ${etiquetas[i] ?? ""}`}
            data-activa={i === indice ? "" : undefined}
            className={`h-full w-full transition duration-700 ease-(--curva-suave) [grid-area:1/1] motion-reduce:transition-none ${
              i === indice ? "z-10 translate-x-0 opacity-100" : `pointer-events-none opacity-0 ${i < indice ? "-translate-x-6" : "translate-x-6"}`
            }`}
            inert={i !== indice}
          >
            {montadas.has(i) || i === indice ? diapositiva : null}
          </div>
        ))}
      </div>

      {total > 1 && (
        <>
          <button type="button" onClick={() => ir(indice - 1)} className={`${claseFlecha} left-3 lg:left-5`} aria-label="Banner anterior">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => ir(indice + 1)} className={`${claseFlecha} right-3 lg:right-5`} aria-label="Banner siguiente">
            <ChevronRight className="size-5" />
          </button>

          {/* Cinta métrica a lo ancho del borde de abajo (64px; 48px en el teléfono). La franja no recibe toques (el
              banner de debajo sigue siendo su enlace); solo las estaciones y la pausa. */}
          <div
            className={`${plexMono.className} pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-12 items-end gap-2 bg-gradient-to-t from-pico-azul-oscuro/95 to-transparent px-4 md:h-16 md:gap-3 md:px-6`}
          >
            <div className="relative h-full flex-1">
              {/* Regla: línea base con las marcas. */}
              <span className="absolute inset-x-0 bottom-[22px] h-[14px] border-b border-pico-blanco/40" style={MARCAS_CINTA} aria-hidden />

              {/* Avance: crece de la estación activa a la siguiente (o al final en la última) con el reloj de arriba. */}
              <span
                key={indice}
                ref={barra}
                className="absolute bottom-[21px] h-[3px] origin-left rounded-full bg-rojo-claro shadow-[0_0_8px_color-mix(in_srgb,var(--color-rojo-claro)_70%,transparent)] motion-reduce:hidden"
                style={{ left: `${posicion(indice)}%`, width: `${finAvance - posicion(indice)}%`, transform: "scaleX(0)" }}
                aria-hidden
              />

              {/* Puntero rojo sobre la estación activa; se desliza a la nueva en 0,7 s. */}
              <span
                className="absolute bottom-[38px] h-0 w-0 -translate-x-1/2 border-x-[6px] border-t-[8px] border-x-transparent border-t-pico-rojo transition-[left] duration-700 ease-(--curva-suave) motion-reduce:transition-none"
                style={{ left: `${posicion(indice)}%` }}
                aria-hidden
              />

              {/* Estaciones: "01 PINTURAS" (en el teléfono, solo el número). */}
              {diapositivas.map((_, i) => {
                const activa = i === indice;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => ir(i)}
                    aria-label={`Ir al banner ${i + 1}`}
                    aria-current={activa ? "true" : undefined}
                    className={`pointer-events-auto absolute bottom-0 flex h-[22px] items-center truncate text-[11px] leading-none tracking-[.12em] uppercase max-[1439px]:tracking-[.06em] transition-colors ${
                      activa ? "text-pico-blanco" : "text-pico-blanco/60 hover:text-pico-blanco"
                    } ${claseFoco}`}
                    style={{ left: `${posicion(i)}%`, maxWidth: `${96 / total}%` }}
                  >
                    <span className={activa ? "text-rojo-claro" : ""}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="hidden truncate md:inline">&nbsp;{nombres[i] ?? ""}</span>
                  </button>
                );
              })}
            </div>

            {/* Pausa, al extremo derecho de la regla. */}
            <button
              type="button"
              onClick={() => setDetenido((d) => !d)}
              className={`pointer-events-auto mb-1 flex size-8 shrink-0 items-center justify-center rounded-chip text-pico-blanco ring-1 ring-pico-blanco/30 transition-colors hover:bg-pico-blanco/15 md:mb-2 ${claseFoco}`}
              aria-label={detenido ? "Reanudar carrusel" : "Pausar carrusel"}
            >
              {detenido ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
