import { BannerCentral, nombreDe, tituloCentral } from "./bannersPorCategoria";
import CarruselBanners from "./CarruselBanners";
import { textosCategoria } from "./contenidoInicio";

type Props = {
  /** Slugs de las categorías del carrusel central del día (lib/rotacionBanners.ts), en orden. */
  categorias: string[];
  /** Total de productos de cada una, en el mismo orden (getProductosPorCategoria); null si no hay dato. */
  totales?: (number | null)[];
};

/**
 * Banners cuya foto llega a la esquina de arriba a la derecha (el cuñete de Pinturas, el chaleco de Seguridad): ahí la
 * cota va compacta y entre el título y los productos, para no tapar el producto principal.
 */
const COTA_COMPACTA = new Set(["pinturas", "seguridad-industrial"]);

/**
 * Carrusel principal a todo el ancho del Contenedor (ya no lleva banners laterales). Cada diapositiva es la variante
 * central de su categoría (bannersPorCategoria.tsx); solo la primera carga su imagen con prioridad.
 * Alto: proporción 16:10 en móvil, 2:1 en tableta y 3:1 en escritorio, para que no crezca de más.
 */
export default function BloqueBanners({ categorias, totales = [] }: Props) {
  if (categorias.length === 0) return null;

  return (
    <CarruselBanners
      className="aspect-[16/10] shadow-tarjeta-hover md:aspect-[2/1] lg:aspect-[3/1] 2xl:aspect-[10/3]"
      etiquetas={categorias.map(tituloCentral)}
      nombres={categorias.map(nombreDe)}
      cotas={categorias.map((slug, i) => {
        const total = totales[i];
        // Sin dato (o 0: la categoría no está en Saint o no cargó), sin caja en ese banner.
        return total ? { total, descripcion: textosCategoria[slug]?.texto, compacta: COTA_COMPACTA.has(slug) } : null;
      })}
      diapositivas={categorias.map((slug, i) => (
        <BannerCentral key={slug} slug={slug} prioritario={i === 0} />
      ))}
    />
  );
}
