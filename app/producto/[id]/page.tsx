import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalificacionesProducto, EstrellasProducto } from "@/components/opiniones/CalificacionesVivas";
import AccionesCompra from "@/components/producto-detalle/AccionesCompra";
import BloquePrecio from "@/components/producto-detalle/BloquePrecio";
import CompraConVariantes from "@/components/producto-detalle/CompraConVariantes";
import { ComoLoRecibo, FavoritoFoto, FichaTecnica, LineaCodigo } from "@/components/producto-detalle/DetalleProducto";
import GaleriaZoom from "@/components/producto-detalle/GaleriaZoom";
import { type DatosMedida, ProveedorMedida } from "@/components/producto-detalle/MedidaElegida";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import ProductosRelacionados from "@/components/recomendaciones/ProductosRelacionados";
import RegistrarSenal from "@/components/recomendaciones/RegistrarSenal";
import RegistrarEvento from "@/components/eventos/RegistrarEvento";
import Contenedor from "@/components/ui/Contenedor";
import EncabezadoPagina from "@/components/ui/EncabezadoPagina";
import { getCategorias, getGrupo, getProducto } from "@/lib/catalogo";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";
import { descripcionProducto, formatearPrecio, tituloProducto } from "@/lib/formato";
import { getOpiniones } from "@/lib/opiniones";
import { direccionCorta } from "@/lib/tienda";
import type { Categoria, Producto } from "@/types/catalogo";

/** La referencia del fabricante, si la descripción de Saint es una ("Ref. 05708" → "05708"). */
function referenciaDe(producto: Producto): string | null {
  const descripcion = descripcionProducto(producto);
  return descripcion?.startsWith("Ref. ") ? descripcion.slice(5) : null;
}

// Página de producto — responsable: persona B (rama `producto`).
// Si el catálogo falla al buscar el producto, el error llega a error.tsx; mientras carga se muestra loading.tsx.

async function buscarCategoria(slug: string): Promise<Categoria | null> {
  try {
    return (await getCategorias()).find((c) => c.slug === slug) ?? null;
  } catch {
    return null; // sin la categoría la página igual funciona (la ruta muestra solo Inicio)
  }
}

export async function generateMetadata({ params }: PageProps<"/producto/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const producto = await getProducto(id);
    if (!producto) return { title: "Producto" };
    // Vista previa al compartir (WhatsApp): "Nombre | El Pico", el precio en $ y la marca, la foto del producto (o la
    // imagen general de El Pico si no tiene) y og:type product (Next no lo trae entre sus tipos: va en `other`).
    const nombre = tituloProducto(producto);
    const precio = `${producto.variantes ? "Desde " : ""}${formatearPrecio(producto.precio)}`;
    const descripcion = [precio, producto.marca ? `Marca ${producto.marca}` : null, "Centro Ferretero El Pico, Caracas. Pídelo por WhatsApp."]
      .filter(Boolean)
      .join(" · ");
    return {
      title: nombre,
      description: descripcion,
      openGraph: {
        title: `${nombre} | El Pico`,
        description: descripcion,
        siteName: "Centro Ferretero El Pico",
        locale: "es_VE",
        images: [producto.imagen ? { url: producto.imagen, alt: nombre } : IMAGEN_COMPARTIR],
      },
      other: {
        "og:type": "product",
        "product:price:amount": producto.precio.toFixed(2),
        "product:price:currency": "USD",
      },
    };
  } catch {
    return { title: "Producto" };
  }
}

export default async function PaginaProducto({ params, searchParams }: PageProps<"/producto/[id]">) {
  const { id } = await params;
  const { medida } = await searchParams;
  const [encontrado, conGrupo] = await Promise.all([getProducto(id), getGrupo(id)]);
  if (!encontrado) notFound();

  // Producto con medidas (lib/agrupaciones.ts): la página es la del grupo y se elige la medida. Se abre marcada la
  // medida de la dirección (?medida=CODIGO), o la del código pedido, o la primera.
  const grupo = conGrupo?.grupo;
  const pedida = typeof medida === "string" && grupo?.variantes.some((v) => v.id === medida) ? medida : undefined;
  const seleccion = pedida ?? conGrupo?.seleccion;
  const producto = grupo ? grupo.tarjeta : encontrado;
  const elegida = grupo?.variantes.find((v) => v.id === seleccion)?.producto ?? encontrado;

  const [categoria, opiniones] = await Promise.all([
    buscarCategoria(producto.categoriaSlug),
    getOpiniones(producto.id).catch(() => []),
  ]);
  const titulo = tituloProducto(producto);
  // La descripción de Saint: si es una referencia ("Ref. 05708") va en la línea del código y en la ficha; si no (el
  // color, el modelo), completa bajo el título. En un grupo de medidas, la de cada medida (CompraConVariantes).
  const descripcion = grupo ? null : descripcionProducto(producto);
  const detalle = descripcion && !referenciaDe(producto) ? descripcion : null;

  // Lo que cambia con la medida elegida (en un producto suelto, una sola entrada).
  const datos: Record<string, DatosMedida> = grupo
    ? Object.fromEntries(
        grupo.variantes.map((v) => [v.id, { titulo: tituloProducto(v.producto), referencia: referenciaDe(v.producto), medida: v.etiqueta }]),
      )
    : { [producto.id]: { titulo, referencia: referenciaDe(producto), medida: null } };
  const codigo = (grupo && seleccion) || producto.id;

  return (
    <div>
      <EncabezadoPagina
        ruta={[...(categoria ? [{ texto: categoria.nombre, href: `/categoria/${categoria.slug}` }] : []), { texto: titulo }]}
      />
      <Contenedor className="py-6 md:py-8">
        <ProveedorMedida inicial={codigo}>
          {/* Escritorio (2026-12-07): a la izquierda SOLO la foto (más baja que antes), fija al bajar; a la derecha el
              título, el precio, la compra, la ficha técnica y "Cómo lo recibo". Antes la ficha iba bajo la foto y
              quedaba muy abajo. Teléfono: foto, compra, "Cómo lo recibo" y la ficha al final (como antes). */}
          <article className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-10">
            <div className="relative motion-safe:animate-aparecer lg:sticky lg:top-[calc(var(--alto-header)+1.25rem)]">
              <GaleriaZoom
                src={producto.imagen}
                alt={titulo}
                categoria={producto.categoriaSlug}
                subcategoria={producto.subcategoria}
                encima={
                  <>
                    <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2 pr-16 md:top-[18px] md:left-[18px]">
                      {producto.marca && (
                        <span className="rounded-[9px] bg-pico-azul-oscuro px-[11px] py-1.5 text-[13px] font-bold text-pico-blanco">{producto.marca}</span>
                      )}
                      {categoria && (
                        <span className={`${plexMono.className} rounded-[9px] bg-pico-azul-claro px-2.5 py-[7px] text-[10.5px] max-md:text-[11px] tracking-[0.1em] text-pico-azul uppercase`}>
                          ● {categoria.nombre}
                        </span>
                      )}
                    </div>
                    <FavoritoFoto codigo={codigo} datos={datos} />
                  </>
                }
              />
            </div>

            <div className="flex flex-col motion-safe:animate-aparecer motion-safe:[animation-delay:60ms]">
              <h1 className="text-[26px] leading-[1.08] font-bold tracking-[-0.01em] text-pico-azul md:text-[34px]">{titulo}</h1>
              {detalle && <p className="mt-2 text-lg leading-snug text-gris-texto">{detalle}</p>}
              <div className="mt-3 flex flex-col gap-2">
                <LineaCodigo codigo={codigo} datos={datos} />
                <EstrellasProducto productoId={producto.id} opiniones={opiniones} />
              </div>

              {grupo && seleccion ? (
                // Precio de la medida elegida + barra de medidas + cantidad y "Agregar".
                <CompraConVariantes variantes={grupo.variantes} seleccionInicial={seleccion} />
              ) : (
                <>
                  <BloquePrecio producto={producto} />
                  <AccionesCompra producto={producto} />
                </>
              )}

              {/* Desde 1024px la ficha va justo después de la compra (order); en el teléfono, al final. */}
              <div className="lg:order-2">
                <ComoLoRecibo codigo={codigo} datos={datos} direccion={direccionCorta()} />
                <p className="mt-3 text-center text-[12.5px] text-gris-azulado">
                  No cobramos en la web ·{" "}
                  <Link href="/como-comprar" className="border-b border-campo-borde font-semibold text-pico-azul hover:border-pico-azul">
                    ¿Cómo se compra?
                  </Link>
                </p>
              </div>
              <div className="lg:order-1">
                <FichaTecnica codigo={codigo} datos={datos} marca={producto.marca} tipo={producto.subcategoria} />
              </div>
            </div>
          </article>
        </ProveedorMedida>

        {/* La sección grande de calificaciones solo cuando hay opiniones; mientras tanto, las estrellas bajo el título. */}
        <CalificacionesProducto productoId={producto.id} opiniones={opiniones} className="mt-10 md:mt-14" soloConOpiniones />

        {/* "También te puede servir": complementarios + similares (lib/recomendaciones/). */}
        <ProductosRelacionados
          producto={elegida}
          href={categoria ? `/categoria/${categoria.slug}` : undefined}
          className="mt-10 md:mt-14"
        />
        {/* En un grupo cuenta como vista la medida que se abrió (es la que existe en el catálogo). */}
        <RegistrarSenal senales={[{ tipo: "visto", id: elegida.id }]} />
        {/* Evento para análisis (persona A, lib/eventos/): no dibuja nada. En un grupo, la medida que se abrió. */}
        <RegistrarEvento evento={{ tipo: "producto_visto", producto: elegida.id }} />
      </Contenedor>
    </div>
  );
}
