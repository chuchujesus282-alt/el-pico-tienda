// "Sube tu lista" (/lista): qué archivos se aceptan y cómo se convierte lo que lee Claude en el texto de la hoja.
// Puro (lo usan el navegador y el servidor), con pruebas en lib/__tests__/listaArchivo.test.ts.

export type TipoArchivo = "imagen" | "pdf" | "xlsx" | "docx" | "texto";

/** Tope del archivo que se sube: 8 MB (una foto ya va achicada desde el navegador; un PDF de varias páginas cabe). */
export const MAXIMO_BYTES = 8 * 1024 * 1024;

/** Lo que acepta el selector de archivos del navegador. */
export const ACEPTA =
  "image/*,application/pdf,.pdf,.xlsx,.docx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/csv,text/plain";

/** Fotos que entiende Claude. Otras (HEIC del iPhone) el navegador las pasa a JPEG antes de subirlas. */
export const IMAGENES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export type TipoImagen = (typeof IMAGENES)[number];

/**
 * Tipo de archivo por su nombre y su tipo MIME. null: no se acepta (los .xls y .doc viejos tampoco: se pide guardarlos
 * como .xlsx o .docx, ver `mensajeNoAceptado`).
 */
export function tipoDeArchivo(nombre: string, mime: string): TipoArchivo | null {
  const extension = nombre.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  if ((IMAGENES as readonly string[]).includes(mime)) return "imagen";
  if (mime === "application/pdf" || extension === "pdf") return "pdf";
  if (extension === "xlsx") return "xlsx";
  if (extension === "docx") return "docx";
  if (extension === "csv" || extension === "txt" || mime === "text/plain" || mime === "text/csv") return "texto";
  return null;
}

export function mensajeNoAceptado(nombre: string): string {
  const extension = nombre.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  if (extension === "xls") return "Ese Excel es de una versión vieja: ábrelo y guárdalo como .xlsx, o tómale una foto.";
  if (extension === "doc") return "Ese Word es de una versión vieja: ábrelo y guárdalo como .docx, o tómale una foto.";
  return "Ese archivo no lo podemos leer. Sube una foto, un PDF, un Excel (.xlsx), un Word (.docx) o un .txt.";
}

/** Una línea leída por Claude: cantidad, unidad de venta ("" si no hay) y el producto ya corregido. */
export type LineaLeidaIA = { cantidad: number; unidad: string; producto: string };

/** Las unidades que entiende la búsqueda de la lista (lib/lista.ts, UNIDADES). Se le piden a Claude tal cual. */
export const UNIDADES_LISTA = [
  "saco", "galón", "cuñete", "tobo", "cuarto", "rollo", "metro", "kilo", "unidad", "caja", "bolsa", "litro", "paquete",
] as const;

/** Las líneas de Claude → el texto de la hoja ("10 saco cemento gris"), que después busca /api/lista como siempre. */
export function lineasATexto(lineas: LineaLeidaIA[], maximo = 50): string {
  return lineas
    .map((l) => {
      const cantidad = Number.isFinite(l.cantidad) && l.cantidad > 0 ? Math.min(Math.ceil(l.cantidad), 9999) : 1;
      const producto = l.producto.replace(/[\r\n;•]+|,(?!\d)/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
      const unidad = (UNIDADES_LISTA as readonly string[]).includes(l.unidad.trim().toLowerCase()) ? l.unidad.trim().toLowerCase() : "";
      return producto ? [cantidad, unidad, producto].filter(Boolean).join(" ") : "";
    })
    .filter(Boolean)
    .slice(0, maximo)
    .join("\n");
}
