import "server-only";

import destacadosJson from "@/datos/destacados.json";
import type {
  Categoria,
  CompradoJunto,
  OpcionesCategoria,
  Producto,
  ResultadoCategoria,
} from "@/types/catalogo";
import { categorias } from "@/lib/categorias";
import { diaDeHoy, elegirDestacados } from "@/lib/destacados";
import { type CategoriaSaint, esCategoriaSaint, getCategoriaSaint, getTodosSaint, normalizar } from "@/lib/saint";
import { esIdGrupo, type Grupo } from "@/lib/agrupaciones";
import { codigoPorNombre, navegacion } from "@/lib/arbolSaint";
import { calcularFacetas, enRango } from "@/lib/filtrosCategoria";

// ÚNICA puerta de entrada a los datos de productos (ver docs/datos.md).
// TODAS las categorías traen sus productos REALES de Saint (lib/saint.ts; mapa en lib/categoriasSaint.ts). Ya no hay
// productos de ejemplo. Si Saint no responde, se lanza el error y la página muestra "No pudimos cargar los productos";
// NUNCA se muestran productos inventados en su lugar.

const POR_PAGINA_DEFECTO = 24;

export class ErrorCatalogo extends Error {
  constructor(mensaje: string, public readonly estado?: number) {
    super(mensaje);
    this.name = "ErrorCatalogo";
  }
}

/** Las categorías de la tienda, en el orden del menú (lib/categorias.ts). */
export async function getCategorias(): Promise<Categoria[]> {
  return categorias;
}

/** Códigos elegidos a mano para cada sección del inicio (datos/destacados.json, editable sin programar). */
const DESTACADOS = destacadosJson as unknown as Record<string, unknown>;
function codigosDe(seccion: string): string[] {
  const lista = DESTACADOS[seccion];
  return Array.isArray(lista) ? lista.filter((c): c is string => typeof c === "string" && c.trim() !== "") : [];
}

/**
 * Productos destacados de una sección del inicio ("recomendados", "te-puede-interesar" o el slug de una categoría):
 * los códigos de datos/destacados.json y, si faltan, la mezcla automática del día (lib/destacados.ts). Mientras no haya
 * "Más vendidos" de Saint, esto reemplaza a los productos de ejemplo de antes.
 */
export async function getProductosDestacados(seccion: string, limite = 10): Promise<Producto[]> {
  const { productos } = await getIndiceConEstado();
  return elegirDestacados(productos, {
    codigos: codigosDe(seccion),
    categoria: esCategoriaSaint(seccion) ? seccion : undefined,
    limite,
    dia: diaDeHoy(),
    semilla: seccion,
  });
}

const ordenAlfabetico = new Intl.Collator("es", { sensitivity: "base", numeric: true });

/**
 * Filtra (subcategoría, marca, búsqueda), ordena y corta la página. Al navegador solo llega la página pedida.
 * `claves`: texto normalizado de cada producto para la búsqueda (mismo orden que `productos`).
 */
/** Las cuatro pruebas de un producto (por posición): nivel, marca, precio y búsqueda. Las usan la grilla y el panel. */
function pruebasDe(productos: Producto[], claves: string[], opciones: OpcionesCategoria, enNivel?: (i: number) => boolean) {
  const { marca, marcas, subcategoria, q, precioMin, precioMax } = opciones;
  const elegidas = new Set([...(marcas ?? []), ...(marca ? [marca] : [])]);
  // Cada palabra buscada tiene que aparecer (en el nombre, el código o la marca), en cualquier orden.
  const palabras = q ? normalizar(q).split(/\s+/).filter(Boolean) : [];
  const rango = { min: precioMin, max: precioMax };
  return {
    enNivel: (i: number) => (enNivel ? enNivel(i) : !subcategoria || productos[i].subcategoria === subcategoria),
    conMarca: (i: number) => elegidas.size === 0 || elegidas.has(productos[i].marca ?? ""),
    conPrecio: (i: number) => enRango(productos[i].precio, rango),
    conTexto: (i: number) => palabras.every((palabra) => claves[i].includes(palabra)),
  };
}

function filtrarYPaginar(
  productos: Producto[],
  claves: string[],
  opciones: OpcionesCategoria,
  /** Si viene: solo los productos (por posición) que están en el nivel elegido del árbol o debajo. */
  enNivel?: (i: number) => boolean,
): Pick<ResultadoCategoria, "productos" | "total" | "pagina" | "porPagina"> {
  const { pagina = 1, porPagina = POR_PAGINA_DEFECTO, orden = "relevancia" } = opciones;
  const prueba = pruebasDe(productos, claves, opciones, enNivel);

  const filtrados = productos.filter(
    (_, i) => prueba.enNivel(i) && prueba.conMarca(i) && prueba.conPrecio(i) && prueba.conTexto(i),
  );

  if (orden === "precio-asc") filtrados.sort((a, b) => a.precio - b.precio);
  if (orden === "precio-desc") filtrados.sort((a, b) => b.precio - a.precio);
  if (orden === "nombre") filtrados.sort((a, b) => ordenAlfabetico.compare(a.titulo ?? a.nombre, b.titulo ?? b.nombre));

  const inicio = (pagina - 1) * porPagina;
  return { productos: filtrados.slice(inicio, inicio + porPagina), total: filtrados.length, pagina, porPagina };
}

/**
 * Una página de productos de la categoría. Pide a Saint SOLO esa categoría (lib/saint.ts): cada página carga lo suyo y
 * si una categoría falla, las demás siguen. Si Saint no responde y no hay lista guardada, lanza el error.
 */
export async function getProductosPorCategoria(
  slug: string,
  opciones: OpcionesCategoria = {},
): Promise<ResultadoCategoria> {
  if (!esCategoriaSaint(slug)) {
    return { productos: [], total: 0, pagina: 1, porPagina: opciones.porPagina ?? POR_PAGINA_DEFECTO, marcas: [], subcategorias: [] };
  }
  const saint = await getCategoriaSaint(slug);
  // Nivel del árbol de Saint (?sub=1503). Los enlaces viejos (?subcategoria=Nombre) se traducen a su primer nivel. Un
  // código que no está en esta categoría (o que quedó sin productos) es "Todas".
  const pedido = opciones.sub ?? (opciones.subcategoria ? codigoPorNombre(saint.arbol, opciones.subcategoria) : undefined);
  const sub = pedido !== undefined && saint.arbol.nodos.has(pedido) ? pedido : undefined;
  const enNivel = (i: number) => sub === undefined || saint.ancestrosListado[i].has(sub);
  return {
    // La lista agrupada: cada grupo de medidas (lib/agrupaciones.ts) es una sola tarjeta. En un nivel, lo de esa
    // instancia y lo de todas las de abajo.
    ...filtrarYPaginar(saint.listado, saint.clavesListado, opciones, enNivel),
    marcas: [], // la lista con cantidades va en facetas.marcas (panel "Filtros")
    subcategorias: saint.subcategorias.map((s) => s.nombre),
    navegacion: navegacion(saint.arbol, sub),
    facetas: calcularFacetas({
      productos: saint.listado,
      ancestros: saint.ancestrosListado,
      ...pruebasDe(saint.listado, saint.clavesListado, opciones, enNivel),
    }),
  };
}

export type ResumenCategoria = {
  /** Tarjetas de la categoría completa (sin filtros): el mismo total de la grilla en "Todas". */
  total: number;
  /** Primer nivel del árbol de Saint, en su orden, con cuántas tarjetas tiene cada uno (con lo de abajo). */
  subcategorias: { codigo: number; nombre: string; cantidad: number }[];
};

const resumenes = new WeakMap<CategoriaSaint, ResumenCategoria>();

/** Total y subcategorías de primer nivel con su cantidad (pastillas del afiche de la categoría). Una vez por lista. */
export async function getResumenCategoria(slug: string): Promise<ResumenCategoria> {
  if (!esCategoriaSaint(slug)) return { total: 0, subcategorias: [] };
  const saint = await getCategoriaSaint(slug);
  let resumen = resumenes.get(saint);
  if (!resumen) {
    const cantidades = new Map<number, number>();
    for (const enLaRuta of saint.ancestrosListado) {
      for (const codigo of enLaRuta) cantidades.set(codigo, (cantidades.get(codigo) ?? 0) + 1);
    }
    resumen = {
      total: saint.listado.length,
      subcategorias: saint.arbol.raices
        .map((codigo) => ({ codigo, nombre: saint.arbol.nodos.get(codigo)!.nombre, cantidad: cantidades.get(codigo) ?? 0 }))
        .filter((s) => s.cantidad > 0),
    };
    resumenes.set(saint, resumen);
  }
  return resumen;
}

/**
 * La lista completa de la categoría (todas sus subcategorías), la MISMA de la grilla en "Todas": cada grupo de medidas
 * es una tarjeta. Solo carga esa categoría. No la mandes entera al navegador: elige antes lo que se va a mostrar.
 */
export async function getListadoCategoria(slug: string): Promise<Producto[]> {
  if (!esCategoriaSaint(slug)) return [];
  return (await getCategoriaSaint(slug)).listado;
}

/** Por código, para encontrar un producto de Saint sin recorrer la lista (una vez por lista). */
const porCodigo = new WeakMap<CategoriaSaint, Map<string, Producto>>();
function buscarEnSaint(lista: CategoriaSaint, id: string): Producto | undefined {
  let mapa = porCodigo.get(lista);
  if (!mapa) {
    mapa = new Map(lista.productos.map((p) => [p.id, p]));
    porCodigo.set(lista, mapa);
  }
  return mapa.get(id);
}

/**
 * Grupo de medidas de un producto (lib/agrupaciones.ts), por el id del grupo o por el código de cualquiera de sus
 * medidas. `seleccion`: el código de la medida que se abre marcada (la pedida, o la primera). null: no es de un grupo.
 */
export async function getGrupo(id: string): Promise<{ grupo: Grupo; seleccion: string } | null> {
  const { listas } = await getTodosSaint();
  for (const lista of listas) {
    const grupo = lista.grupos.get(esIdGrupo(id) ? id : (lista.grupoDe.get(id) ?? ""));
    if (grupo) return { grupo, seleccion: esIdGrupo(id) ? grupo.variantes[0].id : id };
  }
  return null;
}

/**
 * Un producto por su código (o la tarjeta de un grupo de medidas). El código no dice de qué categoría es, así que se
 * busca en la lista con TODAS (la del índice, en memoria). null: no existe.
 */
export async function getProducto(id: string): Promise<Producto | null> {
  const { listas, completo } = await getTodosSaint();
  for (const lista of listas) {
    // La tarjeta de un grupo de medidas (su página elige la medida).
    const grupo = esIdGrupo(id) ? lista.grupos.get(id) : undefined;
    if (grupo) return grupo.tarjeta;
    const producto = buscarEnSaint(lista, id);
    if (producto) return producto;
  }
  // No está, pero alguna categoría de Saint no cargó: podría estar ahí. Mejor "intenta en unos minutos" que "no existe".
  if (!completo) throw new ErrorCatalogo(`No se pudo cargar el catálogo de Saint para buscar ${id}`);
  return null;
}

// --- Búsqueda y recomendaciones (lib/recomendaciones/, con el índice de lib/indiceServidor.ts) ---
// Los algoritmos reciben los productos de estas funciones: al conectar el SQL solo cambia este archivo.

/** La última lista unida: se devuelve la MISMA mientras ninguna categoría cambie (así el índice no se rehace). */
let indiceUnido: { partes: Producto[][]; productos: Producto[] } | null = null;

/**
 * Todos los productos de la tienda (las 10 categorías de Saint), para buscar, recomendar, y armar el carrito y los
 * favoritos de la cuenta. `completo: false` si alguna categoría no cargó: sus productos faltan (no es que no existan).
 */
export async function getIndiceConEstado(): Promise<{ productos: Producto[]; completo: boolean }> {
  const { listas, completo } = await getTodosSaint();
  const partes = listas.map((l) => l.productos);
  const iguales =
    indiceUnido && indiceUnido.partes.length === partes.length && indiceUnido.partes.every((p, i) => p === partes[i]);
  if (!iguales) indiceUnido = { partes, productos: partes.flat() };
  return { productos: indiceUnido!.productos, completo };
}

/** Todos los productos del catálogo, para buscar y recomendar. */
export async function getIndiceProductos(): Promise<Producto[]> {
  return (await getIndiceConEstado()).productos;
}

/**
 * Productos que suelen pedirse junto con este. Todavía no hay fuente: devuelve [] (los relacionados salen igual de
 * lib/recomendaciones/). PENDIENTE: alimentarlo con los eventos "pedido_enviado" (mismo `pedido_codigo`; consulta
 * "¿Qué productos se piden juntos?" en docs/eventos.md), sin hacer esperar a la página de producto.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getCompradosJuntos(id: string, limite = 8): Promise<CompradoJunto[]> {
  return [];
}
