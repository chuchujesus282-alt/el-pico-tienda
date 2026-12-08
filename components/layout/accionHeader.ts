// Estilo de los accesos de la derecha del header (Pega tu lista, Calculadoras, Favoritos, Mi cuenta): UN solo lugar
// para que se vean igual. Si agregas otro acceso al header, usa claseAccionHeader() y claseCuadritoHeader().
// 2026-12-07: ícono de línea de 22px (components/icons/IconosCabecera.tsx) en un cuadrito de 40px, radio 12px, fondo
// blanco al 8 % y borde interior blanco al 12 %; al pasar el mouse (y en su página), fondo `rojo-claro` al 16 % y
// borde `rojo-claro` al 50 %, en .2s. El nombre va debajo en blanco, 12.5px, peso 600 (desde 1024px; antes, solo
// para lectores de pantalla). El Carrito es el botón rojo de BotonCarrito y no usa estas clases.

export function claseAccionHeader(): string {
  return "group relative flex flex-col items-center gap-[3px] rounded-[12px] px-1 text-[12.5px] leading-none font-semibold text-pico-blanco cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco";
}

/** Cuadrito + nombre = 55.5px: cabe en el alto del logo (56px), el header no crece. */
export const CUADRITO_HEADER_BASE = "grid size-10 place-items-center rounded-[12px] ring-1 ring-inset transition-colors duration-200 [&>svg]:size-[22px]";
const CUADRITO_REPOSO = "bg-pico-blanco/8 ring-pico-blanco/12";
const CUADRITO_AMARILLO = "bg-rojo-claro/16 ring-rojo-claro/50"; // 2026-12-08: antes amarillo

export function claseCuadritoHeader(activo = false): string {
  return `${CUADRITO_HEADER_BASE} ${
    activo ? CUADRITO_AMARILLO : `${CUADRITO_REPOSO} group-hover:bg-rojo-claro/16 group-hover:ring-rojo-claro/50`
  }`;
}

/** ¿La página actual es esa sección (o una de sus páginas)? Ej.: "/calculadoras/bloques" está en "/calculadoras". */
export function estaEn(ruta: string | null, seccion: string): boolean {
  return !!ruta && (ruta === seccion || ruta.startsWith(`${seccion}/`));
}
