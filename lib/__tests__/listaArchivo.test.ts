import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { decodificarXml, leerZip, textoDeDocx, textoDeXlsx, textoPlano } from "@/lib/listaArchivo/extraer";
import { lineasATexto, mensajeNoAceptado, tipoDeArchivo } from "@/lib/listaArchivo/reglas";
import { leerLinea } from "@/lib/lista";

/** Arma un zip (como los .xlsx y .docx) con archivos comprimidos con deflate. */
function zip(archivos: Record<string, string>): Buffer {
  const locales: Buffer[] = [];
  const centrales: Buffer[] = [];
  let desplazamiento = 0;
  for (const [nombre, contenido] of Object.entries(archivos)) {
    const datos = deflateRawSync(Buffer.from(contenido, "utf8"));
    const n = Buffer.from(nombre, "utf8");
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(datos.length, 18);
    local.writeUInt32LE(Buffer.byteLength(contenido), 22);
    local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(datos.length, 20);
    central.writeUInt32LE(Buffer.byteLength(contenido), 24);
    central.writeUInt16LE(n.length, 28);
    central.writeUInt32LE(desplazamiento, 42);
    locales.push(local, n, datos);
    centrales.push(central, n);
    desplazamiento += 30 + n.length + datos.length;
  }
  const directorio = Buffer.concat(centrales);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(Object.keys(archivos).length, 8);
  fin.writeUInt16LE(Object.keys(archivos).length, 10);
  fin.writeUInt32LE(directorio.length, 12);
  fin.writeUInt32LE(desplazamiento, 16);
  return Buffer.concat([...locales, directorio, fin]);
}

describe("leerZip", () => {
  it("lee solo los archivos pedidos", () => {
    const archivos = leerZip(zip({ "a.xml": "<a/>", "b.xml": "<b/>" }), (n) => n === "b.xml");
    expect([...archivos.entries()]).toEqual([["b.xml", "<b/>"]]);
  });
  it("falla si no es un zip", () => {
    expect(() => leerZip(Buffer.from("hola, esto no es un zip"), () => true)).toThrow();
  });
});

describe("decodificarXml", () => {
  it("entidades con nombre y numéricas", () => {
    expect(decodificarXml("Tubo 1/2&quot; &amp; codo &#233;&#xF1;")).toBe('Tubo 1/2" & codo éñ');
  });
});

describe("textoDeXlsx", () => {
  it("una línea por fila, celdas con tabulador, textos compartidos y en línea", () => {
    const libro = zip({
      "xl/sharedStrings.xml": "<sst><si><t>Cantidad</t></si><si><t>Descripción</t></si><si><r><t>Cemento </t></r><r><t>gris</t></r></si></sst>",
      "xl/worksheets/sheet1.xml":
        '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>' +
        '<row r="2"><c r="A2"><v>10</v></c><c r="B2" t="s"><v>2</v></c></row>' +
        '<row r="3"><c r="A3"><v>3</v></c><c r="B3" t="inlineStr"><is><t>Cabilla 1/2&quot;</t></is></c></row>' +
        '<row r="4"><c r="A4"/></row></sheetData></worksheet>',
    });
    expect(textoDeXlsx(libro)).toBe('Cantidad\tDescripción\n10\tCemento gris\n3\tCabilla 1/2"');
  });
});

describe("textoDeDocx", () => {
  it("párrafos y filas de tabla", () => {
    const documento = zip({
      "word/document.xml":
        '<w:document><w:body><w:p><w:r><w:t>Lista de la obra</w:t></w:r></w:p>' +
        '<w:p><w:r><w:t xml:space="preserve">10 sacos de </w:t></w:r><w:r><w:t>cemento</w:t></w:r></w:p>' +
        "<w:tbl><w:tr><w:tc><w:p><w:r><w:t>3</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>cabillas</w:t></w:r></w:p></w:tc></w:tr></w:tbl>" +
        "</w:body></w:document>",
    });
    expect(textoDeDocx(documento)).toBe("Lista de la obra\n10 sacos de cemento\n3\tcabillas");
  });
});

describe("textoPlano", () => {
  it("UTF-8 con BOM y Windows-1252 (Excel en español)", () => {
    expect(textoPlano(Buffer.from("﻿cemento;10\r\nmalla", "utf8"))).toBe("cemento;10\nmalla");
    expect(textoPlano(Buffer.from([0x63, 0x75, 0xf1, 0x65, 0x74, 0x65]))).toBe("cuñete");
  });
});

describe("tipoDeArchivo", () => {
  it("reconoce cada tipo", () => {
    expect(tipoDeArchivo("foto.jpg", "image/jpeg")).toBe("imagen");
    expect(tipoDeArchivo("lista.PDF", "")).toBe("pdf");
    expect(tipoDeArchivo("obra.xlsx", "")).toBe("xlsx");
    expect(tipoDeArchivo("obra.docx", "")).toBe("docx");
    expect(tipoDeArchivo("obra.csv", "")).toBe("texto");
    expect(tipoDeArchivo("obra.xls", "application/vnd.ms-excel")).toBeNull();
    expect(tipoDeArchivo("foto.heic", "image/heic")).toBeNull();
  });
  it("pide guardar los Office viejos en el formato nuevo", () => {
    expect(mensajeNoAceptado("obra.xls")).toContain(".xlsx");
    expect(mensajeNoAceptado("obra.doc")).toContain(".docx");
  });
});

describe("lineasATexto", () => {
  it("arma líneas que la búsqueda de la lista entiende", () => {
    const texto = lineasATexto([
      { cantidad: 10, unidad: "saco", producto: "cemento gris" },
      { cantidad: 3, unidad: "", producto: "cabilla 1/2" },
      { cantidad: 2.5, unidad: "Galón", producto: "pintura caucho, blanca" },
      { cantidad: 1, unidad: "kg", producto: "clavos 2\"" },
      { cantidad: 4, unidad: "saco", producto: "cemento 42,5 kg" },
      { cantidad: 0, unidad: "", producto: "  " },
    ]);
    expect(texto.split("\n")).toEqual([
      "10 saco cemento gris",
      "3 cabilla 1/2",
      "3 galón pintura caucho blanca",
      '1 clavos 2"',
      "4 saco cemento 42,5 kg",
    ]);
    const primera = leerLinea("10 saco cemento gris");
    expect(primera.cantidad).toBe(10);
    expect(primera.unidad).toBe("saco");
  });
});
