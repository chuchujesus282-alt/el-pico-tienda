import type { CSSProperties } from "react";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { aficheDe, tamanoTitulo } from "@/lib/afiches-categoria";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";
import CarruselCirculo, { type ProductoCirculo } from "./CarruselCirculo";
import estilos from "./AficheCategoria.module.css";

type Props = {
  slug: string;
  nombre: string;
  /** Productos de la categoría completa; null si Saint no respondió (la línea dice solo "CATEGORÍA"). */
  total: number | null;
  /** "Ver lo más vendido": la grilla ordenada (por relevancia mientras no haya orden por ventas). */
  hrefMasVendido: string;
  /** Destacados de lib/afiches-categoria.ts que existen y tienen foto. */
  productos: ProductoCirculo[];
};

const miles = new Intl.NumberFormat("es-VE");

/** Ancho aproximado del nombre en "em" (Chakra Petch 700 con -0.035em): para achicar el título si no cabe. */
function anchoEnEm(nombre: string): number {
  let em = 0;
  for (const letra of nombre) em += letra === " " ? 0.28 : /[ilíjtfr]/.test(letra) ? 0.36 : /[mwMW]/.test(letra) ? 0.86 : /[A-ZÁÉÍÓÚ]/.test(letra) ? 0.66 : 0.58;
  return em;
}

/**
 * Encabezado tipo AFICHE de /categoria/[slug] (reemplaza a BannerPlano en esa página; BannerPlano y sus banners siguen
 * en el proyecto). Bloque de color plano de la categoría (lib/afiches-categoria.ts) con un brillo suave; a la
 * izquierda "03 · CATEGORÍA · 1.353 PRODUCTOS", el nombre gigante (entra desde la izquierda), la descripción y dos
 * botones; a la derecha el círculo blanco con su fila de cápsulas (CarruselCirculo); abajo una franja de obra o una
 * línea del acento. El título nunca se parte: se achica si no cabe al lado del círculo y las cápsulas.
 */
export default function AficheCategoria({ slug, nombre, total, hrefMasVendido, productos }: Props) {
  const afiche = aficheDe(slug);
  const largo = nombre.replace(/\s/g, "").length > 14;
  const variables = {
    "--af-fondo": afiche.fondo,
    "--af-texto": afiche.texto,
    "--af-acento": afiche.acento,
    "--af-titulo": `${tamanoTitulo(nombre)}px`,
    "--af-titulo-movil": `${largo ? 44 : 56}px`,
    "--af-titulo-tableta": `${largo ? 64 : 84}px`,
    "--af-em": anchoEnEm(nombre).toFixed(2),
  } as CSSProperties;

  const boton2 =
    afiche.boton.tipo === "calculadora" ? (
      <Link href={afiche.boton.href} className={`${estilos.boton} ${afiche.oscuro ? estilos.botonOscuro : estilos.botonClaro}`}>
        {/* En el teléfono solo la primera palabra ("Calcular"): el botón va al lado del círculo. */}
        {afiche.boton.texto.split(" ")[0]}
        <span className={estilos.soloAncho}>{afiche.boton.texto.split(" ").slice(1).join(" ")}</span>
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    ) : (
      <a
        href={enlaceWhatsApp(MENSAJE_CONSULTA)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${estilos.boton} ${estilos.botonWhatsApp}`}
      >
        <LogoWhatsApp className="size-4" blanco />
        {/* En el teléfono solo "WhatsApp": el botón va al lado del círculo y no cabe la frase entera. */}
        <span className={estilos.soloAncho}>Pregunta por</span>
        WhatsApp
      </a>
    );

  return (
    <section aria-labelledby="titulo-categoria" className={estilos.afiche} style={variables}>
      <span className={estilos.brillo} aria-hidden />

      {/* Lupa solo en el teléfono (como en EncabezadoPagina): en esta página el buscador del header no sale. */}
      <Link href="/buscar" aria-label="Buscar productos" className={estilos.lupa}>
        <Search className="size-5" aria-hidden />
      </Link>

      <div className={estilos.texto}>
        <p className={`${plexMono.className} ${estilos.linea}`}>
          {afiche.numero && <span className={estilos.numero}>{afiche.numero}</span>}
          {total === null ? (
            <span>Categoría</span>
          ) : (
            <span>
              {/* En el teléfono solo "2.713 productos": la línea va al lado del círculo y la lupa. */}
              <span className={estilos.desdeTableta}>Categoría · </span>
              {miles.format(total)} productos
            </span>
          )}
        </p>
        <h1 id="titulo-categoria" className={estilos.titulo}>
          {nombre}
        </h1>
        {afiche.descripcion && <p className={estilos.descripcion}>{afiche.descripcion}</p>}
        <div className={estilos.botones}>
          <Link href={hrefMasVendido} className={`${estilos.boton} ${estilos.botonPrincipal}`}>
            Ver lo más vendido
          </Link>
          {boton2}
        </div>
      </div>

      <div className={estilos.circulo}>
        <CarruselCirculo productos={productos} ilustracion={afiche.ilustracion} />
      </div>
      <span className={afiche.franja === "obra" ? estilos.franjaObra : estilos.franjaLinea} aria-hidden />
    </section>
  );
}
