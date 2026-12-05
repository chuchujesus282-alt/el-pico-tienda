import { describe, expect, it } from "vitest";
import { hrefCategoria, leerEstado } from "@/components/categoria/rutas";
import { aPosicion, calcularFacetas, dePosicion, enRango, histogramaPrecios, nombreCorto, precioRedondo } from "@/lib/filtrosCategoria";
import type { Producto } from "@/types/catalogo";

const producto = (id: string, precio: number, marca: string | null): Producto => ({
  id,
  nombre: id,
  marca,
  precio,
  imagen: null,
  categoriaSlug: "herramientas",
  subcategoria: null,
});

describe("nombreCorto", () => {
  it("quita el nombre de la categoría del comienzo", () => {
    expect(nombreCorto("Herramientas manuales", ["Herramientas"])).toBe("Manuales");
    expect(nombreCorto("Herramientas de medición", ["Herramientas"])).toBe("De medición");
    // Singular o plural, con o sin acentos.
    expect(nombreCorto("Herramienta eléctrica", ["Herramientas"])).toBe("Eléctrica");
    expect(nombreCorto("Materiales de construccion", ["Construcción", "Materiales"])).toBe("De construccion");
  });
  it("deja el nombre si no empieza así o si no quedaría nada", () => {
    expect(nombreCorto("Brocas", ["Herramientas"])).toBe("Brocas");
    expect(nombreCorto("Herramientas", ["Herramientas"])).toBe("Herramientas");
  });
});

describe("precios", () => {
  it("rango con bordes incluidos", () => {
    expect(enRango(5, { min: 5, max: 50 })).toBe(true);
    expect(enRango(50.01, { min: 5, max: 50 })).toBe(false);
    expect(enRango(1, {})).toBe(true);
  });
  it("posición logarítmica de ida y vuelta", () => {
    expect(aPosicion(10, 1, 100)).toBeCloseTo(0.5);
    expect(dePosicion(0.5, 1, 100)).toBeCloseTo(10);
    expect(aPosicion(1000, 1, 100)).toBe(1);
  });
  it("redondea a montos que se leen bien", () => {
    expect(precioRedondo(0.374)).toBe(0.37);
    expect(precioRedondo(4.3)).toBe(4.5);
    expect(precioRedondo(18.4)).toBe(18);
    expect(precioRedondo(243)).toBe(245);
  });
  it("histograma: cada precio en una barra, el total no cambia", () => {
    const h = histogramaPrecios([1, 2, 5, 10, 50, 100], 4)!;
    expect(h.cantidades).toHaveLength(4);
    expect(h.limites).toHaveLength(5);
    expect(h.cantidades.reduce((a, b) => a + b, 0)).toBe(6);
    expect(h.limites[0]).toBe(1);
    expect(h.limites[4]).toBe(100);
    expect(histogramaPrecios([])).toBeNull();
  });
});

describe("calcularFacetas", () => {
  // Nivel 10 (con 11 debajo) y nivel 20.
  const productos = [producto("a", 3, "Truper"), producto("b", 8, "Truper"), producto("c", 30, "Bosch"), producto("d", 60, null)];
  const ancestros = [new Set([10, 11]), new Set([10]), new Set([20]), new Set([20])];
  const todo = () => true;

  it("sin filtros: cuenta todo", () => {
    const f = calcularFacetas({ productos, ancestros, enNivel: todo, conMarca: todo, conPrecio: todo, conTexto: todo });
    expect(f.totalCategoria).toBe(4);
    expect(f.porNivel).toEqual({ 10: 2, 11: 1, 20: 2 });
    expect(f.marcas).toEqual([
      { nombre: "Truper", cantidad: 2 },
      { nombre: "Bosch", cantidad: 1 },
    ]);
    expect(f.precios!.cantidades.reduce((a, b) => a + b, 0)).toBe(4);
  });

  it("cada sección cuenta sin su propio filtro", () => {
    const f = calcularFacetas({
      productos,
      ancestros,
      enNivel: (i) => ancestros[i].has(10),
      conMarca: (i) => productos[i].marca === "Truper",
      conPrecio: (i) => productos[i].precio <= 5,
      conTexto: todo,
    });
    // Niveles: con marca y precio, sin el nivel → solo "a".
    expect(f.totalCategoria).toBe(1);
    expect(f.porNivel).toEqual({ 10: 1, 11: 1 });
    // Marcas: con nivel y precio, sin la marca → solo "a" (Truper).
    expect(f.marcas).toEqual([{ nombre: "Truper", cantidad: 1 }]);
    // Precios: con nivel y marca, sin el precio → "a" y "b".
    expect(f.precios!.cantidades.reduce((a, b) => a + b, 0)).toBe(2);
  });
});

describe("rutas de la categoría", () => {
  it("lee varias marcas y el rango de precio", () => {
    const e = leerEstado({ marca: ["Truper", "Bosch", "Truper"], pmin: "5", pmax: "50", pagina: "2" });
    expect(e.marcas).toEqual(["Truper", "Bosch"]);
    expect(e.precioMin).toBe(5);
    expect(e.precioMax).toBe(50);
    expect(leerEstado({ pmin: "abc", pmax: "-3" })).toMatchObject({ precioMin: undefined, precioMax: undefined, marcas: [] });
  });
  it("arma la URL con todo y vuelve a la página 1", () => {
    const e = leerEstado({ marca: "Truper", pagina: "3" });
    expect(hrefCategoria("herramientas", e, { marcas: [...e.marcas, "Bosch"], precioMax: 5 })).toBe(
      "/categoria/herramientas?marca=Truper&marca=Bosch&pmax=5",
    );
  });
});
