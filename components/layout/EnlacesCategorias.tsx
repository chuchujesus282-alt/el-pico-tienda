"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import IconoCategoria from "@/components/icons/IconosCategoria";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import type { Categoria } from "@/types/catalogo";

// Barra de categorías (desde 768px), rediseño del 2026-12-05: cada categoría con su cuadrito de color
// (IconosCategoria) y, al pasar el MOUSE, un menú desplegable con sus subcategorías y marcas. Los datos del menú se
// piden a /api/menu-categoria al pasar por la categoría (una vez por categoría y visita).

const DESVANECIDO = "2rem";
/** Demora para abrir el menú: así no salta al cruzar la barra con el mouse. */
const DEMORA_ABRIR = 150;
/** Margen para pasar de la barra al menú (o volver) sin que se cierre. */
const DEMORA_CERRAR = 100;
const ANCHO_MENU = 900;
const BORDE = 16;

type DatosMenu = {
  total: number;
  subcategorias: { codigo: number; nombre: string; cantidad: number }[];
  marcas: string[];
};

/** Lo ya pedido (o pidiéndose), por categoría. null: falló. */
const pedidos = new Map<string, Promise<DatosMenu | null>>();
function pedirMenu(slug: string): Promise<DatosMenu | null> {
  let pedido = pedidos.get(slug);
  if (!pedido) {
    pedido = fetch(`/api/menu-categoria?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? (r.json() as Promise<DatosMenu>) : null))
      .catch(() => null);
    // Si falla, se puede volver a intentar la próxima vez que pase el mouse.
    pedido.then((datos) => {
      if (!datos) pedidos.delete(slug);
    });
    pedidos.set(slug, pedido);
  }
  return pedido;
}

const cifra = (n: number) => n.toLocaleString("es-VE");

export default function EnlacesCategorias({ categorias }: { categorias: Categoria[] }) {
  const ruta = usePathname();
  const marco = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  // Bordes con contenido oculto: ahí se desvanece la fila para indicar que se puede deslizar.
  const [oculto, setOculto] = useState({ inicio: false, fin: false });
  const [estadoMenu, setAbierto] = useState<{ slug: string; izquierda: number; ancho: number; ruta: string } | null>(null);
  // Al cambiar de página, el menú abierto en la anterior ya no cuenta (se cierra solo).
  const abierto = estadoMenu?.ruta === ruta ? estadoMenu : null;
  const [datos, setDatos] = useState<Record<string, DatosMenu | null>>({});
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    const medir = () => {
      setOculto({
        inicio: el.scrollLeft > 4,
        fin: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    };
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    el.addEventListener("scroll", medir, { passive: true });
    // La categoría actual siempre queda a la vista.
    el.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
    return () => {
      observador.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, [categorias, ruta]);

  const cerrar = useCallback(() => {
    clearTimeout(reloj.current);
    setAbierto(null);
  }, []);

  // Escape cierra el menú.
  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [abierto, cerrar]);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const alEntrar = (e: React.PointerEvent<HTMLAnchorElement>, slug: string) => {
    if (e.pointerType !== "mouse") return; // En pantallas táctiles el toque entra directo a la categoría.
    const item = e.currentTarget;
    clearTimeout(reloj.current);
    pedirMenu(slug).then((d) => setDatos((previos) => (slug in previos && previos[slug] ? previos : { ...previos, [slug]: d })));
    reloj.current = setTimeout(() => {
      const caja = marco.current?.getBoundingClientRect();
      if (!caja) return;
      const ancho = Math.min(ANCHO_MENU, caja.width - 2 * BORDE);
      const desde = item.getBoundingClientRect().left - caja.left;
      setAbierto({ slug, ancho, ruta, izquierda: Math.max(BORDE, Math.min(desde, caja.width - ancho - BORDE)) });
    }, DEMORA_ABRIR);
  };

  const alSalir = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => setAbierto(null), DEMORA_CERRAR);
  };

  // Volver al marco (de la barra al menú) cancela el cierre pendiente.
  const alVolver = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && abierto) clearTimeout(reloj.current);
  };

  const mascara = `linear-gradient(to right, ${oculto.inicio ? `transparent, black ${DESVANECIDO}` : "black, black"}, ${
    oculto.fin ? `black calc(100% - ${DESVANECIDO}), transparent` : "black, black"
  })`;

  const categoriaAbierta = abierto ? categorias.find((c) => c.slug === abierto.slug) : undefined;

  return (
    <div ref={marco} className="relative" onPointerLeave={alSalir} onPointerEnter={alVolver}>
      {/* Margen de la página menos el relleno del ítem (8px a los dos lados): el primer ícono alinea con el logo y el
          último texto con el carrito. Desde 1280px van repartidas con el mismo espacio (justify-between); bajo 1440px,
          un poco más compactas para que quepan las 10 (antes, a 1280px, la última se salía). */}
      <ul
        ref={lista}
        style={{ maskImage: mascara, WebkitMaskImage: mascara }}
        className={`sin-scrollbar relative mx-auto flex max-w-pagina gap-1 overflow-x-auto px-[calc(var(--margen-pagina)-0.5rem)] pt-2 pb-[11px] ${
          categorias.length >= 6 ? "xl:justify-between" : ""
        }`}
      >
        {categorias.map((categoria) => {
          const href = `/categoria/${categoria.slug}`;
          const activa = ruta === href;
          const desplegada = abierto?.slug === categoria.slug;
          return (
            <li key={categoria.slug} className="shrink-0">
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                aria-expanded={desplegada}
                onPointerEnter={(e) => alEntrar(e, categoria.slug)}
                // Barra azul oscuro (2026-12-06): íconos de un solo estilo (cuadrito blanco translúcido, dibujo blanco,
                // con --cat-fondo/--cat-linea); la actual en rojo. El menú desplegable conserva los colores.
                className={`flex items-center gap-2 rounded-xl px-2 py-[7px] text-sm leading-6 font-semibold max-[1439px]:gap-1.5 max-[1439px]:px-[7px] max-[1439px]:text-[13px] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-pico-blanco ${
                  activa
                    ? "bg-rojo-claro/12 text-rojo-claro [--cat-fondo:var(--color-pico-rojo)] [--cat-linea:var(--color-pico-blanco)]"
                    : `text-header-texto [--cat-fondo:color-mix(in_srgb,var(--color-pico-blanco)_10%,transparent)] [--cat-linea:var(--color-pico-blanco)] ${
                        desplegada ? "bg-pico-blanco/6 shadow-[inset_0_-3px_0_var(--color-pico-rojo)]" : "hover:bg-pico-blanco/6"
                      }`
                }`}
              >
                <IconoCategoria slug={categoria.slug} className="size-6 max-[1439px]:size-5" />
                {categoria.nombre}
                {desplegada && <ChevronDown className="size-3 text-header-etiqueta" strokeWidth={3} aria-hidden />}
              </Link>
            </li>
          );
        })}
      </ul>

      {abierto && categoriaAbierta && (
        <MenuCategoria
          categoria={categoriaAbierta}
          datos={datos[abierto.slug]}
          cargando={!(abierto.slug in datos)}
          style={{ left: abierto.izquierda, width: abierto.ancho }}
          alElegir={cerrar}
        />
      )}
    </div>
  );
}

function MenuCategoria({
  categoria,
  datos,
  cargando,
  style,
  alElegir,
}: {
  categoria: Categoria;
  datos: DatosMenu | null | undefined;
  cargando: boolean;
  style: React.CSSProperties;
  alElegir: () => void;
}) {
  const base = `/categoria/${categoria.slug}`;
  const conMarcas = !!datos && datos.marcas.length > 0;
  return (
    // pt-2: el hueco entre la barra y la tarjeta también es del menú (el mouse no "sale" al cruzarlo).
    <div className="absolute top-full z-40 pt-2" style={style}>
      <div className="grid grid-cols-[1.6fr_1fr] overflow-hidden rounded-[20px] bg-pico-blanco shadow-[0_30px_60px_-24px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_45%,transparent),0_0_0_1px_var(--color-gris-borde)] motion-safe:animate-aparecer">
        <div className="px-[22px] py-5">
          <div className="flex items-center gap-3 border-b border-gris-borde/70 pb-3.5">
            <IconoCategoria slug={categoria.slug} className="size-10" />
            <div className="min-w-0">
              <small className={`block ${plexMono.className} text-[10px] max-md:text-[11px] font-medium tracking-[.14em] text-gris-azulado uppercase`}>
                Categoría{datos ? ` · ${cifra(datos.total)} productos` : ""}
              </small>
              <b className="block text-xl leading-tight font-bold text-pico-azul">{categoria.nombre}</b>
            </div>
            <Link href={base} onClick={alElegir} className="ml-auto shrink-0 text-[13px] font-semibold text-pico-rojo hover:underline">
              Ver todo →
            </Link>
          </div>

          {cargando ? (
            <div className="mt-2.5 grid grid-cols-2 gap-x-[18px] gap-y-2 pt-1" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="h-7 animate-pulse rounded-[10px] bg-campo" />
              ))}
            </div>
          ) : datos && datos.subcategorias.length > 0 ? (
            <ul className="mt-2.5 grid grid-cols-2 gap-x-[18px] gap-y-0.5">
              {datos.subcategorias.map((s) => (
                <li key={s.codigo}>
                  <Link
                    href={`${base}?sub=${s.codigo}`}
                    onClick={alElegir}
                    className="flex items-center justify-between gap-3 rounded-[10px] px-2.5 py-[9px] text-sm font-medium text-pico-azul transition-colors hover:bg-campo"
                  >
                    <span className="truncate">{s.nombre}</span>
                    <em className={`shrink-0 ${plexMono.className} text-[11px] font-medium text-gris-azulado not-italic`}>{cifra(s.cantidad)}</em>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-gris-texto">
              {datos ? "Mira todos los productos de esta categoría." : "No pudimos cargar las subcategorías. Entra a la categoría para verlas."}
            </p>
          )}
        </div>

        <div className="border-l border-gris-borde/70 bg-menu-fondo px-[22px] py-5">
          {conMarcas && (
            <>
              <small className={`${plexMono.className} text-[10px] max-md:text-[11px] font-medium tracking-[.14em] text-gris-azulado`}>MARCAS</small>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {datos.marcas.map((marca) => (
                  <Link
                    key={marca}
                    href={`${base}?marca=${encodeURIComponent(marca)}`}
                    onClick={alElegir}
                    className="rounded-full border border-gris-borde bg-pico-blanco px-3 py-[7px] text-[13px] leading-none font-semibold text-pico-azul transition-colors hover:border-pico-azul"
                  >
                    {marca}
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className={`rounded-[20px] bg-pico-azul p-4 text-pico-blanco ${conMarcas ? "mt-[18px]" : ""}`}>
            <b className="block text-[15px] font-bold">¿No sabes cuál elegir?</b>
            <span className="mt-0.5 block text-[12.5px] text-pico-blanco/75">Escríbenos y te ayudamos a elegir.</span>
            <a
              href={enlaceWhatsApp(`¡Hola, El Pico! Necesito ayuda para elegir en ${categoria.nombre}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-block text-[13px] font-semibold text-rojo-claro hover:underline"
            >
              Pregúntanos por WhatsApp →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
