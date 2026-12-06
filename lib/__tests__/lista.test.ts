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
    expect(pega).toMatchObject({ cantidad: 1 });
    expect(pega.palabras).toEqual(expect.arrayContaining(palabrasClave("pegamento")));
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
