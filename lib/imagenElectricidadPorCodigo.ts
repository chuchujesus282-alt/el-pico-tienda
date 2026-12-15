import catalogo from "../datos/imagenesElectricidad.json";

type Entrada = { nombre: string; marca: string; descripcion: string; imagen: string };
const referencias: Record<string, Entrada> = catalogo;
const normalizarFoto = (texto?: string | null) => (texto ?? "").trim().replace(/\s+/g, " ").toUpperCase();

/** Una referencia verificada solo se reutiliza para el mismo código, nombre y marca de Saint. */
export function imagenElectricidadPorCodigo(p: {
  id: string;
  nombre: string;
  marca: string | null;
  descripcion?: string | null;
  categoriaSlug: string;
}): string | undefined {
  if (p.categoriaSlug !== "electricidad" || !Object.hasOwn(referencias, p.id)) return undefined;
  const dato = referencias[p.id];
  if (normalizarFoto(p.nombre) !== dato.nombre || normalizarFoto(p.marca) !== dato.marca) return undefined;
  if (normalizarFoto(p.descripcion) !== dato.descripcion) return undefined;
  return dato.imagen;
}
