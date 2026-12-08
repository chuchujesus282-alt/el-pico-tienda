// Sinónimos de "Pega tu lista" (/lista): cómo escribe el maestro de obra → cómo se llama en el catálogo.
// Se aplican a cada línea ANTES de buscar, palabra o frase completa (sin importar mayúsculas ni acentos; el plural con
// "s" o "es" también cuenta). EDITABLE: agrega una línea { de: [...], a: "..." } y listo; corre `npm test` después.
//
// Ojo: esto es solo para la lista. Los sinónimos de TODO el buscador están en datos/sinonimos.json.
// Las líneas que la tienda no encuentra quedan en el registro de búsquedas (evento "busqueda" con 0 resultados):
// revísalas en docs/eventos.md para saber qué sinónimo falta.

export type SinonimoLista = { de: string[]; a: string };

export const SINONIMOS_LISTA: SinonimoLista[] = [
  // Frases primero: "cinta para techo" antes que "cinta".
  { de: ["cinta para techo", "cinta de techo", "cinta asfaltica"], a: "cinta butilo" },
  // La pega de cerámica en el catálogo es "PEGO" ("Saco pego gris", "Pego blanco Montelupo"); "pegamento" es la cola.
  { de: ["pega para ceramica", "pego para ceramica", "pega de ceramica", "pego de ceramica", "pegamento para ceramica"], a: "pego" },
  // Ojo: "pego" NO va aquí (lo convertiría en "pegamento" y dejaría de encontrar el pego).
  { de: ["pega"], a: "pegamento" },
  { de: ["cabilla"], a: "cabilla estriada" },
  { de: ["pintura"], a: "caucho" },
  { de: ["tubo"], a: "tuberia" },
  { de: ["bloque de arcilla", "bloque arcilla"], a: "bloque arcilla" },
  { de: ["teipe", "tirro"], a: "teipe" },
  // El catálogo dice el color en masculino ("caucho blanco"): "pintura blanca" también debe encontrarlo.
  { de: ["blanca"], a: "blanco" },
  { de: ["negra"], a: "negro" },
  { de: ["roja"], a: "rojo" },
  { de: ["amarilla"], a: "amarillo" },
];
