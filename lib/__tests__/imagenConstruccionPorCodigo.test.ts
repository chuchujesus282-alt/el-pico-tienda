import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import catalogo from "../../datos/imagenesConstruccion.json";
import { imagenConstruccionPorCodigo as foto } from "../imagenConstruccionPorCodigo";

const producto = { ...catalogo.GN16203, id: "GN16203", categoriaSlug: "construccion" };

it("conserva la etiqueta solo para el mismo modelo de Saint", () => {
  expect(foto({ ...producto, nombre: " " + producto.nombre.toLowerCase() })).toBe(producto.imagen);
  for (const cambio of [{ marca: null }, { descripcion: "79111" }, { nombre: "Otro" },
    { categoriaSlug: "otro" }, { id: "constructor" }]) {
    expect(foto({ ...producto, ...cambio })).toBeUndefined();
  }
});

it("comprueba los archivos y reserva las imágenes genéricas para productos sin marca", () => {
  for (const [id, dato] of Object.entries(catalogo)) {
    expect(foto({ id, ...dato, categoriaSlug: "construccion" })).toBe(dato.imagen);
    expect(existsSync("public" + dato.imagen)).toBe(true);
    if (dato.imagen.includes("/ref-")) expect(dato.marca).toBe("GENERICO");
  }
});
