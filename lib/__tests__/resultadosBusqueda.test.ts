import { describe, expect, it } from "vitest";
import {
  contarPorCategoria,
  filtrarYOrdenar,
  leerOrdenBusqueda,
  nivelCoincidencia,
  ordenarPorCoincidencia,
} from "@/lib/resultadosBusqueda";

describe("nivelCoincidencia", () => {
  it("empieza con lo buscado (sin importar acentos ni mayúsculas)", () => {
    expect(nivelCoincidencia("Martillo de uña 16 oz", "martillo")).toBe(0);
    expect(nivelCoincidencia("Válvula de bola 1/2", "valvula")).toBe(0);
  });
  it("lo tiene como palabra completa", () => {
    expect(nivelCoincidencia("Mango para martillo", "martillo")).toBe(1);
  });
  it("lo demás (parte de otra palabra o no aparece)", () => {
    expect(nivelCoincidencia("Martillos percutores", "martillo")).toBe(2);
    expect(nivelCoincidencia("Mazo de goma", "martillo")).toBe(2);
  });
});

describe("ordenarPorCoincidencia", () => {
  it("primero los que empiezan, luego palabra completa, luego el resto; estable dentro de cada grupo", () => {
    const nombres = ["Mazo de goma", "Mango para martillo", "Martillo B", "Martillo A", "Cabo de martillo"];
    expect(ordenarPorCoincidencia(nombres, "martillo", (n) => n)).toEqual([
      "Martillo B",
      "Martillo A",
      "Mango para martillo",
      "Cabo de martillo",
      "Mazo de goma",
    ]);
  });
});

describe("contar, filtrar y ordenar", () => {
  const productos = [
    { categoriaSlug: "herramientas", precio: 10 },
    { categoriaSlug: "pinturas", precio: 5 },
    { categoriaSlug: "herramientas", precio: 2 },
  ];
  it("cuenta por categoría, de mayor a menor", () => {
    expect(contarPorCategoria(productos)).toEqual([
      { slug: "herramientas", cantidad: 2 },
      { slug: "pinturas", cantidad: 1 },
    ]);
  });
  it("filtra por categoría y ordena por precio", () => {
    expect(filtrarYOrdenar(productos, { categoria: "herramientas", orden: "precio-asc" }).map((p) => p.precio)).toEqual([2, 10]);
    expect(filtrarYOrdenar(productos, { orden: "precio-desc" }).map((p) => p.precio)).toEqual([10, 5, 2]);
    expect(filtrarYOrdenar(productos, { orden: "relevancia" })).toEqual(productos);
  });
  it("orden desconocido = relevancia", () => {
    expect(leerOrdenBusqueda("nombre")).toBe("relevancia");
    expect(leerOrdenBusqueda("precio-asc")).toBe("precio-asc");
  });
});
