import Link from "next/link";
import { SearchX } from "lucide-react";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import GrillaProductos from "@/components/producto/GrillaProductos";
import TituloSeccion from "@/components/ui/TituloSeccion";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import type { Categoria, Producto } from "@/types/catalogo";

type Props = {
  consulta: string;
  /** "¿Quisiste decir…?" */
  sugerencia: string | null;
  /** Categoría más parecida a lo buscado (si se encontró). */
  categoria: Categoria | null;
  /** Lo más vendido de esa categoría (o de la tienda): la página nunca queda vacía. */
  productos: Producto[];
  /** Categorías para sugerir ("Prueba con…"): las primeras del menú. */
  populares?: Categoria[];
};

/**
 * Búsqueda sin resultados: un mensaje amable, la corrección si la hay, 3 o 4 categorías para seguir buscando, el botón
 * "Pregúntanos por WhatsApp" (con lo que buscó en el mensaje) y lo más vendido para seguir comprando.
 */
export default function SinResultados({ consulta, sugerencia, categoria, productos, populares = [] }: Props) {
  const mensaje = consulta
    ? `¡Hola, El Pico! Busqué “${consulta}” en la web y no lo encontré. ¿Lo tienen?`
    : "¡Hola, El Pico! Tengo una consulta.";
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-3 rounded-[20px] bg-pico-blanco sombra-flota px-6 py-9 text-center">
        <SearchX className="size-10 text-campo-borde" strokeWidth={1.5} aria-hidden />
        <p className="text-lg font-bold text-pico-azul">
          {consulta ? <>No encontramos “{consulta}”, pero seguro te podemos ayudar</> : "Escribe qué estás buscando"}
        </p>
        {sugerencia && (
          <p className="text-sm text-texto">
            ¿Quisiste decir{" "}
            <Link href={`/buscar?q=${encodeURIComponent(sugerencia)}`} className="font-semibold text-pico-rojo underline-offset-2 hover:underline">
              {sugerencia}
            </Link>
            ?
          </p>
        )}
        <p className="max-w-md text-[13px] text-gris-texto">
          Revisa cómo está escrito, prueba con otra palabra o mira estas categorías. Si no lo ves, pregúntanos: muchas cosas
          las tenemos en la tienda.
        </p>
        {populares.length > 0 && (
          <ul className="mt-1 flex flex-wrap justify-center gap-2" aria-label="Categorías sugeridas">
            {populares.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/categoria/${c.slug}`}
                  className="inline-flex h-9 items-center rounded-full bg-campo px-3.5 text-[13px] font-semibold text-pico-azul transition-colors hover:bg-campo-borde"
                >
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <a
          href={enlaceWhatsApp(mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex h-11 items-center gap-2 rounded-[12px] bg-pico-rojo px-5 text-sm font-bold text-pico-blanco transition duration-200 hover:bg-pico-rojo-oscuro motion-safe:hover:-translate-y-0.5"
        >
          <LogoWhatsApp className="size-5" blanco />
          Pregúntanos por WhatsApp
        </a>
      </div>

      {productos.length > 0 && (
        <section aria-label="Productos sugeridos">
          <TituloSeccion
            titulo={categoria ? `Lo más vendido en ${categoria.nombre}` : "Lo más vendido"}
            href={categoria ? `/categoria/${categoria.slug}` : undefined}
          />
          <GrillaProductos productos={productos} />
        </section>
      )}
    </div>
  );
}
