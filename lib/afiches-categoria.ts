// Afiche de cada categoría (el encabezado de /categoria/[slug]: components/categoria/afiche/). Responsable: persona B.
// EDITABLE: número, colores, descripción, ilustración, botón secundario y productos fijos/excluidos del carrusel.
//
// Colores: SIEMPRE un token de app/globals.css, escrito como `var(--color-…)` (nunca un hex suelto). `oscuro` dice si el
// fondo es oscuro: el segundo botón va blanco translúcido al 14 % (oscuro) o al 85 % (claro).
// Carrusel del círculo: sale SOLO de los productos de la propia categoría (todas sus subcategorías, la misma lista de la
// grilla) que tienen foto real (sin foto = el ícono de reemplazo: no entra). En cada visita: primero los `fijos` y luego
// otros al azar, hasta 20 (elegirParaCarrusel). Con menos de 2, el círculo muestra la ilustración.
//   fijos: códigos de Saint (o "grupo-…" de un grupo de medidas) que salen siempre primero, en ese orden.
//   excluir: lo que nunca sale aunque tenga foto: un código, una MARCA o el COMIENZO del nombre de Saint (mayúsculas
//            o minúsculas da igual).

import type { Producto } from "@/types/catalogo";

export type IlustracionAfiche =
  | "herramientas"
  | "construccion"
  | "tornilleria"
  | "cerrajeria"
  | "electricidad"
  | "griferia"
  | "pinturas"
  | "hogar-y-jardin"
  | "seguridad-industrial"
  | "vehiculos";

export type BotonSecundario =
  | { tipo: "whatsapp" }
  | { tipo: "calculadora"; texto: string; href: string };

export type AficheCategoria = {
  numero: string;
  fondo: string;
  texto: string;
  acento: string;
  oscuro: boolean;
  descripcion: string;
  ilustracion: IlustracionAfiche | null;
  /** Franja de abajo: "obra" (rayas de precaución) o "linea" (una línea del color de acento). */
  franja: "obra" | "linea";
  boton: BotonSecundario;
  /** Salen siempre primero en el carrusel (si existen y tienen foto). Puede ir vacía. */
  fijos: string[];
  /** Nunca salen en el carrusel: código, marca o comienzo del nombre de Saint. */
  excluir: string[];
};

const WHATSAPP: BotonSecundario = { tipo: "whatsapp" };

export const AFICHES: Record<string, AficheCategoria> = {
  herramientas: {
    numero: "01",
    fondo: "var(--color-pico-rojo)",
    texto: "var(--color-pico-blanco)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Manuales, eléctricas y neumáticas para el taller y la obra.",
    ilustracion: "herramientas",
    franja: "linea",
    boton: WHATSAPP,
    // Dado Acesa y llave combinada Acesa (grupos de medidas, con foto).
    fijos: ["grupo-dado-acesa", "grupo-llave-combinada-acesa"],
    excluir: [],
  },
  construccion: {
    numero: "02",
    fondo: "var(--color-amarillo-obra)",
    texto: "var(--color-pico-azul-oscuro)",
    acento: "var(--color-pico-rojo)",
    oscuro: false,
    descripcion: "Cemento, bloques, cabillas y químicos para levantar tu obra.",
    ilustracion: "construccion",
    franja: "obra",
    boton: { tipo: "calculadora", texto: "Calcular bloques", href: "/calculadoras" },
    fijos: [],
    excluir: [],
  },
  tornilleria: {
    numero: "03",
    fondo: "var(--color-afiche-tornilleria)",
    texto: "var(--color-pico-azul)",
    acento: "var(--color-pico-rojo)",
    oscuro: false,
    descripcion: "Tornillos, anclajes y varillas, también por unidad.",
    ilustracion: "tornilleria",
    franja: "linea",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
  cerrajeria: {
    numero: "04",
    fondo: "var(--color-pico-azul)",
    texto: "var(--color-pico-blanco)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Candados, cerraduras y herrajes para proteger tu casa.",
    ilustracion: "cerrajeria",
    franja: "linea",
    boton: WHATSAPP,
    // Candado de latón 40 mm, Visalock acero laminado 50 mm, Cisa anticizalla 70 mm y aldaba 2" p/candado.
    fijos: ["GN01810", "VISL0059", "CIS0059", "GN13610"],
    // La línea Aerocloset (soportes) lleva el logo de la marca, no una foto del producto (lib/fotosCerrajeria.ts).
    excluir: ["AEROCLOSET", "AEROSOPORTE"],
  },
  electricidad: {
    numero: "05",
    fondo: "var(--color-pico-azul-oscuro)",
    texto: "var(--color-amarillo-obra)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Cables, breakers, tomas e iluminación para tu instalación.",
    ilustracion: "electricidad",
    franja: "linea",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
  griferia: {
    numero: "06",
    fondo: "var(--color-tinte-pinturas)",
    texto: "var(--color-pico-azul)",
    acento: "var(--color-tinte-pinturas-texto)",
    oscuro: false,
    descripcion: "Grifos, llaves y repuestos para el baño y la cocina.",
    ilustracion: "griferia",
    franja: "linea",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
  pinturas: {
    numero: "07",
    fondo: "var(--color-tinte-pinturas-texto)",
    texto: "var(--color-pico-blanco)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Caucho, esmalte e impermeabilizante para dejar tu casa como nueva.",
    ilustracion: "pinturas",
    franja: "linea",
    boton: { tipo: "calculadora", texto: "Calcular galones", href: "/calculadoras" },
    // Montana: ABC caucho blanco galón, AV-2000 interior blanco galón y AV-2000 exterior blanco galón.
    fijos: ["MNT1010", "MNT1143", "MNT1366"],
    excluir: [],
  },
  "hogar-y-jardin": {
    numero: "08",
    fondo: "var(--color-tinte-construccion)",
    texto: "var(--color-pico-azul)",
    acento: "var(--color-pico-rojo)",
    oscuro: false,
    descripcion: "Limpieza, organización y vivero para tu casa y tu jardín.",
    ilustracion: "hogar-y-jardin",
    franja: "linea",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
  "seguridad-industrial": {
    numero: "09",
    fondo: "var(--color-pico-rojo-oscuro)",
    texto: "var(--color-pico-blanco)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Cascos, guantes, botas y señalización para trabajar seguro.",
    ilustracion: "seguridad-industrial",
    franja: "obra",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
  vehiculos: {
    numero: "10",
    fondo: "var(--color-afiche-vehiculos)",
    texto: "var(--color-pico-blanco)",
    acento: "var(--color-amarillo-obra)",
    oscuro: true,
    descripcion: "Mantenimiento, auxilio vial y accesorios para tu carro.",
    ilustracion: "vehiculos",
    franja: "linea",
    boton: WHATSAPP,
    fijos: [],
    excluir: [],
  },
};

/** El afiche de una categoría; una categoría que no está arriba sale azul marino, letra blanca y sin ilustración. */
export function aficheDe(slug: string): AficheCategoria {
  return (
    AFICHES[slug] ?? {
      numero: "",
      fondo: "var(--color-pico-azul)",
      texto: "var(--color-pico-blanco)",
      acento: "var(--color-amarillo-obra)",
      oscuro: true,
      descripcion: "",
      ilustracion: null,
      franja: "linea",
      boton: WHATSAPP,
      fijos: [],
    excluir: [],
    }
  );
}

/** Cuántos productos lleva el carrusel del círculo en cada visita. */
export const PRODUCTOS_CARRUSEL = 20;

const normalizado = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().trim();

/** ¿Lo deja fuera `excluir`? (por código, por marca o por el comienzo del nombre de Saint). */
function excluido(producto: Producto, excluir: string[]): boolean {
  const nombre = normalizado(producto.nombre);
  const marca = producto.marca ? normalizado(producto.marca) : "";
  return excluir.some((e) => {
    const x = normalizado(e);
    return x !== "" && (producto.id.toUpperCase() === x || marca === x || nombre.startsWith(x));
  });
}

/**
 * Productos del carrusel del círculo: de `productos` (la lista de la categoría), solo los que tienen foto y no están
 * en `excluir`; primero los `fijos` (en su orden) y después otros al azar (mezcla de Fisher-Yates con `azar`), hasta
 * `limite`. Cada visita da una mezcla distinta.
 */
export function elegirParaCarrusel(
  productos: Producto[],
  { fijos, excluir }: Pick<AficheCategoria, "fijos" | "excluir">,
  limite = PRODUCTOS_CARRUSEL,
  azar: () => number = Math.random,
): Producto[] {
  const validos = productos.filter((p) => p.imagen && !excluido(p, excluir));
  const porId = new Map(validos.map((p) => [p.id, p]));
  const primeros = [...new Set(fijos)].flatMap((id) => (porId.has(id) ? [porId.get(id)!] : []));
  const usados = new Set(primeros.map((p) => p.id));
  const resto = validos.filter((p) => !usados.has(p.id));
  for (let i = resto.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [resto[i], resto[j]] = [resto[j], resto[i]];
  }
  return [...primeros, ...resto].slice(0, limite);
}

/** Tamaño del título en escritorio según las letras del nombre: hasta 10 → 150px, hasta 14 → 124px, más → 84px. */
export function tamanoTitulo(nombre: string): 150 | 124 | 84 {
  const letras = nombre.replace(/\s/g, "").length;
  return letras <= 10 ? 150 : letras <= 14 ? 124 : 84;
}
