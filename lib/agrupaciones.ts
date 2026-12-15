import type { Producto } from "@/types/catalogo";
import { clasificarGenerico, GRUPOS_GENERICOS, ORDEN_SECCIONES } from "@/lib/agrupacionesGenericas";
import { fotoGenerica } from "@/lib/fotosGenericas";
import { fotoCerrajeria } from "@/lib/fotosCerrajeria";
import { imagenConstruccionPorCodigo } from "@/lib/imagenConstruccionPorCodigo";
import { imagenElectricidadPorCodigo } from "@/lib/imagenElectricidadPorCodigo";
import { fotoConstruccion } from "@/lib/fotosConstruccion";
import { fotoTornilleria } from "@/lib/fotosTornilleria";

// Agrupación de productos de Saint que son el MISMO producto en distintas medidas (llave combinada Acesa 8 mm, 10 mm…;
// dados por marca y tipo). En la lista de la categoría cada grupo sale como UNA tarjeta ("Desde $X") y en su página se
// elige la medida (components/producto-detalle/CompraConVariantes.tsx). Cada medida sigue siendo su producto de Saint
// (mismo código y precio): al carrito, a favoritos, al buscador y al WhatsApp va la medida elegida, con un nombre
// claro ("Llave combinada Acesa 10 mm") y la foto del grupo. Lógica pura (sin servidor), con pruebas en
// lib/__tests__/agrupaciones.test.ts. Responsable: persona B.
//
// Para sumar un grupo: una regla en `clasificar()` (por el nombre de Saint, en MAYÚSCULAS) y su entrada en GRUPOS.
// Un grupo con un solo producto no se arma: ese producto sale suelto, como siempre.

/** Foto de cada familia (public/productos/grupos/). */
const FOTO_LLAVE = "/productos/grupos/llave-combinada-cromada.webp";
const FOTO_DADO = "/productos/grupos/dado-cromado.webp"; // solo dados Acesa
const FOTO_DADO_LARGO_STANLEY = "/productos/grupos/dado-largo-stanley.webp"; // hexagonal largo
const FOTO_DADO_LARGO_ESTRIA_STANLEY = "/productos/grupos/dado-largo-estria-stanley.webp";

/** Fotos sueltas por código de Saint (public/productos/{codigo}.webp). */
export const FOTOS_SAINT: Record<string, string> = {
  "3M0015": "/productos/3M0015.webp", // mopa de pulir azul doble cara 8" 3M
  // Pinturas Pineco: fotos oficiales del empaque, una por producto. Mismos tamaños que Collet (pedido de persona B):
  // lata pequeña en 1/4 ("-cuarto"), mediana en galón ("-gal"), grande en tobo ("-tobo"). Prestige Gold, sin foto.
  PINECO014: "/productos/pineco/PINECO014-gal.webp", // esmalte 2 en 1 acrílico DTM, galón
  PINECO015: "/productos/pineco/PINECO015-gal.webp", // Pípol clase B, galón
  PINECO016: "/productos/pineco/PINECO016-tobo.webp", // Pípol clase B, tobo (4 galones)
  PINECO011: "/productos/pineco/PINECO011-gal.webp", // hidroesmalte Prestige clase A, galón
  PINECO002: "/productos/pineco/PINECO002-gal.webp", // Prestige clase A mate, galón
  PINECO003: "/productos/pineco/PINECO003-gal.webp", // Prestige clase A satinado, galón
  PINECO001: "/productos/pineco/PINECO001-tobo.webp", // Prestige clase A mate, tobo (4 galones)
  PINECO020: "/productos/pineco/PINECO020-cuarto.webp", // esmalte 2 en 1 acrílico DTM, 1/4 de galón
  PINECO021: "/productos/pineco/PINECO021-cuarto.webp", // Cerami-K brillante, 1/4 de galón
  PINECO019: "/productos/pineco/PINECO011-cuarto.webp", // hidroesmalte 1/4: la foto del galón, en pequeño (pedido de persona B)
  // Mastic 500 sin tamaño en el nombre: Saint dice "CUÑETE DE 5GAL" en la descripción (el tobo de 4 gal es MANP0023).
  MANP0005: "/productos/manpica/mastic500-cunete.webp",
};

/**
 * Fotos de pinturas Montana por su NOMBRE (en Saint, "MONTANA" va solo en la marca): una por línea y acabado.
 * Montafix: en TODOS los que digan Montafix, por su acabado (sin acabado, la brillante), pedido de persona B. Las demás
 * líneas (ABC, AV-2000, Dekoral): en el galón y en el tobo/paila/cuñete (la misma foto); el 1/4 de galón no.
 * Mismos tamaños que Collet (pedido de persona B): la lata pequeña en 1/4, mediana en galón y grande en tobo.
 */
const M = "/productos/montana/";
export function fotoPorNombre(nombre: string, marca: string | null): string | undefined {
  const n = nombre.toUpperCase();
  if (/COLLET/i.test(marca ?? "") || /COLLET/.test(n)) return fotoCollet(n);
  if (/MANPICA/i.test(marca ?? "") || /MANPICA/.test(n)) return fotoManpica(n);
  if (/ADESI/i.test(marca ?? "") || /ADESI/.test(n)) return fotoAdesiTop(n);
  if (/^CINDU$/i.test(marca ?? "") || /CINDU/.test(n) || /^EKO[ -]/.test(n)) return fotoCindu(n);
  if (/^IPA$/i.test(marca ?? "")) return fotoIpa(n);
  if (/MENEQUIM/i.test(marca ?? "") || /MENEQUIM/.test(n)) return fotoMenequim(n);
  if (/CERDEX/i.test(marca ?? "") || /CERDEX/.test(n)) return fotoCerdex(n);
  if (/COINPICA/i.test(marca ?? "") || /COINPICA/.test(n)) return fotoCoinpica(n);
  if (/COLOREAL/i.test(marca ?? "") || /COLOREAL/.test(n)) return fotoColoreal(n);
  // Reinco antes que Cebra: hay "REINCO/CEBRA OLEUM…" (es Reinco).
  if (/^REINCO$/i.test(marca ?? "") || /\bREINCO\b/.test(n)) return fotoReinco(n);
  if (/^CEBRA$/i.test(marca ?? "") || /\bCEBRA\b/.test(n)) return fotoCebra(n);
  if (/^EUROFLEX\b/.test(n)) return fotoMasilla(n, "/productos/euroflex/"); // en Saint, marca MICROFLEX
  if (/^MASIFLEX\b/.test(n)) return fotoMasilla(n, "/productos/masiflex/");
  if (/^MICROFLEX\b/.test(n)) return fotoMasilla(n, "/productos/microflex/");
  // OCI: toda pintura en spray (cualquier color, alta temperatura…) con la foto de las latas de colores.
  if ((/^OCI$/i.test(marca ?? "") || /\bOCI\b/.test(n)) && /SPRAY/.test(n)) return "/productos/oci/spray.webp";
  // PC3 impermeabilizante: sin fibra con la lata Construflex Standard, con fibra con la +Fibra; galón y cuñete.
  if (/PC ?3/.test(n) && /IMPERMEABILIZANTE/.test(n)) {
    const tipo = /CON FIBRA/.test(n) ? "con-fibra" : "sin-fibra";
    const tam = tamanoEnvase(n);
    return tam === "gal" || tam === "tobo" ? `/productos/pc3/impermeabilizante-${tipo}-${tam}.webp` : undefined;
  }
  // PC3 sellador de usos múltiples: el bidón en galón y el tobo en cuñete.
  if (/PC ?3/.test(n) && /SELLADOR/.test(n)) {
    const tam = tamanoEnvase(n);
    return tam === "gal" || tam === "tobo" ? `/productos/pc3/sellador-${tam}.webp` : undefined;
  }
  // Q7: toda pintura en spray (cualquier color, alta temperatura, cromo/dorado) con la lata blanca. La pega PVC, no.
  if ((/^Q7$/i.test(marca ?? "") || /\bQ7\b/.test(n)) && /PINTURA/.test(n)) return "/productos/q7/spray.webp";
  // Quimicolor: todo "fondo" con la lata de fondo anticorrosivo; Quimidal: toda laca acrílica con la lata Auto-Cryl.
  // 1/4 a 600 px y galón a 760, como las demás latas.
  const quimi = /QUIMICOLOR/.test(n) && /\bFONDO\b/.test(n) ? "quimicolor/fondo"
    : /QUIMIDAL/.test(n) && /LACA ACRILICA/.test(n) ? "quimidal/laca-acrilica" : null;
  if (quimi) {
    const tam = tamanoEnvase(n);
    return tam === "cuarto" || tam === "gal" ? `/productos/${quimi}-${tam}.webp` : undefined;
  }
  if (/QUIMIDAL/.test(n) && /MASILLA ROJA/.test(n)) return "/productos/quimidal/masilla-roja.webp";
  // Permatex: todos con la misma foto de la marca (pedido de persona B), aunque sea otro producto de la línea.
  if (/PERMATEX/i.test(marca ?? "") || /PERMATEX/.test(n)) return "/productos/permatex/anti-seize.webp";
  // Poliescol resina Poliacryl T-2: la botella en 1/8 (más pequeña) y 1/4, el tobo en galón.
  if (/POLIACRYL|POLIESCOL/.test(n)) {
    const tam = /1\/8/.test(n) ? "octavo" : /1\/4/.test(n) ? "cuarto" : /\bGAL/.test(n) ? "gal" : null;
    return tam ? `/productos/poliescol/poliacryl-${tam}.webp` : undefined;
  }
  // Tinta Multilac: la misma foto (las dos botellas) en todas, más grande mientras más trae: 250, 450, 950 cc y galón.
  if (/MULTILAC.*TINTA/.test(n)) {
    const tam = /\b250 ?CC/.test(n) ? "250" : /\b450 ?CC/.test(n) ? "450" : /\b950 ?CC/.test(n) ? "950" : /\bGAL/.test(n) ? "gal" : null;
    return tam ? `/productos/multilac/tinta-${tam}.webp` : undefined;
  }
  // Maxi Vinílica: en Saint con marca MAXIGAMA o ROMEVAL; se reconoce por el nombre. Galón y tobo.
  if (/MAXI ?VINILICA/.test(n)) {
    const tam = tamanoEnvase(n);
    return tam === "gal" || tam === "tobo" ? `/productos/maxigama/maxivinilica-${tam}.webp` : undefined;
  }
  if (/^FUTURA$/i.test(marca ?? "") || /^FUTURA\b/.test(n)) return fotoFutura(n);
  if (/^SIMBI$/i.test(marca ?? "") || /SIMBI|GRAF+IT+I/.test(n)) return fotoSimbi(n);
  if (!/MONTANA/i.test(marca ?? "") && !/MONTANA/.test(n)) return undefined;
  const linea = lineaMontana(n);
  if (!linea) return undefined;
  const tam = /1\/4/.test(n) ? "cuarto" : /TOBO|CU[NÑ]ETE|PAILA|\bCNTE\b|\b[45] ?GAL/.test(n) ? "tobo" : "gal";
  return `${M}${linea}-${tam}.webp`;
}

/** La lata Montana que le toca a un nombre (sin el tamaño), o null si no tiene foto. */
function lineaMontana(n: string): string | null {
  if (/MONTAFIX/.test(n)) return /SATINAD/.test(n) ? "montafix-satinado" : /\bMATE\b/.test(n) ? "montafix-mate" : "montafix-brillante";
  // Galón, y también tobo/paila/cuñete (pedido de persona B: en la foto no se nota). El 1/4 no.
  if (/1\/4/.test(n) || !/\bGAL|TOBO|PAILA|CU[NÑ]ETE/.test(n)) return null;
  if (/\bABC\b/.test(n)) return "abc-mate";
  if (/DEKORAL/.test(n)) return /SATINAD/.test(n) ? "dekoral-satinado" : "dekoral-mate";
  if (/AV-? ?2000/.test(n)) {
    if (/BIO/.test(n)) return "av2000-bioprotecto";
    if (/SEDA/.test(n)) return "av2000-brillo-de-seda";
    if (/\bEXT/.test(n)) return "av2000-exterior-mate";
    if (/\bINT/.test(n)) return "av2000-interior-mate";
  }
  return null;
}

/**
 * Manpica: fotos oficiales del envase por línea (pedido de persona B). Se busca la PRIMERA regla que calce con el
 * nombre (el orden importa: Titan antes que el fondo de herrería). Tamaño como Collet: 1/4 la lata pequeña ("-cuarto",
 * 600 px), galón la mediana ("-gal", 760), tobo/paila/cuñete la grande ("-tobo", 1000). Si la línea NO tiene foto de
 * ese tamaño, el producto queda sin foto (pedido de persona B: no rellenar con otro envase). `tamanos: null` = una sola
 * foto, sin tamaño.
 */
/** Una línea de envase: la regla del nombre, el archivo base y los tamaños con foto (`null` = una sola foto). */
type LineaFoto = { regla: RegExp; linea: string; tamanos: string[] | null };
/** Manpica, Adesi-Top y Cindu: la primera línea que calce + el tamaño leído del nombre. Sin foto de ese tamaño (o sin
 * tamaño), undefined: nunca se rellena con otro envase. `archivo` renombra claves que conservan su archivo viejo. */
function fotoDeTabla(n: string, carpeta: string, lineas: LineaFoto[], tam: string | null,
  archivo: Record<string, string> = {}): string | undefined {
  const def = lineas.find((l) => l.regla.test(n));
  if (!def) return undefined;
  if (!def.tamanos) return `${carpeta}${def.linea}.webp`;
  if (!tam || !def.tamanos.includes(tam)) return undefined;
  const clave = `${def.linea}-${tam}`;
  return `${carpeta}${archivo[clave] ?? clave}.webp`;
}

const MP = "/productos/manpica/";
const MANPICA_LINEAS: LineaFoto[] = [
  { regla: /TITAN.*CAUCHO|CAUCHO.*TITAN/, linea: "titan-caucho", tamanos: ["gal", "tobo"] },
  { regla: /TITAN.*2 ?EN ?1/, linea: "titan-fondo-2en1", tamanos: ["cuarto", "gal"] },
  { regla: /FONDO TITAN/, linea: "titan-fondo-anticorrosivo", tamanos: ["gal"] }, // el Titan p/herrería sin "2 en 1"
  { regla: /BROCAL/, linea: "brocales", tamanos: ["gal", "tobo"] }, // "Pintura para brocales emulsionada"
  { regla: /TR[AÁ]FICO|DEMARCACI/, linea: "trafico", tamanos: ["gal", "tobo"] },
  { regla: /55-?01/, linea: "caucho5501", tamanos: ["gal", "tobo"] }, // Caucho 5501 mate clase B
  // "Caucho satinado premium": el Caucho 5501 satinado (pedido de persona B).
  { regla: /CAUCHO SATINADO PREMIUM/, linea: "caucho5501-satinado", tamanos: ["gal", "tobo"] },
  { regla: /ETHERNA.*SATINAD/, linea: "etherna-satinado", tamanos: ["gal", "tobo"] },
  { regla: /ETHERNA.*\bMATE\b/, linea: "etherna-mate", tamanos: ["gal", "tobo"] },
  { regla: /PIZARRA/, linea: "pizarra", tamanos: ["cuarto", "gal"] },
  { regla: /GRAFIAD|MANPIGRAF/, linea: "grafiado", tamanos: ["gal", "tobo"] },
  { regla: /\bMINIO\b/, linea: "minio", tamanos: ["cuarto", "gal"] }, // palabra entera: "ALUMINIO" no cuenta
  { regla: /ESMALTE.*ALUMINIO/, linea: "aluminio", tamanos: ["cuarto", "gal"] },
  { regla: /ESMALTE.*(SEC(ADO)? RAPIDO|SINTETICO)/, linea: "esmalte-secado-rapido", tamanos: ["cuarto", "gal"] },
  { regla: /ESMALTE.*SATINAD/, linea: "esmalte-satinado", tamanos: ["cuarto", "gal"] },
  { regla: /ESMALTE.*\bMATE\b/, linea: "esmalte-mate", tamanos: ["cuarto", "gal"] },
  // Brillante, y también los que no dicen acabado y los de colores (solo vienen en brillante), pedido de persona B.
  { regla: /ESMALTE/, linea: "esmalte-brillante", tamanos: ["cuarto", "gal"] },
  { regla: /FONDO 3\b/, linea: "fondo3", tamanos: ["cuarto", "gal"] },
  { regla: /ANTIALCALIN/, linea: "antialcalino", tamanos: ["cuarto", "gal", "tobo"] },
  { regla: /CROMATO/, linea: "cromato-zinc", tamanos: ["cuarto", "gal"] },
  { regla: /FONDO.*HERRER/, linea: "fondo-herreria", tamanos: ["cuarto", "gal"] },
  { regla: /MASTIC-? ?1000/, linea: "mastic1000", tamanos: null }, // masilla para vidrio, un solo envase
  { regla: /MASTIC-? ?500/, linea: "mastic500", tamanos: ["cuarto", "gal", "tobo"] }, // el cuñete, por código (FOTOS_SAINT)
  { regla: /MANPITEX/, linea: "manpitex", tamanos: ["gal", "tobo"] },
  { regla: /MANPICANCHA/, linea: "manpicancha", tamanos: ["gal", "tobo"] },
  { regla: /TEXTUREX/, linea: "texturex", tamanos: ["gal", "tobo"] },
  { regla: /EPOX/, linea: "epoxi-kit", tamanos: null }, // galón + catalizador, los dos envases
];
/** Tráfico conserva sus archivos de antes. */
const MANPICA_ARCHIVO: Record<string, string> = { "trafico-gal": "trafico-galon", "trafico-tobo": "trafico-tobo-amarillo" };
function fotoManpica(n: string): string | undefined {
  const tam = /1\/4/.test(n) ? "cuarto" : /TOBO|PAILA|CU[NÑ]ETE|\bCNTE\b|\b[45] ?GAL/.test(n) ? "tobo" : "gal";
  return fotoDeTabla(n, MP, MANPICA_LINEAS, tam, MANPICA_ARCHIVO);
}

/**
 * Adesi-Top: fotos oficiales del envase por producto (pedido de persona B). Primera regla que calce; el número del
 * producto (#05, #12, #120…) manda. Tamaño: litro (botella), 946 ml o 1/4 (lata pequeña), galón (bidón o lata), tobo
 * (tobo de 19 L; el cristalizador rosado viene en pimpina). Sin tamaño en el nombre, o sin foto de ese tamaño, queda sin
 * foto (no se rellena con otro envase). Los 12 Adesi-Top de Saint tienen foto.
 */
const AT = "/productos/adesitop/";
const ADESI_LINEAS: LineaFoto[] = [
  { regla: /ACELERADOR|FRAGUADO/, linea: "acelerador", tamanos: ["litro", "gal", "tobo"] },
  { regla: /CRISTALIZ.*ROSAD/, linea: "cristalizador-rosado", tamanos: ["litro", "gal", "tobo"] },
  { regla: /CRISTALIZ.*BLANCO/, linea: "cristalizador-blanco", tamanos: ["litro", "gal"] },
  { regla: /#? ?\b05\b|DESENGRAS/, linea: "desengrasante", tamanos: ["litro", "gal", "tobo"] },
  { regla: /#? ?\b120\b|OLEO ?-?REPELENTE/, linea: "oleorepelente", tamanos: ["litro", "gal", "tobo"] },
  { regla: /#? ?\b205\b/, linea: "impermeabilizante", tamanos: ["litro", "gal", "tobo"] },
  { regla: /#? ?\b12\b|LIMPIADOR.*CER[AÁ]MIC/, linea: "limpiador-ceramica", tamanos: ["litro", "gal", "tobo"] },
  { regla: /#? ?\b110\b|RESALTADOR/, linea: "resaltador", tamanos: ["cuarto", "gal"] },
  { regla: /SELLADOR BLANCO/, linea: "sellador-blanco", tamanos: ["litro", "gal"] },
  { regla: /#? ?\b130\b|SELLADOR BRILL/, linea: "sellador-brillante", tamanos: ["cuarto", "gal"] },
  { regla: /#? ?\b122S?\b|SELLADOR MATE/, linea: "sellador-mate", tamanos: ["cuarto"] },
  { regla: /#? ?\b405\b|L[AÁ]TEX/, linea: "latex", tamanos: ["litro"] },
  // Hidro-repelente #100 a base de silicón (en Saint "#100 SILICON GALON"; la lata de la foto es la misma, a escala).
  { regla: /#? ?\b100\b|HIDRO-? ?REPELENTE/, linea: "hidrorepelente", tamanos: ["cuarto", "gal"] },
  { regla: /#? ?\b400\b/, linea: "imper400", tamanos: ["garrafa"] }, // garrafa de 10 L con saco
];
function fotoAdesiTop(n: string): string | undefined {
  const tam = /GARRAFA|\b10 ?LTS?\b/.test(n) ? "garrafa"
    : /\bLITRO|\b1 ?LTS?\b|\b1 ?L\b/.test(n) ? "litro"
    : /946|1\/4/.test(n) ? "cuarto"
    : /TOBO|PAILA|CU[NÑ]ETE|PIMPINA|\b19 ?L|\b[45] ?GAL/.test(n) ? "tobo"
    : /\bGAL/.test(n) ? "gal"
    : null;
  return fotoDeTabla(n, AT, ADESI_LINEAS, tam);
}

/**
 * Pinturas Cindu: fotos oficiales del envase por línea (pedido de persona B), listas para cuando estén en Saint. Primera
 * regla que calce. Tamaño: 1/4 o 946 ml (lata pequeña), galón, tobo/cuñete/paila. Sin tamaño en el nombre o sin foto de
 * ese tamaño, sin foto. Impercindu (CINDU015/016) NO tiene foto: la de EkoColor es otro producto. Las láminas, mantos y
 * demás Cindu no calzan con ninguna regla.
 */
const CI = "/productos/cindu/";
const CINDU_LINEAS: LineaFoto[] = [
  // Láminas y techos (una sola foto). Cindulit NAT/VER lleva la verde (no hay foto natural); ROJO/BLANCO, la roja.
  { regla: /(CINDULIT|LAMILIT).*\bNAT\b/, linea: "lamina-cindulit-verde", tamanos: null },
  { regla: /(CINDULIT|LAMILIT).*\bROJO\b/, linea: "lamina-cindulit-rojo", tamanos: null },
  { regla: /(ACEROTEC|SUPERLIT).*\bNAT\b/, linea: "lamina-acerotec-gris", tamanos: null },
  { regla: /^LAMINA\b.*CINDUTEJA/, linea: "lamina-cinduteja", tamanos: null }, // la cumbrera no
  { regla: /TEJA ASFALTICA/, linea: "ekotejas", tamanos: null },
  { regla: /EKOALUCAPA/, linea: "ekoalucapa-natural", tamanos: null },
  // Asfalto sólido Cindu (45 kg y 3 kg): el saco Cinducoat 230, pedido de persona B. El "por kilo" de IPA no llega aquí.
  { regla: /ASFALTO SOLIDO/, linea: "cinducoat230-45kg", tamanos: null },
  { regla: /ROLLO MANTO ASFALTICO/, linea: "manto-unicapa-c450", tamanos: null }, // 2,7 y 3,15 mm, la misma foto
  { regla: /CINTA BUTILO/, linea: "cinta-butilo", tamanos: null },
  // Impermeabilizantes en envase (los Eko de Saint vienen con marca IPA: ver fotoPorNombre).
  { regla: /IMPERCINDU/, linea: "impercindu", tamanos: ["gal", "tobo"] },
  { regla: /EKO ?ADHESIVO/, linea: "ekoadhesivo", tamanos: ["cuarto", "gal", "tobo"] },
  { regla: /EKO ?CEMENTO/, linea: "ekocemento", tamanos: ["cuarto", "gal", "tobo"] },
  { regla: /EKO ?PLASTICO/, linea: "ekoplastico", tamanos: ["gal", "tobo"] },
  { regla: /EKO ?PRIMER/, linea: "ekoprimer", tamanos: ["gal", "tobo"] },
  { regla: /EKO ?(ASFALTO )?LIQUIDO/, linea: "ekoliquido", tamanos: ["gal", "tobo"] },
  { regla: /TR[AÁ]FICO.*AMARILL|AMARILL.*TR[AÁ]FICO/, linea: "trafico-amarillo", tamanos: ["gal"] },
  { regla: /TR[AÁ]FICO.*BLANCO|BLANCO.*TR[AÁ]FICO/, linea: "trafico-blanco", tamanos: ["tobo"] },
  { regla: /EKO ?COLOR/, linea: "ekocolor", tamanos: ["tobo"] },
  { regla: /ANTIALCALIN/, linea: "antialcalino", tamanos: ["gal", "tobo"] },
  { regla: /CINDU ?PRO\b|PASTA/, linea: "cindupro", tamanos: ["gal", "tobo"] },
  { regla: /CINDU ?CASA/, linea: "cinducasa", tamanos: ["gal", "tobo"] },
  { regla: /CINDU ?PINTA/, linea: "cindupinta-satinada", tamanos: ["gal"] },
  { regla: /FONDO|ANTICORROSIV/, linea: "fondo-anticorrosivo", tamanos: ["cuarto", "gal"] },
  { regla: /ESMALTE.*SATINAD/, linea: "esmalte-satinado", tamanos: ["gal"] },
  { regla: /ESMALTE.*\bMATE\b/, linea: "", tamanos: [] }, // sin foto
  { regla: /ESMALTE/, linea: "esmalte-brillante", tamanos: ["cuarto", "gal"] }, // sin acabado: brillante
  { regla: /VINIL|ACR[IÍ]LIC/, linea: "cinducolor-vinil", tamanos: ["gal", "tobo"] },
  { regla: /CLASE ?"?A\b|TIPO ?"?A\b|"A"/, linea: "cinducolor-clase-a", tamanos: ["gal", "tobo"] },
  { regla: /CINDU ?COLOR|EMULSIONAD/, linea: "cinducolor", tamanos: ["gal", "tobo"] },
];
/** Tamaño del envase leído del nombre (Cindu e IPA): 1/4 o 946 ml, galón, tobo/cuñete/paila; sin tamaño, null. */
function tamanoEnvase(n: string): string | null {
  return /1\/4|946/.test(n) ? "cuarto"
    : /TOBO|PAILA|CU[NÑ]ETE|\bCNTE\b|\b[45] ?GAL/.test(n) ? "tobo"
    : /\bGAL/.test(n) ? "gal"
    : null;
}
function fotoCindu(n: string): string | undefined {
  return fotoDeTabla(n, CI, CINDU_LINEAS, tamanoEnvase(n));
}

/**
 * IPA (marca IPA en Saint; los Eko e IPA/CINDU van antes a fotoCindu). Fotos oficiales pasadas por persona B. Solo el
 * envase que hay (salvo Gota Fix, que usa la del 1/4 en todos). Protecapa, sin foto.
 */
const IP = "/productos/ipa/";
const IPA_LINEAS: LineaFoto[] = [
  { regla: /ASFALTO SOLIDO/, linea: "asfalto-solido", tamanos: null }, // el "por kilo", del saco IPA Sólido
  { regla: /ASFALTO LIQUIDO/, linea: "asfalto-liquido", tamanos: ["gal", "tobo"] },
  { regla: /PINTURA (DE )?ALUMINIO/, linea: "pintura-aluminio", tamanos: ["gal", "tobo"] }, // el manto de aluminio no
  { regla: /CEMENTO PLASTICO/, linea: "cemento-plastico", tamanos: ["gal", "tobo"] },
  { regla: /CAPA ?COLOR/, linea: "capacolor", tamanos: ["tobo"] },
  { regla: /LIGA PISO MASTIC/, linea: "liga-piso-mastic", tamanos: ["tobo"] },
  { regla: /GOTA FIX/, linea: "gota-fix-cuarto", tamanos: null }, // el galón también, con la del 1/4 (pedido de persona B)
  { regla: /TRANSICAPA/, linea: "transicapa", tamanos: ["tobo"] },
  { regla: /PRIMER/, linea: "primer", tamanos: ["gal", "tobo"] },
  // Mantos IPA (2,7 y 3,15 mm): todos con el rollo Ecoline 3000, pedido de persona B. El de aluminio, Alulamina.
  { regla: /MANTO ALUMINIO/, linea: "alulamina", tamanos: null },
  { regla: /ROLLO MANTO ASFALTICO/, linea: "manto-ecoline", tamanos: null },
];
function fotoIpa(n: string): string | undefined {
  return fotoDeTabla(n, IP, IPA_LINEAS, tamanoEnvase(n));
}

/**
 * Barnices Menequim por LÍNEA, no por color (pedido de persona B): Natural mate, Natural (brillante), Marino, y
 * Secamiento rápido con sus tonos (caoba, nogal…). Misma escala que Manpica: 1/4 la lata pequeña, galón la mediana.
 * Los demás Menequim (selladores, thinner, pega…) no calzan.
 */
const MQ = "/productos/menequim/";
const MENEQUIM_LINEAS: LineaFoto[] = [
  { regla: /POLIURETANO.*PARQUET/, linea: "poliuretano-parquet", tamanos: ["cuarto", "gal"] }, // brillante y satinado
  { regla: /BARNIZ.*MARINO/, linea: "barniz-marino", tamanos: ["cuarto", "gal"] },
  { regla: /BARNIZ.*NATURAL.*\bMATE\b/, linea: "barniz-natural-mate", tamanos: ["cuarto", "gal"] },
  { regla: /BARNIZ.*NATURAL/, linea: "barniz-natural", tamanos: ["cuarto", "gal"] },
  { regla: /BARNIZ/, linea: "barniz-secado-rapido", tamanos: ["cuarto", "gal"] }, // secamiento rápido y los tonos
];
function fotoMenequim(n: string): string | undefined {
  // Thinner standard: botella (litro), bidón transparente (galón) y bidón negro (cuñete), de menor a mayor. El thinner
  // acrílico profesional es otro producto: sin foto.
  if (/THINNER STANDARD/.test(n)) {
    const tam = /\bLITRO\b/.test(n) ? "litro" : tamanoEnvase(n);
    return tam === "litro" || tam === "gal" || tam === "tobo" ? `${MQ}thinner-${tam}.webp` : undefined;
  }
  return fotoDeTabla(n, MQ, MENEQUIM_LINEAS, tamanoEnvase(n));
}

/**
 * Brochas Cerdex Rubí: una foto por medida, todas a la misma altura (así la de 6" se ve más ancha que la de 1"). Sin
 * foto propia, la medida más cercana (pedido de persona B): 2-1/2" con la de 2", 1/2" con la de 1".
 */
const CX = "/productos/cerdex/";
const BROCHA_RUBI: Record<string, string> = {
  "6": "brocha-rubi-6",
  "5": "brocha-rubi-5",
  "4": "brocha-rubi-4",
  "3": "brocha-rubi-3",
  "2-1/2": "brocha-rubi-2",
  "2": "brocha-rubi-2",
  "1-1/2": "brocha-rubi-1-1-2",
  "1": "brocha-rubi-1",
  "1/2": "brocha-rubi-1",
};
/** Coinpica: el caucho (tipo C, blanco o colores) en galón y tobo/paila, con la misma lata a dos escalas como Manpica. */
const CP = "/productos/coinpica/";
const COINPICA_LINEAS: LineaFoto[] = [{ regla: /CAUCHO|TIPO ?C\b/, linea: "caucho-tipo-c", tamanos: ["gal", "tobo"] }];
function fotoCoinpica(n: string): string | undefined {
  return fotoDeTabla(n, CP, COINPICA_LINEAS, tamanoEnvase(n));
}

/** Coloreal: Manto Fácil Fibrado en galón y tobo, Tapa Gotera en galón y 1/4 (la misma, más pequeña) y Pinta-Cera. */
const CR = "/productos/coloreal/";
const COLOREAL_LINEAS: LineaFoto[] = [
  { regla: /MANTO F[AÁ]CIL/, linea: "manto-facil", tamanos: ["gal", "tobo"] },
  { regla: /TAPA ?GOTERA/, linea: "tapa-gotera", tamanos: ["cuarto", "gal"] },
  { regla: /PINTA-? ?CERA/, linea: "pinta-cera", tamanos: null },
];
function fotoColoreal(n: string): string | undefined {
  return fotoDeTabla(n, CR, COLOREAL_LINEAS, tamanoEnvase(n));
}

/** Cebra: todos los esmaltes (brillante y mate/satinado) con la lata verde, 1/4 pequeña y galón mediana. */
const CB = "/productos/cebra/";
const CEBRA_LINEAS: LineaFoto[] = [{ regla: /ESMALTE/, linea: "esmalte", tamanos: ["cuarto", "gal"] }];
function fotoCebra(n: string): string | undefined {
  return fotoDeTabla(n, CB, CEBRA_LINEAS, tamanoEnvase(n));
}

/**
 * Masillas plásticas Euroflex (marca MICROFLEX en Saint) y Masiflex: la lata alta en galón y la lata baja en 1/4; el
 * 1/8 usa la lata baja más pequeña. Los "MICROFLEX …" (otra masilla) no calzan.
 */
function fotoMasilla(n: string, carpeta: string): string | undefined {
  const tam = /1\/8/.test(n) ? "octavo" : /1\/4/.test(n) ? "cuarto" : /\bGAL/.test(n) ? "gal" : null;
  return tam ? `${carpeta}masilla-${tam}.webp` : undefined;
}

/** Futura: esmalte a base de agua (Premium, azul) y esmalte sintético (Futurit, verde/rojo), en galón. */
const FT = "/productos/futura/";
const FUTURA_LINEAS: LineaFoto[] = [
  { regla: /ESMALTE.*(BASE DE AGUA|BASE AGUA)/, linea: "esmalte-base-agua", tamanos: ["gal"] },
  { regla: /ESMALTE.*SINTETICO/, linea: "esmalte-sintetico", tamanos: ["gal"] },
];
function fotoFutura(n: string): string | undefined {
  return fotoDeTabla(n, FT, FUTURA_LINEAS, tamanoEnvase(n));
}

/** Simbi/Graffiti: Manto elástico de silicón (lata Protexio) en 1/4 pequeña y galón mediana. Lo demás, sin foto. */
const SB = "/productos/simbi/";
const SIMBI_LINEAS: LineaFoto[] = [{ regla: /MANTO ELASTICO/, linea: "manto-elastico", tamanos: ["cuarto", "gal"] }];
function fotoSimbi(n: string): string | undefined {
  return fotoDeTabla(n, SB, SIMBI_LINEAS, tamanoEnvase(n));
}

/**
 * Reinco: una lata por línea (fotos de persona B), 1/4 a 600 px, galón a 760 y tobo a 1000. Los que no tienen foto
 * propia llevan la más parecida según su descripción (pedido de persona B): el fondo epoxi la de fondo herrería, el
 * acabado martillado la del Oleum metalizado y el aditivo de dilución la del Solvente F. Primera regla que calce.
 */
const RC = "/productos/reinco/";
const REINCO_LINEAS: LineaFoto[] = [
  { regla: /CONVERTIDOR/, linea: "convertidor", tamanos: null }, // por mililitros, abajo
  { regla: /DUROLACK|PARQUET/, linea: "parquet", tamanos: ["cuarto", "gal"] },
  { regla: /REIP/, linea: "reiplast", tamanos: ["cuarto", "gal"] },
  { regla: /LACA NITRO/, linea: "laca-nitro", tamanos: ["cuarto", "gal"] },
  { regla: /SELLADOR NITRO/, linea: "sellador-nitro", tamanos: ["cuarto", "gal"] },
  { regla: /2 EN 1|FONDOX/, linea: "fondox", tamanos: ["cuarto", "gal"] },
  { regla: /\bFONDO\b/, linea: "fondo-herreria", tamanos: ["cuarto", "gal"] },
  { regla: /OLEUM|MARTILLADO/, linea: "oleum", tamanos: ["cuarto", "gal"] },
  { regla: /BASE AGUA|AQUA/, linea: "esmalte-aqua", tamanos: ["cuarto", "gal", "tobo"] },
  { regla: /SOLVENTE|ADITIVO/, linea: "solvente-f-cuarto", tamanos: null }, // solo vienen en 1/4 (el aditivo no lo dice en el nombre)
];
function fotoReinco(n: string): string | undefined {
  if (/CONVERTIDOR/.test(n)) return `${RC}${/500 ?ML/.test(n) ? "convertidor-500" : "convertidor-litro"}.webp`;
  // Saint escribe el galón también como "1 GL".
  const tam = tamanoEnvase(n) ?? (/\bGL\b/.test(n) ? "gal" : null);
  return fotoDeTabla(n, RC, REINCO_LINEAS, tam);
}

/** Accesorios de rodillo Cerdex: una foto por tipo, sin importar la medida. Cepillos y mango metálico, sin foto. */
const CERDEX_ACCESORIOS: [RegExp, string][] = [
  [/EXTENSION P\/RODILLO/, "extension-rodillo"],
  [/SET-?KIT RODILLO/, "kit-rodillo-bandeja"],
  [/FUNDA.*TEXTURIZAR/, "funda-texturizar"],
  [/FUNDA.*THERMO ?FUSION/, "funda-superficies-lisas"], // las de thermofusión son las de superficies lisas
];
function fotoCerdex(n: string): string | undefined {
  const medida = n.match(/BROCHA RUBI\s+(\d-\d\/\d|\d\/\d|\d)"/)?.[1];
  const archivo = (medida && BROCHA_RUBI[medida]) || CERDEX_ACCESORIOS.find(([regla]) => regla.test(n))?.[1];
  return archivo ? `${CX}${archivo}.webp` : undefined;
}

/**
 * Collet: Blanco Prestigio (tipo A) y Blanco Ocasión (tipo B) con su propio envase en galón o tobo. TODOS los demás
 * Collet llevan una foto genérica (pedido de persona B): los que empiezan por "Esmalte", la lata negra de esmalte; Deco Plus, la lata verde de Decorativa Plus; brocal y tráfico, la gris de Tráfico Brocal; cancha, la verde de Canchas deportivas; impermeabilizante, la vinotinto; Decosatín (blanca y azul, tipo A satinada) los satinados y los
 * tipo "A"/"AA"; BasicPlus (blanca y roja) el resto.
 */
const C = "/productos/collet-hd/";
const COLLET_CUARTO = new Set(["esmalte", "decoplus", "impermeabilizante", "decosatin"]);
const COLLET_TOBO: Record<string, string> = {
  prestigio: "prestigio-tobo-grande",
  ocasion: "ocasion-tobo-grande",
  decoplus: "decoplus-tobo",
  "trafico-brocal": "trafico-brocal-tobo",
  canchas: "canchas-tobo",
  decosatin: "decosatin-tobo",
};
function fotoCollet(n: string): string {
  // Línea (la lata que se ve). El fondo de herrería lleva la de esmalte (pedido de persona B).
  const linea = /PRESTIG/.test(n) ? "prestigio"
    : /OCASI/.test(n) ? "ocasion"
    : /^(COLLET )?ESMALTE|FONDO HERRER/.test(n) ? "esmalte"
    : /DECO ?PLUS/.test(n) ? "decoplus"
    : /BROCAL|TR[AÁ]FICO/.test(n) ? "trafico-brocal"
    : /CANCHA/.test(n) ? "canchas"
    : /IMPERMEABILIZ/.test(n) ? "impermeabilizante"
    : /SATIN|"A{1,2}"|TIPO A\b/.test(n) ? "decosatin"
    : "basicplus";
  // Tamaño en el recuadro (pedido de persona B): 1/4 la lata pequeña, galón mediana ("-gal"), tobo/paila/cuñete la
  // grande. Es la misma foto a otra escala, siempre completa; si la línea no tiene una versión, usa la del galón.
  if (/1\/4/.test(n) && COLLET_CUARTO.has(linea)) return `${C}${linea}-cuarto.webp`;
  if (/TOBO|CU[NÑ]ETE|PAILA|\bCNTE\b|\b[45] ?GAL/.test(n) && COLLET_TOBO[linea]) return `${C}${COLLET_TOBO[linea]}.webp`;
  return `${C}${linea}-gal.webp`;
}

/** Cómo se dividen las medidas en el selector: milímetros/pulgadas, encastre del dado, o una sección propia que da la
 * regla de cada producto ("Punta redonda", "Rosca fina NF", 'Diámetro 1/4"'…). */
type Seccion = "sistema" | "encastre" | "propia";

/**
 * Definición de cada grupo: título que se muestra, foto y cómo se ordenan sus medidas. `imagen: null`: sin foto (la
 * tarjeta muestra el ícono de la subcategoría). Cada foto es SOLO de su marca y tipo (pedido de persona B): la del dado
 * cromado, de los Acesa; las de los dados largos Stanley, una para el de estría y otra para el hexagonal; los demás dados van sin
 * foto hasta tener la suya.
 * `sinMarca`: la tarjeta no muestra marca (en Saint vienen "CHINO", "DADO CHINO" o vacía).
 */
type DefGrupo = {
  titulo: string;
  imagen: string | null;
  seccion: Seccion | null;
  sinMarca?: boolean;
  /** El nombre de cada medida lleva también su sección: 'Cuchara de albañil 8" punta redonda'. */
  seccionEnTitulo?: boolean;
};
const GRUPOS: Record<string, DefGrupo> = {
  "llave-combinada-acesa": { titulo: "Llave combinada Acesa", imagen: FOTO_LLAVE, seccion: "sistema" },
  "dado-acesa": { titulo: "Dado Acesa", imagen: FOTO_DADO, seccion: "encastre" },
  "dado-economico": { titulo: "Dado económico", imagen: null, seccion: "encastre", sinMarca: true },
  "dado-economico-largo": { titulo: "Dado largo económico", imagen: null, seccion: "encastre", sinMarca: true },
  "dado-magnetico-ferrezaga": { titulo: "Dado magnético Ferrezaga 45 mm", imagen: null, seccion: null },
  "dado-proto": { titulo: "Dado estándar Proto", imagen: null, seccion: "encastre" },
  "dado-largo-proto": { titulo: "Dado largo Proto", imagen: null, seccion: "encastre" },
  "dado-estria-corto-stanley": { titulo: "Dado de estría corto Stanley", imagen: null, seccion: "encastre" },
  "dado-estria-largo-stanley": { titulo: "Dado de estría largo Stanley", imagen: FOTO_DADO_LARGO_ESTRIA_STANLEY, seccion: "encastre" },
  "dado-hexagonal-corto-stanley": { titulo: "Dado hexagonal corto Stanley", imagen: null, seccion: "encastre" },
  "dado-hexagonal-largo-stanley": { titulo: "Dado hexagonal largo Stanley", imagen: FOTO_DADO_LARGO_STANLEY, seccion: "encastre" },
  "dado-encastre-3-4-stanley": { titulo: 'Dado Stanley de encastre 3/4"', imagen: null, seccion: null },
  "dado-punta-stanley": { titulo: "Dado de punta Stanley", imagen: null, seccion: "encastre" },
  "dado-torx-stanley": { titulo: "Dado torx Stanley", imagen: null, seccion: "encastre" },
  "dado-hexagonal-corto-promaker": { titulo: "Dado hexagonal corto Stanley Promaker", imagen: null, seccion: "encastre" },
  // Genéricos sin marca importante (lib/agrupacionesGenericas.ts): agrupados por medida, por ahora sin foto.
  ...GRUPOS_GENERICOS,
};

/** Prefijo de los ids de grupo (así nunca chocan con un código de Saint). */
export const PREFIJO_GRUPO = "grupo-";
export const esIdGrupo = (id: string) => id.startsWith(PREFIJO_GRUPO);

export type Variante = {
  /** Código de Saint de esta medida. */
  id: string;
  /** Lo que dice el botón: "10 mm", '9/16"', "T25". */
  etiqueta: string;
  /** Encabezado de su fila en el selector ('Encastre 1/2"', "Milímetros"); null si el grupo no se divide. */
  seccion: string | null;
  producto: Producto;
};

export type Grupo = {
  id: string;
  titulo: string;
  /** Tarjeta del grupo en la lista: precio = el más bajo, `variantes` = cuántas medidas. */
  tarjeta: Producto;
  variantes: Variante[];
};

// ---------- leer medidas de los nombres de Saint ----------

/** Encastre de un dado (1/4", 3/8", 1/2", 3/4"): la primera de esas fracciones en el nombre. */
const ENCASTRE = /(?<![\d/])(1\/4|3\/8|1\/2|3\/4)(?![\d/])"?/;
const ORDEN_ENCASTRE = ["1/4", "3/8", "1/2", "3/4"];

/** "15MM" → "15 mm"; "1.1/4" / "1 1/4" → '1-1/4"'; "9/16" → '9/16"'; "T-30S" → "T30 seguridad"; "E18" → "E18". */
export function leerMedida(texto: string): string | null {
  // "10,5 mm" → 10.5 (decimales con coma, como vienen en Saint).
  const t = texto.trim().toUpperCase().replace(/(\d),(\d)/g, "$1.$2");
  let m: RegExpMatchArray | null;
  const mm = (n: string) => `${String(Number(n)).replace(".", ",")} mm`;
  if ((m = t.match(/^T-?(\d+)(S?)\b/))) return `T${m[1]}${m[2] ? " seguridad" : ""}`;
  if ((m = t.match(/^E(\d+)\b/))) return `E${m[1]}`;
  if ((m = t.match(/^(\d+)[ .-](\d+\/\d+)/))) return `${m[1]}-${m[2]}"`;
  if ((m = t.match(/^(\d+\/\d+)/))) return `${m[1]}"`;
  if ((m = t.match(/^(\d+(?:\.\d+)?)\s*M{1,2}\b/))) return mm(m[1]);
  if ((m = t.match(/^(\d+(?:\.\d+)?)"/))) return `${Number(m[1])}"`; // pulgadas enteras: 10"
  if ((m = t.match(/^(\d+(?:\.\d+)?)(?![\d/])/))) return mm(m[1]);
  return null;
}

/** Valor para ordenar las medidas de menor a mayor (en mm; torx y hembra al final, por su número). */
export function valorMedida(etiqueta: string): number {
  let m: RegExpMatchArray | null;
  if ((m = etiqueta.match(/^(\d+(?:[.,]\d+)?) mm/))) return Number(m[1].replace(",", "."));
  if ((m = etiqueta.match(/^(\d+(?:\.\d+)?)"/))) return Number(m[1]) * 25.4;
  if ((m = etiqueta.match(/^(\d+)-(\d+)\/(\d+)"/))) return (Number(m[1]) + Number(m[2]) / Number(m[3])) * 25.4;
  if ((m = etiqueta.match(/^(\d+)\/(\d+)"/))) return (Number(m[1]) / Number(m[2])) * 25.4;
  if ((m = etiqueta.match(/^M(\d+) × (\d+(?:,\d+)?)/))) return Number(m[1]) + Number(m[2].replace(",", ".")) / 100; // machos M10 × 1,25
  if ((m = etiqueta.match(/^T(\d+)/))) return 1000 + Number(m[1]);
  if ((m = etiqueta.match(/^E(\d+)/))) return 2000 + Number(m[1]);
  return 9999;
}

/** Encastre + medida de un dado: lo que sigue al encastre ("1/2X17MM" → 1/2 y "17 mm"). */
function medidaDeDado(nombre: string): { encastre: string | null; medida: string | null } {
  const m = nombre.match(ENCASTRE);
  if (!m || m.index === undefined) return { encastre: null, medida: null };
  const resto = nombre.slice(m.index + m[0].length).replace(/^["\s]*[X-]?\s*/i, "");
  return { encastre: m[1], medida: leerMedida(resto) };
}

export type Clasificado = { grupo: string; etiqueta: string; encastre: string | null; seccion?: string; detalle?: string };

/** ¿A qué grupo va este producto y con qué medida? null: queda suelto. */
export function clasificar(nombre: string, marca: string | null = null): Clasificado | null {
  const n = nombre.toUpperCase().replace(/\s+/g, " ").trim();
  // Genéricos (mechas, rolineras, retenes, limas…): undefined = no es de esas familias.
  const generico = clasificarGenerico(n, marca, leerMedida);
  if (generico !== undefined) return generico;

  // Llaves combinadas Acesa (solo Acesa, a pedido de persona B).
  let m = n.match(/^ACESA LLAVE COMBINADA PROFESIONAL (.+)$/);
  if (m) {
    const etiqueta = leerMedida(m[1]);
    return etiqueta ? { grupo: "llave-combinada-acesa", etiqueta, encastre: null } : null;
  }

  // Dados magnéticos Ferrezaga: todos de 45 mm; la medida es la fracción del final.
  m = n.match(/^DADO MAGNETICO 45\s*MM X (\d+\/\d+)/);
  if (m) return { grupo: "dado-magnetico-ferrezaga", etiqueta: `${m[1]}"`, encastre: null };

  let grupo: string | null = null;
  if (/^ACESA DADO /.test(n)) grupo = "dado-acesa";
  else if (/^DADO ECONOMICO\/CHINO LARGO /.test(n)) grupo = "dado-economico-largo";
  else if (/^DADO ECONOMICO\/CHINO /.test(n)) grupo = "dado-economico";
  else if (/^PROTO DADOS? /.test(n)) grupo = /LARG/.test(n) ? "dado-largo-proto" : "dado-proto";
  else if (/^STANLEY\/PROMAKER DADO /.test(n)) grupo = "dado-hexagonal-corto-promaker";
  else if (/^STANLEY DADOS? /.test(n)) {
    const { encastre } = medidaDeDado(n);
    if (/TORX/.test(n)) grupo = "dado-torx-stanley";
    else if (/BUJIA/.test(n)) grupo = null; // uno solo: queda suelto
    // "P/HEXAG." = dado de punta hexagonal (Allen): va con los de punta.
    else if (/PUNTA|P\/HEXAG/.test(n)) grupo = "dado-punta-stanley";
    else if (/ESTRIA/.test(n) && /LARG/.test(n)) grupo = "dado-estria-largo-stanley";
    else if (encastre === "3/4") grupo = "dado-encastre-3-4-stanley";
    else if (/ESTRIA/.test(n)) grupo = "dado-estria-corto-stanley";
    else if (/LARG/.test(n)) grupo = "dado-hexagonal-largo-stanley";
    else if (/HEX|STANDARD/.test(n)) grupo = "dado-hexagonal-corto-stanley";
  }
  if (!grupo) return null;

  const { encastre, medida } = medidaDeDado(n);
  if (!medida) return null;
  const etiqueta = grupo === "dado-torx-stanley" && /HEMBRA/.test(n) ? `${medida} hembra` : medida;
  return { grupo, etiqueta, encastre };
}

const tituloSeccion = (seccion: Seccion | null, c: Clasificado): string | null => {
  if (seccion === "propia") return c.seccion ?? null;
  if (seccion === "encastre") return c.encastre ? `Encastre ${c.encastre}"` : null;
  if (seccion === "sistema") return c.etiqueta.endsWith(" mm") ? "Milímetros" : "Pulgadas";
  return null;
};
const ordenSeccion = (seccion: string | null) => {
  if (!seccion) return 0;
  if (seccion === "Milímetros") return 0;
  if (seccion === "Pulgadas") return 1;
  const i = ORDEN_ENCASTRE.findIndex((e) => seccion === `Encastre ${e}"`);
  if (i !== -1) return i;
  const j = ORDEN_SECCIONES.indexOf(seccion);
  if (j !== -1) return 10 + j;
  // 'Diámetro 1/4"', "Serie 471"…: por la medida o el número del final.
  const fin = seccion.split(" ").at(-1) ?? "";
  return 100 + (fin.includes("/") ? valorMedida(fin.endsWith('"') ? fin : `${fin}"`) : Number(fin) || 0);
};

/**
 * Agrupa una lista de productos de Saint. Devuelve:
 * - `productos`: la MISMA lista, pero cada producto de un grupo con nombre claro (`titulo`) y la foto del grupo, y los
 *   de FOTOS_SAINT con su foto (para el buscador, el carrito, favoritos y la cuenta).
 * - `listado`: para la lista de la categoría: cada grupo es una sola tarjeta, en el lugar de su primer producto.
 * - `grupos`: por id de grupo; `grupoDe`: de cada código, su grupo.
 */
export function agrupar(lista: Producto[]): {
  productos: Producto[];
  listado: Producto[];
  grupos: Map<string, Grupo>;
  grupoDe: Map<string, string>;
} {
  const clasificados = new Map<string, Clasificado>();
  const miembros = new Map<string, Producto[]>();
  for (const p of lista) {
    const c = clasificar(p.nombre, p.marca);
    if (!c) continue;
    clasificados.set(p.id, c);
    miembros.set(c.grupo, [...(miembros.get(c.grupo) ?? []), p]);
  }

  const grupos = new Map<string, Grupo>();
  const grupoDe = new Map<string, string>();
  const reemplazos = new Map<string, Producto>();
  for (const [clave, productos] of miembros) {
    if (productos.length < 2) continue;
    const def = GRUPOS[clave];
    const id = PREFIJO_GRUPO + clave;
    const variantes: Variante[] = productos
      .map((p) => {
        const c = clasificados.get(p.id)!;
        const seccion = tituloSeccion(def.seccion, c);
        // En el nombre de la medida va también el encastre del dado: 'Dado … 1/2" × 17 mm'.
        const detalle = c.detalle
          ? c.detalle
          : c.encastre && def.seccion === "encastre"
            ? `${c.encastre}" × ${c.etiqueta}`
            : def.seccionEnTitulo && seccion
              ? `${c.etiqueta} ${seccion.toLowerCase()}`
              : c.etiqueta;
        const producto: Producto = { ...p, titulo: `${def.titulo} ${detalle}`, imagen: def.imagen ?? p.imagen, grupo: id };
        reemplazos.set(p.id, producto);
        grupoDe.set(p.id, id);
        return { id: p.id, etiqueta: c.etiqueta, seccion, producto };
      })
      .sort(
        (a, b) =>
          ordenSeccion(a.seccion) - ordenSeccion(b.seccion) ||
          valorMedida(a.etiqueta) - valorMedida(b.etiqueta) ||
          a.etiqueta.localeCompare(b.etiqueta, "es", { numeric: true }),
      );
    // Dos medidas con el mismo nombre (pasa en Saint): se distinguen por su código.
    const repetidas = new Set<string>();
    const vistas = new Set<string>();
    for (const v of variantes) {
      const k = `${v.seccion}|${v.etiqueta}`;
      if (vistas.has(k)) repetidas.add(k);
      vistas.add(k);
    }
    for (const v of variantes) if (repetidas.has(`${v.seccion}|${v.etiqueta}`)) v.etiqueta = `${v.etiqueta} (${v.id})`;

    const marcas = new Set(productos.map((p) => p.marca));
    const primero = productos[0];
    const tarjeta: Producto = {
      id,
      nombre: def.titulo,
      titulo: def.titulo,
      marca: !def.sinMarca && marcas.size === 1 ? primero.marca : null,
      precio: Math.min(...productos.map((p) => p.precio)),
      ...(primero.tasa !== undefined ? { tasa: primero.tasa } : {}),
      imagen: def.imagen,
      categoriaSlug: primero.categoriaSlug,
      subcategoria: primero.subcategoria,
      variantes: variantes.length,
    };
    grupos.set(id, { id, titulo: def.titulo, tarjeta, variantes });
  }

  const productos = lista.map((p) => {
    const reemplazo = reemplazos.get(p.id);
    if (reemplazo) return reemplazo;
    // Después de las fotos por código y por nombre, las de Tornillería (lib/fotosTornilleria.ts) y la de referencia de
    // los GENERICO por su tipo (lib/fotosGenericas.ts).
    const foto =
      FOTOS_SAINT[p.id] ??
      fotoPorNombre(p.nombre, p.marca) ??
      fotoTornilleria(p.nombre, p.categoriaSlug) ??
      fotoCerrajeria(p.nombre, p.categoriaSlug) ??
      fotoConstruccion(p.nombre, p.categoriaSlug, p.descripcion) ??
      imagenConstruccionPorCodigo(p) ??
      imagenElectricidadPorCodigo(p) ??
      fotoGenerica(p.nombre, p.marca);
    return foto && !p.imagen ? { ...p, imagen: foto } : p;
  });

  const listado: Producto[] = [];
  const puestos = new Set<string>();
  for (const p of productos) {
    const g = grupoDe.get(p.id);
    if (!g) listado.push(p);
    else if (!puestos.has(g)) {
      puestos.add(g);
      listado.push(grupos.get(g)!.tarjeta);
    }
  }
  return { productos, listado, grupos, grupoDe };
}
