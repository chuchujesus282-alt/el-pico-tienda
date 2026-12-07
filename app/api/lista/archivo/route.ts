import { ipDe } from "@/lib/eventos/servidor";
import { mensajeLimite } from "@/lib/limiteIntentos";
import { contarIntento } from "@/lib/limiteIntentosDb";
import { textoDeDocx, textoDeXlsx, textoPlano } from "@/lib/listaArchivo/extraer";
import { ErrorLectura, lecturaDisponible, leerConClaude, type Entrada } from "@/lib/listaArchivo/leerConClaude";
import { lineasATexto, MAXIMO_BYTES, mensajeNoAceptado, tipoDeArchivo, type TipoImagen } from "@/lib/listaArchivo/reglas";

// "Sube tu lista" (/lista): POST multipart con `archivo` (foto, PDF, Excel .xlsx, Word .docx, .csv o .txt) →
// { texto, ilegibles }. `texto` es la lista en limpio, una línea por material ("10 saco cemento gris"); el navegador
// la pone en la hoja y la busca con /api/lista, como si el cliente la hubiera pegado. Fotos y PDF los lee Claude
// (ANTHROPIC_API_KEY); Excel, Word y texto se abren aquí y, si hay clave, Claude los pasa en limpio igual (corrige la
// ortografía y entiende las columnas). El archivo no se guarda en ningún lado.

export const maxDuration = 60;

const json = (datos: unknown, status = 200) => Response.json(datos, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAXIMO_BYTES + 64 * 1024) {
    return json({ error: "El archivo pesa demasiado (máximo 8 MB)." }, 413);
  }
  let archivo: File | null = null;
  try {
    const valor = (await request.formData()).get("archivo");
    archivo = valor instanceof File ? valor : null;
  } catch {
    archivo = null;
  }
  if (!archivo || archivo.size === 0) return json({ error: "No llegó ningún archivo." }, 400);
  if (archivo.size > MAXIMO_BYTES) return json({ error: "El archivo pesa demasiado (máximo 8 MB)." }, 413);

  const tipo = tipoDeArchivo(archivo.name, archivo.type);
  if (!tipo) return json({ error: mensajeNoAceptado(archivo.name) }, 415);
  const conClaude = lecturaDisponible();
  if ((tipo === "imagen" || tipo === "pdf") && !conClaude) {
    return json({ error: "Por ahora no podemos leer fotos ni PDF. Escribe la lista o pégala desde WhatsApp." }, 503);
  }

  const datos = Buffer.from(await archivo.arrayBuffer());

  // Excel, Word y texto: se abren aquí.
  let texto = "";
  if (tipo === "xlsx" || tipo === "docx" || tipo === "texto") {
    try {
      texto = tipo === "xlsx" ? textoDeXlsx(datos) : tipo === "docx" ? textoDeDocx(datos) : textoPlano(datos);
    } catch {
      return json({ error: "No pudimos abrir ese archivo. ¿Está dañado o tiene clave? Prueba con una foto." }, 422);
    }
    if (!texto.trim()) return json({ error: "Ese archivo está vacío." }, 422);
    // Sin clave: el texto tal cual (las columnas, separadas por espacios). La búsqueda de la lista hace el resto.
    if (!conClaude) return json({ texto: texto.replace(/\t+/g, " "), ilegibles: [] });
  }

  // Tope por IP: cada lectura con Claude cuesta. Si la base no responde, se deja pasar.
  try {
    const limite = await contarIntento("lista-archivo", null, ipDe(request.headers));
    if (limite.bloqueado) return json({ error: mensajeLimite(limite.minutos) }, 429);
  } catch {}

  const entrada: Entrada =
    tipo === "imagen"
      ? { tipo: "imagen", mime: archivo.type as TipoImagen, base64: datos.toString("base64") }
      : tipo === "pdf"
        ? { tipo: "pdf", base64: datos.toString("base64") }
        : { tipo: "texto", texto };

  try {
    const lectura = await leerConClaude(entrada);
    if (!lectura.esLista || (lectura.lineas.length === 0 && lectura.ilegibles.length === 0)) {
      return json({ error: "No encontramos una lista de materiales en ese archivo. Prueba con una foto más cerca y con buena luz." }, 422);
    }
    return json({ texto: lineasATexto(lectura.lineas), ilegibles: lectura.ilegibles });
  } catch (e) {
    // Excel o Word: si Claude falla, igual sirve el texto tal cual.
    if (texto) return json({ texto: texto.replace(/\t+/g, " "), ilegibles: [] });
    console.error("[lista/archivo]", e instanceof ErrorLectura ? e.message : e);
    return json({ error: "No pudimos leer tu lista ahora. Intenta de nuevo en unos segundos o escríbela." }, 502);
  }
}
