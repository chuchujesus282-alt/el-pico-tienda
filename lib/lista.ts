import type { SearchResult } from "minisearch";
import type { IndiceBusqueda } from "@/lib/recomendaciones/busqueda";
import { esMedida, palabrasClave, raiz, sinAcentos } from "@/lib/recomendaciones/normalizar";
import { SINONIMOS_LISTA } from "@/lib/sinonimos-lista";
import type { Producto } from "@/types/catalogo";

// "Pega tu lista" (/lista): lee una lista de materiales escrita a mano ("10 sacos de cemento gris") y busca cada
// línea en el catálogo con la búsqueda de siempre (el índice de lib/recomendaciones/busqueda.ts). Sin servicios de
// pago: reglas simples y un puntaje. Lógica pura, con pruebas (lib/__tests__/lista.test.ts).

/** Máximo de líneas por lista. */
export const MAXIMO_LINEAS = 50;
/** Largo máximo de una línea (lo demás se corta). */
const LARGO_LINEA = 120;

// ── 1. Separar ──────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Texto pegado → líneas: por saltos de línea, punto y coma, viñetas y comas (la coma de un decimal, "42,5", no
 * separa). Quita las viñetas y los números de lista del comienzo ("- ", "• ", "1) ", "2. "). Como mucho 50.
 */
export function separarLista(texto: string): string[] {
  return texto
    .replace(/\r\n?/g, "\n")
    .split(/\n|;|[•·▪►✓✔]|,(?!\d)/)
    .map((l) =>
      l
        .replace(/^\s*(?:[-*–—+>]+|\d{1,2}[.)](?=\s))\s*/, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, LARGO_LINEA),
    )
    .filter((l) => /[a-z0-9]/i.test(l))
    .slice(0, MAXIMO_LINEAS);
}

// ── 2. Leer cada línea ─────────────────────────────────────────────────────────────────────────────────────────

const NUMEROS: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, medio: 1, media: 1,
};

/**
 * Unidades de venta. `producto`: además de unidad es el nombre del producto (una "cabilla", un "rollo" de manto),
 * así que se queda entre las palabras a buscar. Las demás (saco, galón…) solo suman puntos si el producto las dice.
 */
const UNIDADES: { nombre: string; alias: string[]; producto?: boolean }[] = [
  { nombre: "saco", alias: ["saco", "sco"] },
  { nombre: "galón", alias: ["galon", "gl", "gal", "glon"] },
  { nombre: "cuñete", alias: ["cunete", "cunet"] },
  { nombre: "tobo", alias: ["tobo", "cubeta"] },
  { nombre: "cuarto", alias: ["cuarto"] },
  { nombre: "cabilla", alias: ["cabilla"], producto: true },
  { nombre: "rollo", alias: ["rollo"] },
  { nombre: "metro", alias: ["metro", "mt", "mts", "mtr"] },
  { nombre: "kilo", alias: ["kilo", "kg", "kgs", "kilogramo"] },
  { nombre: "unidad", alias: ["unidad", "und", "unds", "ud", "uds", "pza", "pieza"] },
  { nombre: "caja", alias: ["caja"] },
  { nombre: "bolsa", alias: ["bolsa"] },
  { nombre: "litro", alias: ["litro", "lt", "lts"] },
  { nombre: "lámina", alias: ["lamina"], producto: true },
  { nombre: "paquete", alias: ["paquete", "paq"] },
  { nombre: "tubo", alias: ["tubo"], producto: true },
];
const UNIDAD_DE = new Map(UNIDADES.flatMap((u) => u.alias.map((a) => [raiz(a), u] as const)));

export type LineaLeida = {
  /** Lo que escribió el cliente, tal cual. */
  original: string;
  /** Cantidad (sin cantidad = 1). Siempre entera, mínimo 1. */
  cantidad: number;
  /** Unidad de venta ("saco", "galón"…) o null. */
  unidad: string | null;
  /** Medidas ya unificadas ("1/2", "12mm", "42.5kg"). */
  medidas: string[];
  /** Palabras clave para buscar (sin medidas ni unidades; con los sinónimos de la lista aplicados). */
  palabras: string[];
};

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Los sinónimos de lib/sinonimos-lista.ts, palabra o frase completa (con plural "s"/"es"). */
function aplicarSinonimosLista(texto: string): string {
  let salida = texto;
  for (const { de, a } of SINONIMOS_LISTA) {
    for (const frase of de) {
      salida = salida.replace(new RegExp(`(^|[^a-z0-9])${escapar(sinAcentos(frase))}(?:es|s)?(?=$|[^a-z0-9])`, "g"), `$1${a}`);
    }
  }
  return salida;
}

/** Cantidad al comienzo: "10 sacos", "10 x cemento", "dos galones", "media docena de…", "docena". */
function leerCantidad(texto: string): { cantidad: number; resto: string } {
  const numero = texto.match(/^(\d+(?:[.,]\d+)?)(?:\s*x\s+|\s+|$)/);
  if (numero) return { cantidad: Math.max(1, Math.ceil(Number(numero[1].replace(",", ".")))), resto: texto.slice(numero[0].length) };
  const docena = texto.match(/^(media\s+docena|una\s+docena|docena)\b\s*(?:de\s+)?/);
  if (docena) return { cantidad: docena[1].startsWith("media") ? 6 : 12, resto: texto.slice(docena[0].length) };
  const palabra = texto.match(/^([a-z]+)\s+/);
  if (palabra && palabra[1] in NUMEROS) return { cantidad: NUMEROS[palabra[1]], resto: texto.slice(palabra[0].length) };
  // "cemento x 10" o "cemento (10)" al final.
  const alFinal = texto.match(/\s(?:x\s*|\()(\d{1,4})\)?\s*$/);
  if (alFinal) return { cantidad: Number(alFinal[1]), resto: texto.slice(0, alFinal.index) };
  return { cantidad: 1, resto: texto };
}

/** Una línea de la lista → cantidad, unidad, medidas y palabras clave. */
export function leerLinea(original: string): LineaLeida {
  const texto = sinAcentos(original).replace(/[“”«»]/g, '"').trim();
  const { cantidad, resto } = leerCantidad(texto);

  // La unidad: la primera palabra que sea una unidad de venta ("sacos", "galón", "gl").
  let unidad: LineaLeida["unidad"] = null;
  let sinUnidad = resto;
  for (const palabra of resto.split(/[^a-z0-9]+/)) {
    const encontrada = UNIDAD_DE.get(raiz(palabra));
    if (!encontrada) continue;
    unidad = encontrada.nombre;
    if (!encontrada.producto) sinUnidad = resto.replace(new RegExp(`(^|[^a-z0-9])${escapar(palabra)}(?=$|[^a-z0-9])`), "$1 ");
    break;
  }

  const claves = palabrasClave(aplicarSinonimosLista(sinUnidad.replace(/\s+/g, " ").trim()));
  return {
    original,
    cantidad: Math.min(cantidad, 9999),
    unidad,
    medidas: claves.filter(esMedida),
    palabras: claves.filter((p) => !esMedida(p)),
  };
}

// ── 3. Buscar en el catálogo ───────────────────────────────────────────────────────────────────────────────────

export type EstadoLinea = "encontrado" | "dudoso" | "ninguno";

export type ResultadoLinea = LineaLeida & {
  estado: EstadoLinea;
  /** Los mejores, de más a menos parecido (hasta 5): el primero es el elegido si está "encontrado". */
  opciones: Producto[];
};

/** Desde este puntaje (0 a 1), "Encontrado"; desde DUDOSO, se muestran 3 para elegir; menos, "No lo encontramos". */
export const PUNTAJE_ENCONTRADO = 0.72;
export const PUNTAJE_DUDOSO = 0.5;

const PESOS = { tipo: 2, nombre: 1, marca: 0.8, descripcion: 0.7, categoria: 0.4 };

/** Unidades que son solo envase o medida de venta (no el nombre del producto): saco, galón, kilo… */
const ENVASES = UNIDADES.filter((u) => !u.producto);

/**
 * Puntaje de un producto para una línea (0 a 1):
 * - cobertura (50 %): cuántas palabras clave tiene el producto; una que solo se parece por un error de tipeo
 *   ("canilla" por "cabilla") vale la mitad;
 * - unidad (20 %): el producto dice la misma unidad ("sacos" → "saco 42.5kg"); si dice OTRA ("por kilo"), cero; si no
 *   dice ninguna, la mitad;
 * - medida (15 %): todas las medidas escritas están en el producto (sin medidas escritas, 0,6);
 * - tipo (10 %): el tipo del producto (su primera palabra clave) es una de las palabras;
 * - foto (5 %): desempate.
 */
function puntaje(linea: LineaLeida, indice: IndiceBusqueda, r: SearchResult): number {
  const p = indice.porId.get(String(r.id));
  if (!p) return 0;
  const parecidas = new Set(r.queryTerms);
  const tiene = linea.palabras.reduce((suma, w) => suma + (p.todas.has(w) ? 1 : parecidas.has(w) ? 0.5 : 0), 0);
  const cobertura = linea.palabras.length ? tiene / linea.palabras.length : 0;
  const tipo = linea.palabras.includes(p.tipo) ? 1 : 0;
  const medida = linea.medidas.length ? (linea.medidas.every((m) => p.medidas.includes(m)) ? 1 : 0) : 0.6;
  let unidad = 0.6;
  if (linea.unidad) {
    const dice = (u: (typeof UNIDADES)[number]) => u.alias.some((a) => p.todas.has(raiz(a)));
    const misma = UNIDADES.find((u) => u.nombre === linea.unidad);
    unidad = misma && dice(misma) ? 1 : ENVASES.some((u) => u !== misma && dice(u)) ? 0 : 0.5;
  }
  const foto = p.producto.imagen ? 1 : 0;
  return cobertura * 0.5 + unidad * 0.2 + medida * 0.15 + tipo * 0.1 + foto * 0.05;
}

/** Busca una línea en el catálogo y dice si se encontró, si hay que elegir o si no está. */
export function buscarLinea(indice: IndiceBusqueda, linea: LineaLeida): ResultadoLinea {
  const consulta = [...linea.palabras, ...linea.medidas];
  if (linea.palabras.length === 0) return { ...linea, estado: "ninguno", opciones: [] };

  const resultados = indice.motor.search(consulta.join(" "), {
    combineWith: "OR",
    boost: PESOS,
    fuzzy: (t) => (esMedida(t) || t.length < 4 ? false : 0.2),
    prefix: (t) => !esMedida(t) && t.length >= 4,
  });
  const ordenados = resultados
    .slice(0, 60)
    .map((r) => ({ r, puntos: puntaje(linea, indice, r) }))
    .sort((a, b) => b.puntos - a.puntos || b.r.score - a.r.score);

  const mejor = ordenados[0]?.puntos ?? 0;
  const estado: EstadoLinea = mejor >= PUNTAJE_ENCONTRADO ? "encontrado" : mejor >= PUNTAJE_DUDOSO ? "dudoso" : "ninguno";
  const opciones = estado === "ninguno" ? [] : ordenados.slice(0, 5).map((x) => indice.porId.get(String(x.r.id))!.producto);
  return { ...linea, estado, opciones };
}

/** Toda la lista: separar, leer y buscar cada línea. */
export function armarLista(indice: IndiceBusqueda, texto: string): ResultadoLinea[] {
  return separarLista(texto).map((l) => buscarLinea(indice, leerLinea(l)));
}

// ── 4. Compartir (sin base de datos: todo va en la dirección) ──────────────────────────────────────────────────

export type ItemCompartido = { id: string; cantidad: number };

/** [{ id: "CEM01", cantidad: 10 }] → "CEM01~10,CAB12~3" (para /lista?p=). */
export function codificarPresupuesto(items: ItemCompartido[]): string {
  return items
    .filter((i) => /^[\w.-]{1,40}$/.test(i.id) && i.cantidad > 0)
    .slice(0, MAXIMO_LINEAS)
    .map((i) => `${i.id}~${Math.min(Math.round(i.cantidad), 9999)}`)
    .join(",");
}

/** Lo contrario de codificarPresupuesto: ignora lo que no tenga la forma correcta. */
export function leerPresupuesto(p: unknown): ItemCompartido[] {
  if (typeof p !== "string") return [];
  return p
    .split(",")
    .slice(0, MAXIMO_LINEAS)
    .flatMap((parte) => {
      const m = parte.match(/^([\w.-]{1,40})~(\d{1,4})$/);
      return m && Number(m[2]) > 0 ? [{ id: m[1], cantidad: Number(m[2]) }] : [];
    });
}

/** Líneas sin producto ("pregúntale a la tienda") para la dirección: texto corto separado por "|". */
export function leerExtras(t: unknown): string[] {
  if (typeof t !== "string") return [];
  return t
    .split("|")
    .map((l) => l.replace(/\s+/g, " ").trim().slice(0, LARGO_LINEA))
    .filter(Boolean)
    .slice(0, MAXIMO_LINEAS);
}
