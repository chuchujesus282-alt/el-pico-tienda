import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import type { NavegacionArbol } from "@/lib/arbolSaint";
import { type FacetasCategoria, nombreCorto } from "@/lib/filtrosCategoria";
import { FiltroMarcas, FiltroPrecio, ListaConMas, type OpcionMarca } from "./FiltrosVivos";
import { type EstadoCategoria, hrefCategoria } from "./rutas";

type Props = {
  slug: string;
  estado: EstadoCategoria;
  /** Nombre de la categoría: primera parte de la ruta del árbol y lo que se quita de los nombres ("Herramientas manuales" → "Manuales"). */
  nombreCategoria: string;
  /** Árbol de subcategorías de Saint en el nivel actual (lib/arbolSaint.ts). Sin él, la lista simple de abajo. */
  navegacion?: NavegacionArbol;
  subcategorias: string[];
  /** Cuentas reales de cada opción (lib/filtrosCategoria.ts). */
  facetas?: FacetasCategoria;
  /** Productos que se ven con los filtros puestos ("Ver N productos"). */
  total: number;
  /** Cuántos filtros hay puestos (la burbuja roja). */
  activos: number;
  /** "Limpiar": quita subcategoría, marcas y precio (deja la búsqueda y el orden). */
  hrefLimpiar: string;
};

const miles = new Intl.NumberFormat("es-VE");

/** La "marca" genérica de Saint (productos sin marca propia). */
const esGenerica = (marca: string) =>
  marca.trim().toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "") === "GENERICO";

/** Una sección del panel: título pequeño en IBM Plex Mono y una flechita para plegarla (details/summary). */
function Seccion({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <details open className="group/seccion border-b border-gris-borde/70 px-5 pt-4 pb-[18px] last:border-b-0">
      <summary
        className={`${plexMono.className} mb-2.5 flex cursor-pointer list-none items-center gap-1.5 text-[10.5px] max-md:text-[11px] font-medium tracking-[0.16em] text-gris-azulado uppercase marker:hidden [&::-webkit-details-marker]:hidden`}
      >
        {titulo}
        {nota && <small className="text-[10.5px] max-md:text-[11px] tracking-[0.04em] normal-case opacity-70">{nota}</small>}
        <ChevronDown className="ml-auto size-3.5 transition-transform duration-200 group-open/seccion:rotate-180" aria-hidden />
      </summary>
      {children}
    </details>
  );
}

type Opcion = { etiqueta: string; completo: string; href: string; activa: boolean; cantidad?: number; tieneHijas?: boolean };

/** Una subcategoría: nombre corto en una línea y la cantidad a la derecha; la activa en azul pico con la cantidad amarilla. */
function Fila({ opcion }: { opcion: Opcion }) {
  return (
    <li>
      <Link
        href={opcion.href}
        scroll={false}
        data-sigue-abierto=""
        aria-current={opcion.activa ? "true" : undefined}
        title={opcion.completo !== opcion.etiqueta ? opcion.completo : undefined}
        className={`-mx-2.5 flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-pico-azul ${
          opcion.activa
            ? "bg-pico-azul font-semibold text-pico-blanco shadow-[0_8px_16px_-10px_color-mix(in_srgb,var(--color-pico-azul)_70%,transparent)]"
            : "font-medium text-pico-azul hover:bg-campo"
        }`}
      >
        <span className="min-w-0 flex-1 truncate">{opcion.etiqueta}</span>
        {opcion.tieneHijas && !opcion.activa && <ChevronRight className="size-3.5 shrink-0 text-gris-azulado" aria-label="Tiene subcategorías" />}
        {opcion.cantidad !== undefined && (
          <span className={`${plexMono.className} shrink-0 text-[11px] ${opcion.activa ? "text-amarillo-obra" : "text-gris-azulado"}`}>
            {miles.format(opcion.cantidad)}
          </span>
        )}
      </Link>
    </li>
  );
}

/**
 * Arriba de la lista, cuando se está en un nivel: "← Volver" y la ruta completa
 * ("Construcción › Materiales de construcción › Agua y tubería"), donde cada parte se puede tocar.
 */
function RutaArbol({ slug, estado, nombreCategoria, navegacion }: Required<Pick<Props, "slug" | "estado" | "nombreCategoria" | "navegacion">>) {
  const { ruta, sonHermanas } = navegacion;
  // "Volver" lleva a la LISTA de arriba de la que se ve. En el último nivel la lista que se ve ya es la del nivel de
  // arriba (la actual entre sus hermanas: en Mortero se ven las de Obra gris), así que sube dos: a la lista donde está
  // Obra gris. Antes subía uno y mostraba la misma lista con "Todo en Obra gris" marcado (pedido de persona A).
  const arriba = ruta.at(sonHermanas ? -3 : -2);
  const aNivel = (sub: number | undefined) => hrefCategoria(slug, estado, { sub, subcategoria: undefined });
  return (
    <div className="mb-2.5 space-y-1.5 border-b border-gris-borde/70 pb-2.5">
      <Link
        href={aNivel(arriba?.codigo)}
        scroll={false}
        data-sigue-abierto=""
        // Solo "Volver", siempre el mismo largo: con el nombre del nivel la caja cambiaba de alto al pasar de uno a
        // otro (pedido de persona A). El lector de pantalla sí oye a dónde va.
        aria-label={`Volver a ${arriba?.nombre ?? nombreCategoria}`}
        className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-pico-rojo hover:underline"
      >
        <ArrowLeft className="size-3.5 shrink-0 transition-transform duration-200 motion-safe:group-hover:-translate-x-0.5" aria-hidden />
        Volver
      </Link>
      <nav aria-label="Ruta de subcategorías">
        <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs leading-snug text-gris-azulado">
          <li>
            <Link href={aNivel(undefined)} scroll={false} data-sigue-abierto="" className="area-tactil hover:text-pico-azul hover:underline">
              {nombreCategoria}
            </Link>
          </li>
          {ruta.map((parte, i) => (
            <li key={parte.codigo} className="flex items-center gap-x-1">
              <ChevronRight className="size-3 shrink-0" aria-hidden />
              {i === ruta.length - 1 ? (
                <span aria-current="location" className="font-semibold text-pico-azul">
                  {parte.nombre}
                </span>
              ) : (
                <Link href={aNivel(parte.codigo)} scroll={false} data-sigue-abierto="" className="area-tactil hover:text-pico-azul hover:underline">
                  {parte.nombre}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

/**
 * Panel "Filtros" de la página de categoría (rediseño del 2026-12-05): tarjeta blanca con "Filtros", la burbuja roja
 * con los filtros puestos y "Limpiar"; secciones plegables (Subcategoría, Precio en $, Marca) y abajo "Ver N
 * productos". Se usa en la barra lateral (escritorio, fija al bajar) y en el panel que sube desde abajo (teléfono).
 * Subcategorías: el árbol completo de Saint, un nivel a la vez (?sub=código), con sus cantidades. No hay filtro de
 * medida (los productos de Saint no traen la medida en sus datos) ni de disponibilidad (el inventario no es confiable).
 */
export default function FiltrosCategoria({ slug, estado, nombreCategoria, navegacion, subcategorias, facetas, total, activos, hrefLimpiar }: Props) {
  const actual = navegacion?.actual ?? null;
  const aNivel = (sub: number | undefined) => hrefCategoria(slug, estado, { sub, subcategoria: undefined });
  const cantidad = (codigo: number | undefined) =>
    facetas ? (codigo === undefined ? facetas.totalCategoria : (facetas.porNivel[codigo] ?? 0)) : undefined;

  let opcionesSub: Opcion[] = [];
  if (navegacion) {
    // "Todo en …" SIEMPRE arriba (pedido de persona A: que desapareciera al elegir una subcategoría era contraintuitivo).
    // Dentro de un nivel es ese nivel completo, marcado. En el último nivel (la actual marcada entre sus hermanas) es el
    // nivel de arriba, sin marcar: un toque vuelve a todo el grupo sin pasar por "Volver".
    const grupo = navegacion.sonHermanas ? navegacion.ruta.at(-2) : actual;
    const quitar = [nombreCategoria, ...(grupo ? [grupo.nombre] : [])];
    const todo = grupo ? `Todo en ${grupo.nombre}` : "Todas";
    opcionesSub = [
      { etiqueta: todo, completo: todo, href: aNivel(grupo?.codigo), activa: !navegacion.sonHermanas, cantidad: cantidad(grupo?.codigo) },
      ...navegacion.opciones
        .map((o) => ({
          etiqueta: nombreCorto(o.nombre, quitar),
          completo: o.nombre,
          href: aNivel(o.codigo),
          activa: navegacion.sonHermanas && o.codigo === actual?.codigo,
          tieneHijas: o.tieneHijas,
          cantidad: cantidad(o.codigo),
        }))
        // Sin productos con la marca o el precio elegidos: no se ofrece (salvo la elegida).
        .filter((o) => o.activa || o.cantidad !== 0),
    ];
  } else if (subcategorias.length > 0) {
    opcionesSub = [
      { etiqueta: "Todas", completo: "Todas", href: hrefCategoria(slug, estado, { subcategoria: undefined }), activa: !estado.subcategoria },
      ...subcategorias.map((s) => ({
        etiqueta: nombreCorto(s, [nombreCategoria]),
        completo: s,
        href: hrefCategoria(slug, estado, { subcategoria: s }),
        activa: estado.subcategoria === s,
      })),
    ];
  }
  const indiceActiva = opcionesSub.findIndex((o) => o.activa);
  const sobran = opcionesSub.length - 5;

  // Marcas: las marcadas primero, luego de la que tiene más productos a la que tiene menos.
  const marcadas = new Set(estado.marcas);
  const marcas: OpcionMarca[] = [
    ...(facetas?.marcas ?? []),
    // Una marcada que con los otros filtros quedó sin productos sigue en la lista (para poder desmarcarla).
    ...estado.marcas.filter((m) => !facetas?.marcas.some((f) => f.nombre === m)).map((nombre) => ({ nombre, cantidad: 0 })),
  ]
    .map((m) => ({
      ...m,
      // "GENERICO" de Saint: se muestra como "Otras marcas" y va al final (la URL sigue con el nombre de Saint).
      etiqueta: esGenerica(m.nombre) ? "Otras marcas" : undefined,
      activa: marcadas.has(m.nombre),
      href: hrefCategoria(slug, estado, {
        marcas: marcadas.has(m.nombre) ? estado.marcas.filter((x) => x !== m.nombre) : [...estado.marcas, m.nombre],
      }),
    }))
    .sort((a, b) => Number(b.activa) - Number(a.activa) || Number(esGenerica(a.nombre)) - Number(esGenerica(b.nombre)));

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center gap-2 border-b border-gris-borde/70 px-5 py-[18px]">
        <h2 className="text-lg font-bold text-pico-azul">
          Filtros
        </h2>
        {activos > 0 && (
          <span className={`${plexMono.className} grid h-[18px] min-w-[18px] place-items-center rounded-full bg-pico-rojo px-1 text-[10.5px] max-md:text-[11px] font-semibold text-pico-blanco`}>
            {activos}
          </span>
        )}
        {activos > 0 && (
          <Link
            href={hrefLimpiar}
            scroll={false}
            data-sigue-abierto=""
            className="ml-auto border-b border-campo-borde text-[12.5px] font-semibold text-gris-azulado hover:border-pico-azul hover:text-pico-azul"
          >
            Limpiar
          </Link>
        )}
      </div>

      {opcionesSub.length > 0 && (
        <Seccion titulo="Subcategoría">
          {navegacion && actual && <RutaArbol slug={slug} estado={estado} nombreCategoria={nombreCategoria} navegacion={navegacion} />}
          <ListaConMas
            filas={opcionesSub.map((o) => (
              <Fila key={o.href} opcion={o} />
            ))}
            etiquetaMas={`Ver ${sobran} más`}
            abierta={indiceActiva >= 5}
          />
        </Seccion>
      )}

      {facetas?.precios && (
        <Seccion titulo="Precio" nota="en $">
          <FiltroPrecio slug={slug} estado={estado} histograma={facetas.precios} />
        </Seccion>
      )}

      {marcas.length > 0 && (
        <Seccion titulo="Marca">
          <FiltroMarcas marcas={marcas} />
        </Seccion>
      )}

      {/* Solo en el panel del teléfono: lo cierra (es un enlace: PanelFiltrosMovil cierra con cualquier enlace sin
          data-sigue-abierto). En la computadora no va (2026-12-06). */}
      <div className="sticky bottom-0 mt-auto bg-campo px-5 pt-3.5 pb-[18px] lg:hidden">
        <a
          href="#listado"
          className="block rounded-[12px] bg-pico-rojo p-3 text-center text-sm font-bold text-pico-blanco shadow-[0_10px_20px_-12px_color-mix(in_srgb,var(--color-pico-rojo)_80%,transparent)] transition-colors hover:bg-pico-rojo-oscuro"
        >
          Ver {miles.format(total)} {total === 1 ? "producto" : "productos"}
        </a>
      </div>
    </div>
  );
}
