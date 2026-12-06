// Estilo de los accesos de la derecha del header (Calculadoras, Favoritos, Mi cuenta): UN solo lugar para que los
// tres se vean igual. Si agregas otro acceso al header, usa claseAccionHeader() y claseCuadritoHeader().
// Rediseño del 2026-12-04: el ícono (components/icons/IconosPico.tsx) va arriba dentro de un cuadrito de 38px
// (`campo`, radio 12px) y el nombre debajo en 12px (desde 1024px; antes, solo para lectores de pantalla). Al pasar el
// mouse, el cuadrito se pone amarillo claro y sube 2px. En su página (Calculadoras y Favoritos) el cuadrito queda
// amarillo claro con un borde amarillo. El Carrito es el botón rojo de BotonCarrito y no usa estas clases.

export function claseAccionHeader(): string {
  return "group relative flex flex-col items-center gap-[3px] rounded-[12px] px-1 text-[12px] leading-none font-semibold text-pico-blanco cursor-pointer [--icono-linea:var(--color-pico-blanco)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco lg:text-[12.5px]";
}

// 38px hasta 1024px y 40px desde ahí (cuadrito + nombre = 55.5px: cabe en el logo de 56px, el header no crece).
export function claseCuadritoHeader(activo = false): string {
  return `grid size-[38px] place-items-center rounded-[12px] transition duration-200 group-hover:bg-pico-blanco/18 motion-safe:group-hover:-translate-y-0.5 lg:size-10 lg:[&>svg]:size-[26px] ${
    activo ? "bg-amarillo-obra/18 ring-1 ring-amarillo-obra" : "bg-pico-blanco/10"
  }`;
}

/** ¿La página actual es esa sección (o una de sus páginas)? Ej.: "/calculadoras/bloques" está en "/calculadoras". */
export function estaEn(ruta: string | null, seccion: string): boolean {
  return !!ruta && (ruta === seccion || ruta.startsWith(`${seccion}/`));
}
