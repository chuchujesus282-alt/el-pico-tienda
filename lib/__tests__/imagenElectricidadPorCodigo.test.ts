import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import catalogo from "../../datos/imagenesElectricidad.json";
import { imagenElectricidadPorCodigo as foto } from "../imagenElectricidadPorCodigo";

it("usa fotos disponibles solo para el producto correspondiente de Electricidad", () => {
  for (const [id, dato] of Object.entries(catalogo)) {
    const p = { ...dato, id, categoriaSlug: "electricidad" };
    expect(existsSync("public" + dato.imagen)).toBe(true);
    expect(foto({ ...p, nombre: " " + p.nombre.toLowerCase() })).toBe(dato.imagen);
    for (const campo of ["categoriaSlug", "id", "nombre", "marca", "descripcion"]) {
      expect(foto({ ...p, [campo]: "OTRO" })).toBeUndefined();
    }
  }
});
