import { BannerCentral, nombreDe, tituloCentral } from "./bannersPorCategoria";
import CarruselBanners from "./CarruselBanners";

type Props = {
  /** Slugs de las categorías del carrusel central del día (lib/rotacionBanners.ts), en orden. */
  categorias: string[];
  /** Marco y alto propios (ej. la columna derecha de la portada, más compacta). Sin ella, el de siempre. */
  className?: string;
};

const CLASE_DE_SIEMPRE = "marco-foto h-[158px] rounded-[18px]! md:h-[360px] md:rounded-[30px]! md:border-8! lg:h-[470px]";

/**
 * Carrusel principal a todo el ancho del Contenedor. Cada diapositiva es la variante central de su categoría
 * (bannersPorCategoria.tsx); solo la primera carga su imagen con prioridad.
 * Rediseño: dentro de un marco blanco (marco-foto: 4px en el teléfono, 8px desde 768px), con bordes de 30px (18px en
 * el teléfono) y sombra profunda. Alto: 158px en el teléfono, 360px en tableta y 470px desde 1024px.
 * Cada diapositiva lleva la etiqueta "01 / CONSTRUCCIÓN": el mismo número y nombre de su estación en la cinta métrica.
 */
export default function BloqueBanners({ categorias, className = CLASE_DE_SIEMPRE }: Props) {
  if (categorias.length === 0) return null;
  const nombres = categorias.map(nombreDe);

  return (
    <CarruselBanners
      className={className}
      etiquetas={categorias.map(tituloCentral)}
      nombres={nombres}
      diapositivas={categorias.map((slug, i) => (
        <BannerCentral key={slug} slug={slug} prioritario={i === 0} etiqueta={`${String(i + 1).padStart(2, "0")} / ${nombres[i]}`} />
      ))}
    />
  );
}
