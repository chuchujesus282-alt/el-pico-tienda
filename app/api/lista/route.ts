import { paraTarjeta } from "@/lib/busquedaServidor";
import { indice } from "@/lib/indiceServidor";
import { armarLista, MAXIMO_LINEAS } from "@/lib/lista";

// "Pega tu lista" (/lista): POST /api/lista con { texto } (la lista tal como la pegó el cliente) → { lineas }.
// Cada línea: lo que escribió, cantidad, unidad, estado ("encontrado" | "dudoso" | "ninguno") y hasta 5 opciones del
// catálogo (solo los campos de la tarjeta). Usa el índice de búsqueda del servidor (lib/indiceServidor.ts): el navegador
// nunca descarga el catálogo. No registra eventos (las líneas no encontradas las anota el navegador).

/** 50 líneas de 120 caracteres, con margen. */
const TAMANO_MAXIMO = 12 * 1024;

export async function POST(request: Request) {
  const cuerpo = await request.text();
  if (cuerpo.length > TAMANO_MAXIMO) return Response.json({ error: "Lista demasiado larga" }, { status: 413 });
  let texto: unknown;
  try {
    texto = (JSON.parse(cuerpo) as { texto?: unknown })?.texto;
  } catch {
    return Response.json({ error: "Pedido inválido" }, { status: 400 });
  }
  if (typeof texto !== "string" || !texto.trim()) return Response.json({ lineas: [] });

  try {
    const { indice: listo, completo } = await indice();
    const lineas = armarLista(listo, texto)
      .slice(0, MAXIMO_LINEAS)
      .map(({ original, cantidad, unidad, estado, opciones }) => ({
        original,
        cantidad,
        unidad,
        estado,
        opciones: opciones.map(paraTarjeta),
      }));
    return Response.json({ lineas, completo }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "El catálogo no responde" }, { status: 503 });
  }
}
