import { describe, expect, it } from "vitest";
import type { Producto } from "@/types/catalogo";
import { masVendidos, unoPorGrupo } from "../productos";
import { tePuedeInteresar } from "../interesar";

// "Lo más vendido" y "Te puede interesar" no repiten un producto en distintas medidas (2026-12-06).

const p = (id: string, extra: Partial<Producto> = {}): Producto => ({
  id,
  nombre: id,
  marca: null,
  precio: 1,
  imagen: null,
  categoriaSlug: "herramientas",
  subcategoria: null,
  ...extra,
});

const llave10 = p("L10", { grupo: "grupo-llave", ventas: 3 });
const llave12 = p("L12", { grupo: "grupo-llave", ventas: 9 });
const llave14 = p("L14", { grupo: "grupo-llave", ventas: 1 });
const martillo = p("M1", { ventas: 5 });
const pala = p("P1", { ventas: 2 });

describe("unoPorGrupo", () => {
  it("deja la primera medida de cada grupo y todos los sueltos, en su orden", () => {
    expect(unoPorGrupo([llave10, martillo, llave12, pala, llave14]).map((x) => x.id)).toEqual(["L10", "M1", "P1"]);
  });
});

describe("masVendidos", () => {
  it("muestra una sola medida por grupo: la que más se vende", () => {
    expect(masVendidos([llave10, llave12, llave14, martillo, pala], 10).map((x) => x.id)).toEqual(["L12", "M1", "P1"]);
  });
});

describe("tePuedeInteresar", () => {
  it("sin señales (cliente nuevo) tampoco repite medidas", () => {
    const ids = tePuedeInteresar({ productos: [llave10, llave12, llave14, martillo, pala], senales: [], limite: 10 }).map((x) => x.id);
    expect(ids.filter((id) => id.startsWith("L"))).toHaveLength(1);
  });
});
