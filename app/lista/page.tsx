import type { Metadata } from "next";
import Contenedor from "@/components/ui/Contenedor";
import ListaMateriales from "@/components/lista/ListaMateriales";
import type { LineaLista } from "@/components/lista/tipos";
import { paraTarjeta } from "@/lib/busquedaServidor";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";
import { formatearPrecio } from "@/lib/formato";
import { indice } from "@/lib/indiceServidor";
import { leerExtras, leerPresupuesto } from "@/lib/lista";
import { lecturaDisponible } from "@/lib/listaArchivo/leerConClaude";

// "Pega tu lista" (/lista). Con ?p=CODIGO~CANT,… (y ?t=linea|linea) es un presupuesto compartido: se arma en el
// servidor con los precios de HOY (sin base de datos: todo viaja en la dirección).

async function presupuesto(p: unknown, t: unknown): Promise<LineaLista[]> {
  const items = leerPresupuesto(p);
  const extras = leerExtras(t);
  if (items.length === 0 && extras.length === 0) return [];
  let porId: Map<string, import("@/types/catalogo").Producto> = new Map();
  try {
    porId = new Map((await indice()).indice.productos.map((x) => [x.id, x]));
  } catch {
    // Sin catálogo: solo las líneas de texto.
  }
  const lineas: LineaLista[] = items.flatMap((i, n) => {
    const producto = porId.get(i.id);
    return producto
      ? [{ clave: `p${n}`, original: producto.titulo ?? producto.nombre, cantidad: i.cantidad, estado: "encontrado" as const, opciones: [paraTarjeta(producto)], elegido: 0 }]
      : [];
  });
  return [
    ...lineas,
    ...extras.map((original, n) => ({ clave: `t${n}`, original, cantidad: 1, estado: "pregunta" as const, opciones: [], elegido: null })),
  ];
}

export async function generateMetadata({ searchParams }: PageProps<"/lista">): Promise<Metadata> {
  const { p, t } = await searchParams;
  const lineas = await presupuesto(p, t);
  const conProducto = lineas.filter((l) => l.elegido !== null);
  if (conProducto.length === 0) {
    return {
      title: "Pega tu lista de materiales",
      description: "Pega, escribe o súbele una foto a la lista que te pasó el maestro de obra y te la armamos con precios en $ y Bs.",
      openGraph: { images: [IMAGEN_COMPARTIR] },
    };
  }
  const total = conProducto.reduce((s, l) => s + l.opciones[0].precio * l.cantidad, 0);
  const titulo = `Presupuesto El Pico · ${conProducto.length} ${conProducto.length === 1 ? "producto" : "productos"} · ${formatearPrecio(total)}`;
  return {
    title: { absolute: titulo },
    description: "Mi lista de materiales en Centro Ferretero El Pico, con los precios de hoy.",
    openGraph: { title: titulo, images: [IMAGEN_COMPARTIR] },
  };
}

export default async function PaginaLista({ searchParams }: PageProps<"/lista">) {
  const { p, t } = await searchParams;
  const inicial = await presupuesto(p, t);
  return (
    <Contenedor className="py-6 md:py-10">
      <ListaMateriales inicial={inicial} leeFotos={lecturaDisponible()} />
    </Contenedor>
  );
}
