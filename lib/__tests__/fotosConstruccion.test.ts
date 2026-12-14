import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARCHIVOS_CONSTRUCCION, fotoConstruccion } from "@/lib/fotosConstruccion";

const CARPETA = "public/productos/construccion";
const foto = (nombre: string, descripcion?: string) =>
  fotoConstruccion(nombre, "construccion", descripcion)?.replace("/productos/construccion/", "");

describe("fotoConstruccion", () => {
  it("cada regla apunta a un archivo que existe y no sobra ninguno", () => {
    for (const archivo of ARCHIVOS_CONSTRUCCION) {
      expect(existsSync(`${CARPETA}/${archivo}.webp`), archivo).toBe(true);
    }
    expect(readdirSync(CARPETA).sort()).toEqual(ARCHIVOS_CONSTRUCCION.map((a) => `${a}.webp`).sort());
  });

  it("las medidas de una misma pieza comparten foto", () => {
    expect(foto('NIPLE 1/2"X3" GALVANIZADO')).toBe("niple-galvanizado.webp");
    expect(foto('NIPLE 2"X 6" GALVANIZADO')).toBe("niple-galvanizado.webp");
    expect(foto("TEE LISA DE 25MM TERMOF", "DSC002")).toBe("tee-lisa-termof.webp");
    expect(foto("MACHIEMBRADO DE  POR MT2")).toBe("machihembrado-de-por-mt2.webp");
  });

  it("no confunde las variantes de un mismo producto", () => {
    expect(foto('NIPLE 1/2" CORRIDO GALVANIZADO')).toBe("niple-corrido-galvanizado.webp");
    expect(foto('CODO AGUAS NEGRAS 45° -  4"')).toBe("codo-aguas-negras-45.webp");
    expect(foto('CODO AGUAS NEGRAS 90° -  4"')).toBe("codo-aguas-negras-90.webp");
    expect(foto('CODO REFORZADO 2" AGUAS NEGRAS 45°')).toBe("codo-reforzado-aguas-negras-45.webp");
    expect(foto("KERACOLOR BLANCO POTE  2KG #100")).toBe("keracolor-blanco-100.webp");
    expect(foto("KERACOLOR BLANCO LUNA 103 POTE 2KG")).toBe("keracolor-blanco-luna-103.webp");
  });

  it("la descripción decide cuando el nombre es el mismo", () => {
    expect(foto('ANGULO DE ALUMINIO 1/2"X1/2"X6.00MTS', "BLANCO")).toBe("angulo-aluminio-blanco.webp");
    expect(foto('ANGULO DE ALUMINIO 1/2"X1/2"X6.00MTS', "NATURAL")).toBe("angulo-de-aluminio.webp");
    expect(foto("ANILLO LISO DE 20 MM", "DSB001A (LINEA AMARILLA DE GAS)")).toBe(
      "anillo-liso-linea-amarilla-de-gas.webp",
    );
    expect(foto("ANILLO LISO DE 20MM TERMOF", "DSB001")).toBe("anillo-liso-termof.webp");
  });

  it("si el color o el envase de la foto no es el del producto, va sin foto", () => {
    expect(foto("TANQUE 2200 LTS SUPER LIDER/JUMBO", "NEGRO")).toBeUndefined();
    expect(foto("TRICAL METRO MALLA 0.90 MOSQUITERO", "GRIS O NEGRO")).toBe("malla-mosquiter-f-v.webp");
    expect(foto("TRICAL METRO MALLA 0.90 MOSQUITERO", "AMARILLO")).toBeUndefined();
    expect(foto("SIKA SIKADUR 31 ADHESIVO 1KG")).toBe("sika-sikadur-31-adhesivo-1kg.webp");
    expect(foto("SIKA SIKADUR 31 ADHESIVO 2.5KG")).toBeUndefined();
  });

  it("los epóxicos van con el empaque cuyo código es el de Saint", () => {
    expect(foto("V-TECH EPOXICO 4 MINUTOS ACERO 56,8 GRS", "VT-140")).toBe("v-tech-rapid-steel-epoxy.webp");
    expect(foto("V-TECH MASILLA EPOXICA RAPID STEEL", "VT-138")).toBeUndefined();
    expect(foto("VERSACHEM EPOXICO ACERO PLAST.2 HRAS.JER", "47709/47909")).toBeUndefined();
  });

  it("el repuesto de goma no le presta su foto al cuplón completo", () => {
    expect(foto("REPUESTO GOMA TIPO L P/CUPLON 0,95", "S040-02")).toBe("repuesto-goma-cuplon.webp");
    expect(foto("CUPLON EN ALU.C/SEPARA D/GOMA 0,95", "S036-02")).toBeUndefined();
  });

  it("lee el nombre con espacios sobrantes, minúsculas, acentos y eñes", () => {
    expect(foto("  cemento  gris por kilo ")).toBe("cemento-gris-por-kilo.webp");
    expect(foto("ALFA RIMAX CASA PERRO PEQUEÑA")).toBe("alfa-rimax-casa-perro-pequena.webp");
  });

  it("solo aplica a Construcción: un nombre parecido en otra categoría no recibe foto", () => {
    expect(fotoConstruccion("CEMENTO GRIS POR KILO", "herramientas")).toBeUndefined();
  });
});
