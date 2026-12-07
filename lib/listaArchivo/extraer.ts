import { inflateRawSync } from "node:zlib";

// "Sube tu lista" (/lista): saca el TEXTO de un Excel (.xlsx), un Word (.docx), un .csv o un .txt, sin librerías (los
// .xlsx y .docx son un zip con XML adentro). Lógica pura, con pruebas (lib/__tests__/listaArchivo.test.ts). Las
// fotos y los PDF no pasan por aquí: los lee Claude directamente (lib/listaArchivo/leerConClaude.ts).

/** Tope de lo que se descomprime (contra los "zip bomba"): 8 MB en total. */
const MAXIMO_DESCOMPRIMIDO = 8 * 1024 * 1024;
/** Tope del texto que sale (una lista de 50 líneas cabe de sobra). */
export const MAXIMO_TEXTO = 20_000;

/** Lee los archivos de un zip cuyo nombre cumpla `quiero`. Solo "guardado" (0) y "deflate" (8), como los de Office. */
export function leerZip(datos: Buffer, quiero: (nombre: string) => boolean): Map<string, string> {
  // Fin del directorio central: firma 0x06054b50, buscada desde el final (puede llevar un comentario de hasta 64 KB).
  let fin = -1;
  for (let i = datos.length - 22; i >= Math.max(0, datos.length - 22 - 65_535); i--) {
    if (datos.readUInt32LE(i) === 0x06054b50) {
      fin = i;
      break;
    }
  }
  if (fin < 0) throw new Error("No es un zip");
  const entradas = datos.readUInt16LE(fin + 10);
  let p = datos.readUInt32LE(fin + 16);
  const salida = new Map<string, string>();
  let total = 0;
  for (let n = 0; n < entradas && p + 46 <= datos.length; n++) {
    if (datos.readUInt32LE(p) !== 0x02014b50) break;
    const metodo = datos.readUInt16LE(p + 10);
    const comprimido = datos.readUInt32LE(p + 20);
    const largoNombre = datos.readUInt16LE(p + 28);
    const largoExtra = datos.readUInt16LE(p + 30);
    const largoComentario = datos.readUInt16LE(p + 32);
    const local = datos.readUInt32LE(p + 42);
    const nombre = datos.toString("utf8", p + 46, p + 46 + largoNombre);
    p += 46 + largoNombre + largoExtra + largoComentario;
    if (!quiero(nombre) || local + 30 > datos.length || datos.readUInt32LE(local) !== 0x04034b50) continue;
    const inicio = local + 30 + datos.readUInt16LE(local + 26) + datos.readUInt16LE(local + 28);
    const crudo = datos.subarray(inicio, inicio + comprimido);
    const resto = MAXIMO_DESCOMPRIMIDO - total;
    if (resto <= 0) break;
    let contenido: Buffer;
    if (metodo === 0) contenido = crudo.subarray(0, resto);
    else if (metodo === 8) contenido = inflateRawSync(crudo, { maxOutputLength: resto });
    else continue;
    total += contenido.length;
    salida.set(nombre, contenido.toString("utf8"));
  }
  return salida;
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** &amp; &lt; &#233; &#x00E9; → caracteres. */
export function decodificarXml(texto: string): string {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (todo, e: string) => {
    if (e[0] === "#") {
      const codigo = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(codigo) && codigo > 0 && codigo < 0x110000 ? String.fromCodePoint(codigo) : "";
    }
    return ENTIDADES[e.toLowerCase()] ?? todo;
  });
}

/** Texto de los `<t>` de un pedazo de XML de Excel (una celda o un texto compartido con varios tramos). */
const textosT = (xml: string) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => decodificarXml(m[1])).join("");

/** Número de hoja de "xl/worksheets/sheet12.xml" (para leerlas en orden). */
const numeroHoja = (nombre: string) => Number(nombre.match(/sheet(\d+)\.xml$/)?.[1] ?? 0);

/** Excel (.xlsx) → una línea por fila con sus celdas separadas por tabulador, todas las hojas en orden. */
export function textoDeXlsx(datos: Buffer): string {
  const archivos = leerZip(datos, (n) => n === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const compartidos = [...(archivos.get("xl/sharedStrings.xml") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textosT(m[1]));
  const hojas = [...archivos.keys()].filter((n) => n.startsWith("xl/worksheets/")).sort((a, b) => numeroHoja(a) - numeroHoja(b));
  const filas: string[] = [];
  for (const hoja of hojas) {
    for (const fila of archivos.get(hoja)!.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const celdas = [...fila[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(([, atributos, dentro = ""]) => {
        const tipo = atributos.match(/\bt="([^"]+)"/)?.[1];
        if (tipo === "inlineStr") return textosT(dentro);
        const valor = decodificarXml(dentro.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? "");
        if (tipo === "s") return compartidos[Number(valor)] ?? "";
        return valor;
      });
      const linea = celdas.map((c) => c.replace(/\s+/g, " ").trim()).filter(Boolean).join("\t");
      if (linea) filas.push(linea);
    }
  }
  return filas.join("\n").slice(0, MAXIMO_TEXTO);
}

/** Word (.docx) → el texto: un párrafo por línea; en las tablas, una fila por línea con las celdas separadas por tabulador. */
export function textoDeDocx(datos: Buffer): string {
  const xml = leerZip(datos, (n) => n === "word/document.xml").get("word/document.xml");
  if (!xml) throw new Error("No es un Word");
  const texto = xml
    .replace(/<w:instrText\b[\s\S]*?<\/w:instrText>/g, "")
    .replace(/<w:(?:tab|br|cr)\b[^>]*\/>/g, " ")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<\/w:tc>/g, "\t")
    .replace(/<\/w:tr>/g, "\n")
    .replace(/<(?!\/?w:t[\s>])[^>]*>/g, "")
    .replace(/<\/?w:t(?:\s[^>]*)?>/g, "");
  return decodificarXml(texto)
    // El fin de párrafo dentro de una celda va justo antes del fin de celda: la fila queda en una sola línea.
    .replace(/\n+\t/g, "\t")
    .split("\n")
    .map((l) => l.replace(/[  ]+/g, " ").replace(/\s*\t\s*/g, "\t").replace(/^\t+|\t+$/g, "").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, MAXIMO_TEXTO);
}

/** .txt / .csv → texto (UTF-8; si no lo es, Windows-1252, que es como guarda Excel en español). */
export function textoPlano(datos: Buffer): string {
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(datos);
  } catch {
    texto = new TextDecoder("windows-1252").decode(datos);
  }
  return texto.replace(/^﻿/, "").replace(/\r\n?/g, "\n").slice(0, MAXIMO_TEXTO);
}
