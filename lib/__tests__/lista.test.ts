import { describe, expect, it } from "vitest";
import {
  armarLista,
  codificarPresupuesto,
  leerExtras,
  leerLinea,
  leerPresupuesto,
  MAXIMO_LINEAS,
  separarLista,
} from "@/lib/lista";
import { crearIndice } from "@/lib/recomendaciones/busqueda";
import { palabrasClave } from "@/lib/recomendaciones/normalizar";
import type { Producto } from "@/types/catalogo";
import muestraLista from "./datos/muestraLista.json";
import muestra from "./datos/muestraSaint.json";

const EJEMPLO = `10 sacos de cemento gris
3 cabillas de 1/2
1 galón pintura blanca
2 rollos manto
cinta para techo
pega para cerámica`;

describe("separarLista", () => {
  it("separa por líneas, punto y coma, viñetas y comas, sin romper los decimales", () => {
    expect(separarLista("- 10 sacos cemento\n• 2 rollos manto; 1 galón, pega 42,5kg\n\n3) cabilla")).toEqual([
      "10 sacos cemento",
      "2 rollos manto",
      "1 galón",
      "pega 42,5kg",
      "cabilla",
    ]);
  });

  it("como mucho 50 líneas", () => {
    expect(separarLista(Array.from({ length: 80 }, (_, i) => `clavo ${i}`).join("\n"))).toHaveLength(MAXIMO_LINEAS);
  });
});

describe("leerLinea", () => {
  it("el ejemplo del maestro de obra", () => {
    const [cemento, cabillas, pintura, manto, cinta, pega] = separarLista(EJEMPLO).map(leerLinea);
    expect(cemento).toMatchObject({ cantidad: 10, unidad: "saco", palabras: palabrasClave("cemento gris") });
    expect(cabillas).toMatchObject({ cantidad: 3, unidad: "cabilla", medidas: ["1/2"] });
    expect(cabillas.palabras).toEqual(expect.arrayContaining(palabrasClave("cabilla estriada")));
    expect(pintura).toMatchObject({ cantidad: 1, unidad: "galón", palabras: palabrasClave("caucho blanco") });
    expect(manto).toMatchObject({ cantidad: 2, unidad: "rollo", palabras: palabrasClave("manto") });
    expect(cinta).toMatchObject({ cantidad: 1, palabras: palabrasClave("cinta butilo") });
    expect(pega).toMatchObject({ cantidad: 1, palabras: palabrasClave("pego") });
  });

  it("cantidades en palabras y al final; sin cantidad es 1", () => {
    expect(leerLinea("dos galones de caucho").cantidad).toBe(2);
    expect(leerLinea("media docena de brochas").cantidad).toBe(6);
    expect(leerLinea("una docena de tornillos").cantidad).toBe(12);
    expect(leerLinea("cemento x 10").cantidad).toBe(10);
    expect(leerLinea("cemento gris").cantidad).toBe(1);
  });

  it("una medida al comienzo no es la cantidad", () => {
    expect(leerLinea("1/2 kilo de clavos")).toMatchObject({ cantidad: 1, unidad: "kilo" });
    expect(leerLinea('12mm cabilla').cantidad).toBe(1);
  });
});

describe("armarLista (con productos reales de Saint)", () => {
  const indice = crearIndice(muestra as Producto[]);

  it("cada línea queda encontrada, dudosa o no encontrada, con sus opciones", () => {
    const lista = armarLista(indice, EJEMPLO);
    expect(lista).toHaveLength(6);
    for (const linea of lista) {
      expect(["encontrado", "dudoso", "ninguno"]).toContain(linea.estado);
      if (linea.estado === "ninguno") expect(linea.opciones).toHaveLength(0);
      else expect(linea.opciones.length).toBeGreaterThan(0);
    }
  });

  it("una línea sin sentido no se encuentra", () => {
    expect(armarLista(indice, "zzqx wwvy")[0].estado).toBe("ninguno");
  });

  it("3 cabillas de 1/2: sin cabillas en la muestra, no ofrece barras roscadas de Tornillería", () => {
    expect(armarLista(indice, "3 cabillas de 1/2")[0].estado).toBe("ninguno");
  });
});

// Productos REALES del catálogo publicado (2026-12-08) que compiten por las líneas del ejemplo, con el mismo nombre,
// marca y categoría: ahí "10 sacos de cemento gris" se emparejaba con "Collet pintura brocal gris cemento tobo".
// Ojo: ese catálogo NO tiene saco de cemento gris (solo "Saco cemento blanco 20kg" y "Cemento gris por kilo").
describe("armarLista: la unidad pesa (productos reales del catálogo)", () => {
  const indice = crearIndice(muestraLista as Producto[]);
  const [cemento, cabillas, pintura, cinta, pega] = armarLista(
    indice,
    "10 sacos de cemento gris\n3 cabillas de 1/2\n1 galon pintura blanca\ncinta para techo\npega para ceramica",
  );
  const ids = (l: { opciones: Producto[] }) => l.opciones.map((p) => p.id);

  it("10 sacos de cemento gris: nunca el Collet de pintura; primero el saco de cemento y todo de Construcción", () => {
    expect(cemento.estado).not.toBe("encontrado"); // no hay saco de cemento gris: que el cliente elija
    expect(cemento.opciones[0].id).toBe("CONST0485"); // Saco cemento blanco 20kg
    expect(ids(cemento).slice(0, 3)).not.toContain("COLLET094");
    expect(cemento.opciones.slice(0, 3).every((p) => p.categoriaSlug === "construccion")).toBe(true);
  });

  it("3 cabillas de 1/2: la cabilla estriada de 1/2", () => {
    expect(cabillas).toMatchObject({ estado: "encontrado", cantidad: 3 });
    expect(cabillas.opciones[0].id).toBe("CONST0429");
  });

  it("1 galon pintura blanca: el caucho blanco en galón", () => {
    expect(pintura.estado).toBe("encontrado");
    expect(pintura.opciones[0].id).toBe("MNT1010");
  });

  it("cinta para techo: cintas de butilo", () => {
    // Aquí queda "dudoso" por poco solo porque la muestra no trae fotos (el desempate); en la tienda sale encontrado.
    expect(cinta.estado).not.toBe("ninguno");
    expect(cinta.opciones.slice(0, 3).every((p) => /BUTILO/.test(p.nombre))).toBe(true);
  });

  it("pega para ceramica: el pego, no la cola blanca ni las cerámicas", () => {
    expect(pega.estado).not.toBe("ninguno");
    expect(pega.opciones[0].nombre).toMatch(/PEGO/);
    expect(pega.opciones.slice(0, 3).every((p) => /PEGO/.test(p.nombre))).toBe(true);
  });

  it("un producto de otra categoría que DICE la unidad no se castiga (la pega amarilla en galón es de Construcción)", () => {
    const [pegaAmarilla] = armarLista(indice, "1 galon de pega amarilla");
    expect(pegaAmarilla.estado).toBe("encontrado");
    expect(pegaAmarilla.opciones[0].id).toBe("MNQ0038");
  });
});

describe("compartir", () => {
  it("códigos y cantidades ida y vuelta", () => {
    const items = [
      { id: "CEM01", cantidad: 10 },
      { id: "CAB-12", cantidad: 3 },
    ];
    expect(leerPresupuesto(codificarPresupuesto(items))).toEqual(items);
  });

  it("ignora lo que no tiene la forma correcta", () => {
    expect(leerPresupuesto("CEM01~10,<script>~2,MAL,X~0")).toEqual([{ id: "CEM01", cantidad: 10 }]);
    expect(leerPresupuesto(undefined)).toEqual([]);
    expect(leerExtras("pega|  |manto")).toEqual(["pega", "manto"]);
  });
});
