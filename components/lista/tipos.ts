import type { Producto } from "@/types/catalogo";

/**
 * Una línea de "Pega tu lista" en la pantalla. `estado`:
 * - "encontrado": hay un producto elegido (`elegido`, índice en `opciones`);
 * - "dudoso": hay que elegir entre las opciones;
 * - "ninguno": no lo encontramos;
 * - "pregunta": el cliente eligió "Ninguna, pregúntale a la tienda".
 * Las dos últimas (y las dudosas sin elegir) no van al carrito: van como texto al WhatsApp ("También necesito: …").
 */
export type LineaLista = {
  clave: string;
  original: string;
  cantidad: number;
  estado: "encontrado" | "dudoso" | "ninguno" | "pregunta";
  opciones: Producto[];
  elegido: number | null;
};
