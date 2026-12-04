import { describe, expect, it } from "vitest";
import { AFICHES, aficheDe, elegirParaCarrusel, tamanoTitulo } from "@/lib/afiches-categoria";
import { categorias } from "@/lib/categorias";
import type { Producto } from "@/types/catalogo";

const p = (id: string, imagen: string | null, nombre = `PRODUCTO ${id}`, marca: string | null = null): Producto => ({
  id,
  nombre,
  marca,
  precio: 1,
  imagen,
  categoriaSlug: "cerrajeria",
  subcategoria: null,
});

describe("elegirParaCarrusel", () => {
  const lista = [
    p("A", "/a.webp"),
    p("B", null),
    p("C", "/c.webp", "AEROCLOSET SOPORTE 30 CM"),
    p("D", "/d.webp", "CANDADO 40 MM", "VISALOCK"),
    p("E", "/e.webp"),
    p("F", "/f.webp"),
  ];

  it("solo con foto y sin los excluidos (por comienzo del nombre, marca o código)", () => {
    const elegidos = elegirParaCarrusel(lista, { fijos: [], excluir: ["aerocloset", "Visalock", "f"] });
    expect(elegidos.map((x) => x.id).sort()).toEqual(["A", "E"]);
  });

  it("los fijos primero y en su orden; los que no tienen foto o no existen se saltan", () => {
    const elegidos = elegirParaCarrusel(lista, { fijos: ["E", "B", "ZZ", "A"], excluir: [] }, 20, () => 0);
    expect(elegidos.slice(0, 2).map((x) => x.id)).toEqual(["E", "A"]);
    expect(elegidos).toHaveLength(5);
    expect(new Set(elegidos.map((x) => x.id)).size).toBe(5);
  });

  it("corta en el límite y el azar cambia el orden del resto", () => {
    const muchos = Array.from({ length: 50 }, (_, i) => p(String(i), `/${i}.webp`));
    const uno = elegirParaCarrusel(muchos, { fijos: [], excluir: [] }, 20, () => 0.1);
    const otro = elegirParaCarrusel(muchos, { fijos: [], excluir: [] }, 20, () => 0.9);
    expect(uno).toHaveLength(20);
    expect(uno.map((x) => x.id)).not.toEqual(otro.map((x) => x.id));
  });
});

describe("afiches", () => {
  it("las 10 categorías tienen su afiche y una desconocida sale azul marino", () => {
    for (const c of categorias) expect(AFICHES[c.slug], c.slug).toBeDefined();
    expect(aficheDe("no-existe").fondo).toBe("var(--color-pico-azul)");
  });

  it("tamaño del título por letras", () => {
    expect(tamanoTitulo("Pinturas")).toBe(150);
    expect(tamanoTitulo("Hogar y jardín")).toBe(124);
    expect(tamanoTitulo("Seguridad industrial")).toBe(84);
  });
});
