import type { Metadata } from "next";

import Link from "next/link";
import SelectorOrden from "@/components/categoria/SelectorOrden";
import SinResultados from "@/components/busqueda/SinResultados";
import GrillaProductos from "@/components/producto/GrillaProductos";
import RegistrarSenal from "@/components/recomendaciones/RegistrarSenal";
import RegistrarEvento from "@/components/eventos/RegistrarEvento";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Contenedor from "@/components/ui/Contenedor";
import CargarMas from "@/components/producto/CargarMas";
import { resultadosDeBusqueda, type ResultadosPagina } from "@/lib/busquedaPagina";
import { getCategorias } from "@/lib/catalogo";
import { leerOrdenBusqueda, OPCIONES_ORDEN_BUSQUEDA, type OrdenBusqueda } from "@/lib/resultadosBusqueda";
import type { Categoria } from "@/types/catalogo";

// Resultados de búsqueda (/buscar?q=…&cat=…&orden=…) — responsable: persona A. Usa la búsqueda inteligente de
// lib/recomendaciones/ con el índice compartido del servidor (lib/indiceServidor.ts; el mismo de las sugerencias del
// header). Encima, lib/resultadosBusqueda.ts: orden por coincidencia, cantidades por categoría, filtro y orden por precio.

/** Cuántas tarjetas se muestran (como antes; las cantidades de las pastillas cuentan TODOS los resultados). */
const MOSTRADOS = 60;
/** En el teléfono se ven de a 24. */
const POR_TANDA = 24;

type Parametros = Awaited<PageProps<"/buscar">["searchParams"]>;
const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function leerConsulta(parametros: Parametros): string {
  return (primero(parametros.q) ?? "").trim().slice(0, 100);
}

function hrefBuscar(consulta: string, cambios: { cat?: string; orden?: OrdenBusqueda }): string {
  const p = new URLSearchParams({ q: consulta });
  if (cambios.cat) p.set("cat", cambios.cat);
  if (cambios.orden && cambios.orden !== "relevancia") p.set("orden", cambios.orden);
  return `/buscar?${p}`;
}

export async function generateMetadata({ searchParams }: PageProps<"/buscar">): Promise<Metadata> {
  const consulta = leerConsulta(await searchParams);
  return { title: consulta ? `Resultados para “${consulta}”` : "Buscar productos", robots: { index: false } };
}

/** "BÚSQUEDA" y "Resultados para “palabra”" (la palabra en rojo). */
function Titulo({ consulta, cantidad }: { consulta: string; cantidad?: number }) {
  return (
    <div className="min-w-0">
      <p className={`${plexMono.className} text-[10.5px] max-md:text-[11px] tracking-[0.16em] text-gris-azulado uppercase`}>
        Búsqueda
        {cantidad !== undefined && cantidad > 0 && (
          <span>
            {" "}
            · {cantidad.toLocaleString("es-VE")} {cantidad === 1 ? "resultado" : "resultados"}
          </span>
        )}
      </p>
      <h1 className="mt-1.5 text-[26px] leading-tight font-bold break-words text-pico-azul md:text-[34px]">
        {consulta ? (
          <>
            Resultados para “<span className="text-pico-rojo">{consulta}</span>”
          </>
        ) : (
          "Buscar productos"
        )}
      </h1>
    </div>
  );
}

export default async function PaginaBuscar({ searchParams }: PageProps<"/buscar">) {
  const parametros = await searchParams;
  const consulta = leerConsulta(parametros);
  const orden = leerOrdenBusqueda(primero(parametros.orden));

  const pedida = primero(parametros.cat);
  let datos: ResultadosPagina;
  let categorias: Categoria[] = [];
  try {
    [datos, categorias] = await Promise.all([resultadosDeBusqueda(consulta, pedida, orden), getCategorias().catch(() => [])]);
  } catch {
    return (
      <Contenedor className="space-y-6 py-6 md:py-10">
        <Titulo consulta={consulta} />
        <p className="rounded-[20px] bg-pico-blanco sombra-flota p-6 text-center text-sm text-gris-texto">
          No pudimos conectar con el catálogo en este momento. Intenta de nuevo en unos minutos.
        </p>
      </Contenedor>
    );
  }

  // Cuenta TODOS los resultados (pastillas); se muestran los primeros 60 del filtro elegido (24 en el teléfono, y
  // "Cargar más" trae los siguientes de a 24, de la misma lista: lib/busquedaPagina.ts).
  const { resultado, total, porCategoria, categoria: cat, lista } = datos;
  const visibles = lista.slice(0, MOSTRADOS);
  const categoria = categorias.find((c) => c.slug === resultado.categoriaCercana) ?? null;
  const nombreDe = (slug: string) => categorias.find((c) => c.slug === slug)?.nombre ?? slug;

  const pastillas = [
    { slug: undefined, nombre: "Todo", cantidad: total },
    ...porCategoria.map((c) => ({ slug: c.slug, nombre: nombreDe(c.slug), cantidad: c.cantidad })),
  ];

  return (
    <Contenedor className="space-y-5 py-6 md:py-10">
      {consulta && <RegistrarSenal senales={[{ tipo: "busqueda", termino: consulta }]} />}
      {/* Evento para análisis (lib/eventos/). "resultados" llega hasta 60: 60 = "60 o más" (como siempre). */}
      {consulta && <RegistrarEvento evento={{ tipo: "busqueda", termino: consulta, resultados: Math.min(total, MOSTRADOS) }} />}

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <Titulo consulta={consulta} cantidad={total} />
        {total > 0 && (
          <SelectorOrden
            actual={orden}
            opciones={OPCIONES_ORDEN_BUSQUEDA.map((o) => ({ ...o, href: hrefBuscar(consulta, { cat, orden: o.valor }) }))}
          />
        )}
      </div>

      {/* Pastillas por categoría con la cantidad real; en el teléfono, una fila que se desliza de lado. */}
      {total > 0 && porCategoria.length > 0 && (
        <nav aria-label="Filtrar por categoría" className="-mx-(--margen-pagina) overflow-x-auto px-(--margen-pagina) [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0">
          <ul className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {pastillas.map((p) => {
              const activa = p.slug === cat;
              return (
                <li key={p.slug ?? "todo"}>
                  <Link
                    href={hrefBuscar(consulta, { cat: p.slug, orden })}
                    scroll={false}
                    aria-current={activa ? "true" : undefined}
                    className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 max-md:h-11 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      activa
                        ? "bg-pico-azul-oscuro text-pico-blanco"
                        : "bg-pico-blanco text-pico-azul shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_8%,transparent)] hover:bg-campo"
                    }`}
                  >
                    {p.nombre}
                    <span className={`${plexMono.className} text-[11px] ${activa ? "text-amarillo-obra" : "text-gris-azulado"}`}>
                      {p.cantidad.toLocaleString("es-VE")}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {resultado.tipo === "parcial" && (
        <p className="rounded-boton bg-pico-azul-claro px-4 py-3 text-sm text-texto">
          No encontramos todo lo que escribiste; estos productos se parecen.
          {resultado.sugerencia && (
            <>
              {" "}
              ¿Quisiste decir{" "}
              <Link
                href={`/buscar?q=${encodeURIComponent(resultado.sugerencia)}`}
                className="font-semibold text-pico-rojo underline-offset-2 hover:underline"
              >
                {resultado.sugerencia}
              </Link>
              ?
            </>
          )}
        </p>
      )}

      {visibles.length > 0 ? (
        <>
          <GrillaProductos productos={visibles} titulo="Resultados" limiteMovil={POR_TANDA} />
          {/* Teléfono: 24 y "Cargar más" (en la computadora, los 60 de siempre). */}
          <CargarMas
            key={`${consulta}|${cat}|${orden}`}
            mostrados={Math.min(POR_TANDA, lista.length)}
            total={lista.length}
            url={`/api/listado?${new URLSearchParams({ tipo: "buscar", q: consulta, ...(cat ? { cat } : {}), orden })}`}
          />
        </>
      ) : (
        <SinResultados
          consulta={consulta}
          sugerencia={resultado.sugerencia}
          categoria={categoria}
          productos={resultado.alternativos}
          populares={categorias.slice(0, 4)}
        />
      )}
    </Contenedor>
  );
}
