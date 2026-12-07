import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { UNIDADES_LISTA, type LineaLeidaIA, type TipoImagen } from "./reglas";

// "Sube tu lista" (/lista): Claude (API de Anthropic, clave ANTHROPIC_API_KEY, solo en el servidor) lee la foto, el PDF
// o el texto de un Excel/Word con una lista de materiales y devuelve cada línea con su cantidad, su unidad y el
// producto con la ortografía corregida. La búsqueda en el catálogo NO la hace Claude: la hace /api/lista como siempre.

const MODELO = "claude-opus-5-5";

export type Entrada =
  | { tipo: "imagen"; mime: TipoImagen; base64: string }
  | { tipo: "pdf"; base64: string }
  | { tipo: "texto"; texto: string };

export type Lectura = {
  /** false: el archivo no parece una lista de materiales (una selfie, una factura de luz…). */
  esLista: boolean;
  lineas: LineaLeidaIA[];
  /** Lo que se ve escrito pero no se pudo leer con seguridad, tal como se ve ("2 ??? de 3/4"). */
  ilegibles: string[];
};

export class ErrorLectura extends Error {}

/** ¿Hay clave para leer fotos? Sin ella, la página no muestra el botón de fotos y PDF. */
export const lecturaDisponible = () => Boolean(process.env.ANTHROPIC_API_KEY);

const INSTRUCCIONES = `Eres el asistente de Centro Ferretero El Pico, una ferretería de Caracas, Venezuela. Un cliente te pasa una lista de materiales que le dio su maestro de obra, albañil, electricista, plomero o arquitecto. Puede ser una foto de una hoja escrita a mano, una captura de WhatsApp, un PDF o el texto de un Excel o un Word.

Tu trabajo es SOLO leer la lista y pasarla en limpio, una línea por material:
- cantidad: número entero (si dice "media docena" es 6, "un par" 2; si no dice cantidad, 1; si es decimal, redondea hacia arriba).
- unidad: la presentación en que se compra, solo si la lista la dice y es una de estas: ${UNIDADES_LISTA.join(", ")}. Si no dice ninguna o es otra, deja "". La unidad NO es el producto: en "3 cabillas de 1/2" la unidad es "" y el producto "cabilla 1/2".
- producto: el material con la ortografía corregida y las abreviaturas escritas completas, con las palabras que usa un ferretero venezolano ("semento" → "cemento", "cabiya" → "cabilla", "tubo pvc 1/2 agua fria", "pintura caucho blanca", "pega de ceramica"). Conserva EXACTAS las medidas, calibres, colores, marcas y referencias ("1/2", "3/4\\"", "12 mm", "42,5 kg", "#12", "blanco hueso"). No agregues marcas ni detalles que no estén escritos. No inventes materiales.

Reglas:
- Si una fila de una tabla tiene columnas (cantidad, unidad, descripción, precio…), usa la cantidad y la descripción; ignora precios, totales, subtotales, fechas, nombres, teléfonos, firmas y encabezados.
- Si algo está tachado, no lo incluyas.
- Si una línea no se puede leer con seguridad, no adivines: ponla en "ilegibles" tal como se ve (con ??? donde no se entiende).
- Si el archivo no es una lista de materiales de construcción, ferretería o mantenimiento, responde es_lista: false y listas vacías.
- Máximo 50 líneas, en el mismo orden de la lista.`;

const ESQUEMA = {
  type: "object",
  properties: {
    es_lista: { type: "boolean" },
    lineas: {
      type: "array",
      items: {
        type: "object",
        properties: {
          cantidad: { type: "integer" },
          unidad: { type: "string" },
          producto: { type: "string" },
        },
        required: ["cantidad", "unidad", "producto"],
        additionalProperties: false,
      },
    },
    ilegibles: { type: "array", items: { type: "string" } },
  },
  required: ["es_lista", "lineas", "ilegibles"],
  additionalProperties: false,
};

let cliente: Anthropic | null = null;

/** Lee la lista con Claude. Lanza ErrorLectura si no hay clave, si se niega o si la respuesta no se entiende. */
export async function leerConClaude(entrada: Entrada): Promise<Lectura> {
  if (!lecturaDisponible()) throw new ErrorLectura("Sin ANTHROPIC_API_KEY");
  cliente ??= new Anthropic({ timeout: 90_000, maxRetries: 1 });

  const contenido: Anthropic.Beta.BetaContentBlockParam[] =
    entrada.tipo === "imagen"
      ? [{ type: "image", source: { type: "base64", media_type: entrada.mime, data: entrada.base64 } }]
      : entrada.tipo === "pdf"
        ? [{ type: "document", source: { type: "base64", media_type: "application/pdf", data: entrada.base64 } }]
        : [{ type: "text", text: `<lista>\n${entrada.texto}\n</lista>` }];
  contenido.push({ type: "text", text: "Pasa en limpio esta lista de materiales." });

  const respuesta = await cliente.beta.messages.create({
    model: MODELO,
    max_tokens: 16000,
    // Si el clasificador de seguridad declina (falso positivo), la API reintenta sola con otro modelo.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: ESQUEMA } },
    system: INSTRUCCIONES,
    messages: [{ role: "user", content: contenido }],
  });

  if (respuesta.stop_reason === "refusal") throw new ErrorLectura("La lectura fue rechazada");
  const texto = respuesta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  try {
    const datos = JSON.parse(texto) as { es_lista: boolean; lineas: LineaLeidaIA[]; ilegibles: string[] };
    return {
      esLista: Boolean(datos.es_lista),
      lineas: Array.isArray(datos.lineas) ? datos.lineas.slice(0, 50) : [],
      ilegibles: Array.isArray(datos.ilegibles) ? datos.ilegibles.slice(0, 20).map((l) => String(l).slice(0, 120)) : [],
    };
  } catch {
    throw new ErrorLectura("Respuesta inválida");
  }
}
