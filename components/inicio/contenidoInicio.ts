import { BrickWall, Droplets, PaintRoller, Zap, type LucideIcon } from "lucide-react";
import IconoCasco from "@/components/icons/pico/IconoCasco";
import IconoTornillo from "@/components/icons/pico/IconoTornillo";
import type { ComponenteIcono } from "@/types/icono";
import type { Banner } from "@/types/catalogo";
import type { EscenaFoto } from "./FotoBanner";

// Contenido editable de la página principal: banners, asesoría, logos de marcas y
// secciones por categoría. Mientras no haya imágenes en public/banners/ y public/marcas/,
// se muestran versiones hechas con los colores de marca; al poner `imagen`/`logo`, se usa la imagen.

export type VarianteBanner = "azul" | "oscuro" | "claro";

export type BannerInicio = Omit<Banner, "imagen"> & {
  imagen: string | null; // ruta en public/banners/ o URL absoluta
  titulo: string;
  texto?: string;
  textoBoton?: string;
  variante?: VarianteBanner;
  icono?: ComponenteIcono;
  /**
   * Título en dos tiempos (solo carrusel principal): la frase y la palabra clave, que va enorme sobre un bloque
   * rojo. Debe decir lo mismo que `titulo`, que se sigue usando como nombre del banner.
   */
  tituloPartes?: [string, string];
  /** Foto quieta de fondo (solo carrusel principal): la monta FotoBanner, entera y pegada a la derecha. */
  escenaFoto?: EscenaFoto;
  /**
   * Solo banners con `escenaFoto`: en el teléfono, en lugar del título, la descripción y el botón, este nombre corto de
   * la sección va esquinado arriba a la izquierda (BannerInicio).
   */
  tituloMovil?: string;
};

export type Marca = {
  nombre: string;
  logo: string | null; // ruta en public/marcas/
};

export type SeccionCategoriaInicio = {
  slug: string;
  /** Banner de la categoría. Sin imagen (ni de la API) no se muestra: el título del carrusel basta. */
  imagen: string | null;
};

/**
 * Datos de las variantes PROPIAS del carrusel central (por slug de la categoría). Qué categoría va en cada lugar cada
 * día lo dice lib/rotacionBanners.ts; el registro de diseños, bannersPorCategoria.tsx. Las escenas de seguridad y grifería
 * se montan por `id` en BannerInicio (no cambies esos ids); las fotos quietas, por `escenaFoto`.
 */
export const bannersCentrales: Record<string, BannerInicio> = {
  construccion: {
    id: "obra",
    imagen: null,
    alt: "Materiales de construcción en El Pico",
    href: "/categoria/construccion",
    // Pareja de "Herramientas que RINDEN": la placa lleva una idea, no el nombre de la categoría, y de 8 letras o
    // menos para que salga del mismo tamaño que las demás (más largas se achican solas).
    titulo: "Materiales que aguantan",
    tituloPartes: ["Materiales que", "aguantan"],
    tituloMovil: "Construcción",
    texto: "Cemento, bloques, pegos y más para construir sin paradas.",
    textoBoton: "Ver materiales",
    // Texto blanco como los demás; sobre esta foto clara lo hace legible la sombra suave de BannerInicio (escenaFoto).
    variante: "oscuro",
    escenaFoto: {
      src: "/banners/construccion/materiales-almacen.jpg",
      avif: "/banners/construccion/materiales-almacen.avif",
      alt: "Bloques, ladrillos, saco de cemento, cabillas, alambre, manguera y un tobo en una obra",
      ancho: 2172,
      alto: 724,
    },
  },
  herramientas: {
    id: "herramientas",
    imagen: null,
    alt: "Herramientas en El Pico",
    href: "/categoria/herramientas",
    titulo: "Herramientas que rinden",
    tituloPartes: ["Herramientas que", "rinden"],
    tituloMovil: "Herramientas",
    texto: "Taladros, esmeriles y herramientas manuales para cada trabajo.",
    textoBoton: "Ver herramientas",
    variante: "oscuro",
    // Sin ícono: foto quieta de un taller organizado con herramientas (FotoBanner).
    escenaFoto: {
      src: "/banners/herramientas/taller-calido.jpg",
      avif: "/banners/herramientas/taller-calido.avif",
      alt: "Taladro, martillo, nivel, cinta métrica, destornilladores y caja de herramientas en un taller organizado",
      ancho: 2172,
      alto: 724,
    },
  },
  pinturas: {
    id: "pinturas",
    imagen: null,
    alt: "Pinturas en El Pico",
    href: "/categoria/pinturas",
    titulo: "Renueva tus espacios",
    tituloPartes: ["Renueva tus", "espacios"],
    tituloMovil: "Pinturas",
    texto: "Pinturas, rodillos y brochas para darle color a tu casa.",
    textoBoton: "Ver pinturas",
    variante: "oscuro",
    // Foto quieta como Herramientas y Construcción (FotoBanner); reemplazó a la escena del rodillo (PinturaEnMovimiento).
    escenaFoto: {
      src: "/banners/pinturas/luz-natural.jpg",
      avif: "/banners/pinturas/luz-natural.avif",
      alt: "Cuñetes y galones de pintura, aerosoles, brochas, rodillo y cinta de enmascarar en una casa en renovación",
      ancho: 2172,
      alto: 724,
    },
  },
  cerrajeria: {
    id: "cerrajeria",
    imagen: null,
    alt: "Cerrajería en El Pico",
    href: "/categoria/cerrajeria",
    titulo: "Cerrajería que protege",
    tituloPartes: ["Cerrajería que", "protege"],
    tituloMovil: "Cerrajería",
    // Corta a propósito: en una línea termina antes de la cerradura de pomo de la foto (más larga, la pisaba).
    texto: "Candados, cerraduras y herrajes para tu casa.",
    textoBoton: "Ver cerrajería",
    variante: "oscuro",
    // Foto quieta como Herramientas, Construcción y Pinturas (FotoBanner).
    escenaFoto: {
      src: "/banners/cerrajeria/herrajes-encimera.jpg",
      avif: "/banners/cerrajeria/herrajes-encimera.avif",
      alt: "Cerradura de pomo con llaves, candado, cerradura de embutir, bisagra, riel, rodaja y escuadra sobre una encimera",
      ancho: 2172,
      alto: 724,
    },
  },
  griferia: {
    id: "griferia-agua", // monta GriferiaAgua en BannerInicio: no cambiar
    imagen: null,
    alt: "Grifería en El Pico",
    href: "/categoria/griferia",
    titulo: "Agua a tu medida",
    tituloPartes: ["Agua a tu", "medida"],
    // El de la ducha; GriferiaAgua lo cambia por el del lavamanos los días que toca (lib/escenaGriferia.ts).
    texto: "Duchas, regaderas, mezcladoras y grifería para baño y cocina.",
    textoBoton: "Ver grifería",
    // Ducha o lavamanos en 3D (se alternan cada día); el agua sale fría o caliente según el cursor (GriferiaAgua).
    variante: "oscuro",
  },
  "seguridad-industrial": {
    id: "seguridad-visible", // monta SeguridadVisible en BannerInicio: no cambiar
    imagen: null,
    alt: "Seguridad industrial en El Pico",
    href: "/categoria/seguridad-industrial",
    titulo: "Trabaja visible",
    tituloPartes: ["Trabaja", "visible"],
    texto: "Cascos, guantes, botas y mascarillas.",
    textoBoton: "Ver seguridad",
    // Foto del EPP con una "linterna" que enciende las franjas reflectivas al pasar el cursor (SeguridadVisible).
    variante: "oscuro",
  },
};

/** Mensaje con el que se abre WhatsApp desde "¿No sabes qué necesitas?". */
export const mensajeAsesoria = "¡Hola, El Pico! Necesito asesoría para saber qué comprar.";

/** Datos de las variantes PROPIAS de los banners horizontales (por slug de la categoría). */
export const bannersHorizontales: Record<string, BannerInicio> = {
  "seguridad-industrial": {
    id: "seguridad",
    imagen: null,
    alt: "Seguridad industrial en El Pico",
    href: "/categoria/seguridad-industrial",
    // Se muestra con BannerTrabajaProtegido (el casco al que le caen cosas). El título es el nombre de la categoría.
    titulo: "Seguridad industrial",
    texto: "Cascos, guantes, botas y mascarillas.",
    textoBoton: "Ver seguridad",
    variante: "azul",
    icono: IconoCasco,
  },
  tornilleria: {
    id: "tornilleria",
    imagen: null,
    alt: "Tornillería en El Pico",
    href: "/categoria/tornilleria",
    titulo: "Tornillería",
    texto: "Tornillos, tuercas, anclajes y fijaciones.",
    textoBoton: "Ver tornillería",
    variante: "claro",
    icono: IconoTornillo,
  },
};

/**
 * "Marcas que encuentras aquí" del inicio: lista FIJA, en este orden, con su logo (public/marcas/, webp recortado sin
 * márgenes). La eligió persona B el 2026-12-02 (antes salían las 12 primeras marcas de los productos mostrados, sin
 * logo). `nombre` es el de la marca (texto alternativo del logo). Para sumar una: su logo en public/marcas/ y una línea aquí.
 */
export const marcasInicio: Marca[] = [
  { nombre: "Caterpillar", logo: "/marcas/caterpillar.webp" },
  { nombre: "Brufer", logo: "/marcas/brufer.webp" },
  { nombre: "Fundición Pacífico", logo: "/marcas/fundicion-pacifico.webp" },
  { nombre: "Bellota", logo: "/marcas/bellota.webp" },
  { nombre: "Celoven", logo: "/marcas/celoven.webp" },
  { nombre: "Truper", logo: "/marcas/truper.webp" },
  { nombre: "Bosch", logo: "/marcas/bosch.webp" },
  { nombre: "Manpica", logo: "/marcas/manpica.webp" },
  { nombre: "Montana", logo: "/marcas/montana.webp" },
  { nombre: "Vimar", logo: "/marcas/vimar.webp" },
];

/**
 * Texto corto y botón de cada categoría: los usan las columnas verticales (descripción de las tarjetas animadas y de
 * `ColumnaCategoria`) y los banners GENÉRICOS de cualquier formato (bannersPorCategoria.tsx), con el nombre de la
 * categoría como título. Son los mismos textos que ya tenían sus banners. `imagenColumna`: foto vertical (3:4,
 * idealmente 900×1200) en public/categorias/ para la columna genérica; sin foto, el plano técnico de su ícono.
 */
export const textosCategoria: Record<string, { texto: string; textoBoton: string; imagenColumna?: string | null }> = {
  herramientas: { texto: "Taladros, esmeriles y herramientas manuales para cada trabajo.", textoBoton: "Ver herramientas" },
  construccion: { texto: "Cemento, bloques, pegos y más para construir sin paradas.", textoBoton: "Ver materiales" },
  tornilleria: { texto: "Tornillos, tuercas, anclajes y fijaciones.", textoBoton: "Ver tornillería" },
  cerrajeria: { texto: "Candados, cerraduras, cilindros y bisagras para tu casa o tu negocio.", textoBoton: "Ver cerrajería" },
  electricidad: { texto: "Cables, breakers, tomas e iluminación.", textoBoton: "Ver electricidad" },
  griferia: { texto: "Grifos, duchas, llaves, sanitarios, repuestos, desagües y filtros.", textoBoton: "Ver grifería" },
  pinturas: { texto: "Pinturas, rodillos y brochas para darle color a tu casa.", textoBoton: "Ver pinturas" },
  "hogar-y-jardin": { texto: "Mangueras, herramientas de jardín y más para tu casa.", textoBoton: "Ver hogar y jardín" },
  "seguridad-industrial": { texto: "Cascos, guantes, botas y mascarillas.", textoBoton: "Ver seguridad" },
  vehiculos: { texto: "Aceites, lubricantes y accesorios para tu carro.", textoBoton: "Ver vehículos" },
};

/**
 * Accesos de la barra "¿Qué vas a hacer hoy?" (BarraTareas), bajo el carrusel. `slug`: la categoría a la que llevan
 * (y su tinte en el teléfono, components/ui/tintes.ts).
 */
export type TareaInicio = { texto: string; slug: string; icono: LucideIcon };

export const tareasInicio: TareaInicio[] = [
  { texto: "Levantar una pared", slug: "construccion", icono: BrickWall },
  { texto: "Reparar una fuga", slug: "griferia", icono: Droplets },
  { texto: "Pintar la casa", slug: "pinturas", icono: PaintRoller },
  { texto: "Instalar electricidad", slug: "electricidad", icono: Zap },
];

/**
 * Tarjetas de "Proyectos" (ProyectosInicio), después de "Te puede interesar". La foto y el enlace salen de la
 * calculadora (`calculadora`: su slug en lib/calculadoras/registro.ts); `categoria` da el nombre de la etiqueta
 * "PROYECTO 01 · CONSTRUCCIÓN"; `color`: el degradado que sube desde abajo.
 */
export type ProyectoInicio = {
  titulo: string;
  calculadora: string;
  categoria: string;
  materiales: string[];
  color: "azul" | "rojo" | "oscuro";
};

export const proyectosInicio: ProyectoInicio[] = [
  { titulo: "Levanta tu pared", calculadora: "bloques", categoria: "construccion", materiales: ["Bloques", "mortero", "arena", "cabilla"], color: "azul" },
  { titulo: "Vacía una losa", calculadora: "concreto", categoria: "construccion", materiales: ["Cemento", "piedra", "arena", "cabillas"], color: "rojo" },
  { titulo: "Pinta tu casa", calculadora: "pintura", categoria: "pinturas", materiales: ["Pintura", "rodillo", "brocha", "tirro"], color: "oscuro" },
];

export const seccionesCategoria: SeccionCategoriaInicio[] = [
  { slug: "construccion", imagen: null },
  { slug: "hogar-y-jardin", imagen: null },
];
