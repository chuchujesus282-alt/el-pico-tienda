import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import Plano from "@/components/icons/pico/Plano";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import type { BannerInicio as DatosBanner, VarianteBanner } from "./contenidoInicio";
import FotoBanner from "./FotoBanner";
import SeguridadVisible from "./SeguridadVisible";
import GriferiaAgua from "./GriferiaAgua";

type Props = {
  banner: DatosBanner;
  /** Atributo sizes de next/image según el ancho que ocupa el banner. */
  sizes: string;
  /**
   * "grande" para el carrusel principal; "lateral" para los de al lado (compactos en móvil:
   * solo título, para que el primer producto suba); "normal" para los demás.
   */
  tamano?: "grande" | "lateral" | "normal";
  /** Carga la imagen de inmediato (solo el primer banner visible de la página). */
  prioritario?: boolean;
  /** Solo carrusel: "01 / CONSTRUCCIÓN", el mismo número y nombre de su estación en la cinta métrica. */
  etiqueta?: string;
  className?: string;
};

// Degradado del carrusel (rediseño): de izquierda a derecha, azul pico oscuro al 90 % → al 65 % en el 34 % →
// transparente en el 62 %, para que el texto se lea sobre cualquier foto.
const DEGRADADO_HERO =
  "bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-pico-azul-oscuro)_90%,transparent)_0%,color-mix(in_srgb,var(--color-pico-azul-oscuro)_65%,transparent)_34%,transparent_62%)]";
// Sombra fuerte del sello rojo y del botón blanco del carrusel.
const SOMBRA_FUERTE = "shadow-[0_16px_30px_-12px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_85%,transparent)]";

// El rojo queda reservado para Agregar, precios y Enviar pedido: los banners llevan su
// llamado a la acción en blanco sobre azul, o en azul sobre azul claro.
const variantes: Record<VarianteBanner, { fondo: string; titulo: string; texto: string; icono: string; boton: string }> = {
  azul: {
    fondo: "bg-gradient-to-br from-pico-azul via-pico-azul to-pico-azul-oscuro",
    titulo: "text-pico-blanco",
    texto: "text-pico-blanco/80",
    icono: "text-pico-blanco/10",
    boton: "bg-pico-blanco text-pico-azul group-hover:bg-pico-azul-claro",
  },
  oscuro: {
    fondo: "bg-gradient-to-br from-pico-azul-oscuro to-pico-azul",
    titulo: "text-pico-blanco",
    texto: "text-pico-blanco/80",
    icono: "text-pico-blanco/10",
    boton: "bg-pico-blanco text-pico-azul group-hover:bg-pico-azul-claro",
  },
  claro: {
    fondo: "bg-gradient-to-br from-pico-azul-claro to-pico-blanco",
    titulo: "text-pico-azul",
    texto: "text-pico-azul/75",
    icono: "text-pico-azul/10",
    boton: "bg-pico-azul text-pico-blanco group-hover:bg-pico-azul-oscuro",
  },
};

/** Enlace interno con next/link; externo (ej. WhatsApp) en pestaña nueva. */
function Destino({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/**
 * Banner enlazado de la página principal. Con `imagen` la muestra a sangre; sin ella,
 * arma el banner con los colores de marca (título, texto y llamado a la acción).
 */
export default function BannerInicio({ banner, sizes, tamano = "normal", prioritario = false, etiqueta, className = "" }: Props) {
  const estilo = variantes[banner.variante ?? "azul"];
  const Icono = banner.icono;
  const grande = tamano === "grande";
  const lateral = tamano === "lateral";
  // Normal con ícono (los horizontales genéricos del inicio): el plano mide una parte del ANCHO DEL BANNER (no de la
  // pantalla, @container) y el texto tiene reservado lo que queda a su izquierda, así ningún texto (el más largo de
  // las 10 categorías) choca con el dibujo, sea cual sea el ancho del banner.
  const conPlano = Boolean(Icono) && !grande && !lateral;
  // El texto del carrusel se lee gracias al degradado azul de la izquierda (DEGRADADO_HERO; rediseño del 2026-12-02,
  // reemplazó a la sombra que llevaba el texto sobre las fotos).
  // En el teléfono, los banners con foto que traen `tituloMovil` (Herramientas, Construcción; pedido de persona A: "en
  // lugar de tanto texto") solo llevan el nombre de la sección esquinado arriba a la izquierda, y la foto se ve limpia.
  // Desde `md`, el título, la descripción y el botón de siempre.
  const esquina = grande && Boolean(banner.escenaFoto) && Boolean(banner.tituloMovil);

  return (
    <Destino
      href={banner.href}
      className={`group grupo-icono relative block overflow-hidden ${
        // Los banners sueltos flotan y se elevan al pasar el mouse; el del carrusel va dentro de su marco (que recorta
        // las esquinas y lleva la sombra).
        grande ? "" : "rounded-banner shadow-tarjeta transition duration-200 hover:shadow-tarjeta-hover motion-safe:hover:-translate-y-1"
      } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${
        banner.imagen ? "bg-gris-borde" : estilo.fondo
      } ${conPlano ? "@container" : ""} ${className}`}
    >
      {banner.imagen ? (
        <Image
          src={banner.imagen}
          alt={banner.alt}
          fill
          sizes={sizes}
          loading={prioritario ? "eager" : undefined}
          fetchPriority={prioritario ? "high" : undefined}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div className={`relative flex h-full flex-col justify-center gap-2 ${grande ? "hero-cascada " : ""}${
          grande
            ? // Abajo, lugar para la cinta métrica (48px en el teléfono, 64px; desde 1024px va más arriba: la barra de
              // tareas se monta sobre el borde).
              "p-5 pb-14 md:gap-3 md:px-16 md:py-10 md:pb-20 lg:gap-4 lg:px-24 lg:pb-28 2xl:px-28"
            : lateral
              ? "p-4 sm:p-5 md:p-6"
              : conPlano
                ? "gap-3 p-6 pr-[calc(30cqw+1.75rem)]! @md:p-8 @2xl:p-10"
                : "gap-3 p-6 md:p-10 lg:px-12"
        }`}>
          {Icono && (
            // Plano técnico del ícono a la derecha (entero, sin cortarse); flota apenas y sus piezas se animan al pasar el mouse.
            <span
              className={`pointer-events-none absolute top-1/2 -translate-y-1/2 motion-safe:animate-flotar ${
                grande ? "right-4 hidden sm:block lg:right-20 2xl:right-28" : lateral ? "right-2 hidden sm:block" : "right-3 @md:right-4"
              }`}
              aria-hidden
            >
              <Plano
                Icono={Icono}
                tono={banner.variante === "claro" ? "oscuro" : "claro"}
                className={`transition-transform duration-700 ease-(--curva-suave) group-hover:scale-105 ${
                  grande ? "w-48 md:w-64 lg:w-80" : lateral ? "w-28 md:w-36" : "w-[30cqw] max-w-56"
                }`}
              />
            </span>
          )}
          {/* Foto quieta (Herramientas, Construcción, Pinturas…): cualquier banner del carrusel que traiga `escenaFoto`. */}
          {grande && banner.escenaFoto && <FotoBanner {...banner.escenaFoto} prioritario={prioritario} />}
          {/* Foto del EPP con la "linterna" que enciende las franjas reflectivas, solo en el de seguridad del carrusel. */}
          {grande && banner.id === "seguridad-visible" && <SeguridadVisible prioritario={prioritario} />}
          {/* Ducha o lavamanos en 3D (según el día) con el agua que sale fría o caliente al pasar el cursor. */}
          {grande && banner.id === "griferia-agua" && <GriferiaAgua />}
          {/* Degradado azul para leer el texto (en el teléfono, los de foto con `tituloMovil` van limpios). */}
          {grande && <span className={`pointer-events-none absolute inset-0 ${DEGRADADO_HERO} ${esquina ? "hidden md:block" : ""}`} aria-hidden />}
          {grande && etiqueta && (
            <p
              className={`${plexMono.className} relative text-[10px] leading-none tracking-[0.16em] text-amarillo-obra uppercase md:text-[11px] ${
                esquina ? "hidden md:block" : ""
              }`}
            >
              {etiqueta}
            </p>
          )}
          {grande && banner.tituloPartes ? (
            // Título en dos tiempos: la frase en una línea y la palabra clave enorme, en mayúsculas, sobre un
            // bloque rojo inclinado (el filete de la marca hecho sello). Al pasar el mouse crecen juntos, barra y palabra,
            // desde la izquierda y con el mismo rebote.
            <p className={`relative font-bold ${estilo.titulo} ${esquina ? "hidden md:block" : ""}`}>
              {/* La frase a 44px y la palabra a 66px desde 1024px (rediseño); las palabras de más de 8 letras, algo menores. */}
              <span className="block text-base leading-none md:text-3xl lg:text-[44px]">{banner.tituloPartes[0]}</span>
              <span
                className={`relative isolate mt-2 inline-block origin-left px-2.5 pt-1 leading-[0.92] tracking-[-0.02em] text-[var(--color-sello-texto,var(--color-pico-blanco))] uppercase transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:group-hover:scale-[1.08] md:mt-3 md:px-4 ${
                  banner.tituloPartes[1].length > 8 ? "text-2xl md:text-5xl lg:text-[54px]" : "text-3xl md:text-6xl lg:text-[66px]"
                }`}
              >
                {/* Rojo de la marca con letra blanca, salvo que el banner defina --color-sello y --color-sello-texto
                    (la escena de seguridad: placa amarilla con la palabra en azul marino). */}
                <span
                  data-sello="" // la escena de seguridad le da un resplandor cálido en modo linterna
                  className={`absolute inset-0 -z-10 -skew-x-12 rounded-sm bg-[var(--color-sello,var(--color-pico-rojo))] ${SOMBRA_FUERTE} transition-colors duration-500`}
                  aria-hidden
                />
                {banner.tituloPartes[1]}
              </span>
            </p>
          ) : (
            <>
              <span
                className={`relative h-1 -skew-x-12 rounded-sm bg-pico-rojo transition-all duration-300 group-hover:w-14 ${
                  grande ? "w-10 lg:w-14 lg:group-hover:w-20" : lateral ? "hidden w-8 sm:block" : "w-10 lg:w-12 lg:group-hover:w-16"
                }`}
                aria-hidden
              />
              <p
                className={`relative ${conPlano ? "" : "max-w-[80%]"} font-bold text-balance ${estilo.titulo} ${
                  grande
                    ? "text-2xl leading-[1.05] tracking-tight md:text-5xl lg:max-w-[55%] lg:text-6xl"
                    : lateral
                      ? "text-base leading-tight sm:text-xl"
                      : conPlano
                        ? // Crece con el banner: "Seguridad industrial" o "Herramientas" caben en el más angosto.
                          "text-[clamp(1.375rem,6.5cqw,2.25rem)] leading-tight"
                        : "text-2xl leading-tight md:text-3xl lg:text-4xl"
                }`}
              >
                {banner.titulo}
                {lateral && <ChevronRight className="ml-0.5 inline size-4 align-[-2px] sm:hidden" aria-hidden />}
              </p>
            </>
          )}
          {banner.texto && (
            // En el banner grande y en móvil se omite el texto: no cabe con el título y el botón.
            <p
              // data-descripcion-banner: la escena de grifería cambia el texto según la escena del día.
              data-descripcion-banner={grande ? "" : undefined}
              className={`relative ${conPlano ? "" : "max-w-[75%]"} text-sm ${estilo.texto} ${
                grande
                  ? // hero-descripcion: sin animación de entrada (ver globals.css; animada, Chrome no la pintaba).
                    // En el teléfono el carrusel mide 158px: sin descripción.
                    `hero-descripcion hidden md:line-clamp-2 md:text-base lg:max-w-[50%] lg:text-lg ${banner.tituloPartes ? "md:max-w-[50%]" : ""}`
                  : lateral
                    ? "hidden sm:line-clamp-2"
                    : conPlano
                      ? "line-clamp-3 @md:text-base @2xl:text-lg"
                      : "line-clamp-3 md:text-base lg:text-lg"
              }`}
            >
              {banner.texto}
            </p>
          )}
          {banner.textoBoton && (
            // Es un span y no <Boton>: todo el banner ya es un enlace. Misma forma que Boton. data-boton-banner: en
            // táctil, la escena de seguridad solo deja navegar desde aquí (tocar el resto enciende la linterna).
            <span
              data-boton-banner=""
              className={`relative mt-1 h-10 w-fit items-center gap-1 rounded-boton px-4 text-sm font-semibold transition duration-200 motion-safe:group-hover:-translate-y-0.5 ${
                grande ? SOMBRA_FUERTE : "shadow-tarjeta group-hover:shadow-boton-hover"
              } ${estilo.boton} ${
                grande
                  ? // En el teléfono (158px de alto) sin botón: todo el banner es el enlace.
                    "hidden md:mt-2 md:inline-flex lg:h-12 lg:px-6 lg:text-base"
                  : lateral
                    ? "hidden sm:inline-flex"
                    : conPlano
                      ? "inline-flex @md:mt-2 @md:h-12 @md:px-6 @md:text-base"
                      : "inline-flex md:mt-2 md:h-12 md:px-6 md:text-base"
              }`}
            >
              {banner.textoBoton}
              <ChevronRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </span>
          )}
          {esquina && (
            // Solo en el teléfono: el nombre de la sección sobre el bloque rojo inclinado de la marca, en la esquina.
            <span
              className="absolute top-4 left-4 isolate inline-flex items-center gap-1 px-3 py-1.5 text-base leading-none font-bold tracking-wide text-pico-blanco uppercase md:hidden"
            >
              <span className="absolute inset-0 -z-10 -skew-x-12 rounded-sm bg-pico-rojo shadow-boton-hover" aria-hidden />
              {banner.tituloMovil}
              <ChevronRight className="size-4" aria-hidden />
            </span>
          )}
        </div>
      )}
    </Destino>
  );
}
