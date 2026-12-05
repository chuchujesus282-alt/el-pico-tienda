import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FormularioPedido from "@/components/finalizar-pedido/FormularioPedido";
import { getProducto } from "@/lib/catalogo";
import type { ItemCarrito } from "@/types/carrito";

// Finalizar pedido — responsable: persona B (rama `finalizar-pedido`).
// /finalizar-pedido                         → pedido con lo que hay en el carrito.
// /finalizar-pedido?producto=ID&cantidad=N  → "Comprar ahora": solo ese producto (no toca el carrito).

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

function primero(valor: string | string[] | undefined): string | undefined {
  return (Array.isArray(valor) ? valor[0] : valor)?.trim() || undefined;
}

export default async function PaginaFinalizarPedido({ searchParams }: PageProps<"/finalizar-pedido">) {
  const parametros = await searchParams;
  const id = primero(parametros.producto);

  let itemsDirectos: ItemCarrito[] | null = null;
  if (id) {
    const producto = await getProducto(id);
    if (!producto) notFound();
    const cantidad = Number.parseInt(primero(parametros.cantidad) ?? "", 10);
    itemsDirectos = [{ producto, cantidad: Number.isFinite(cantidad) ? Math.min(999, Math.max(1, cantidad)) : 1 }];
  }

  // La franja azul (con los pasos), las secciones y el resumen los arma FormularioPedido: los pasos dependen de lo
  // que el cliente va eligiendo.
  return (
    <div>
      <FormularioPedido
        itemsDirectos={itemsDirectos}
        volver={id ? { href: `/producto/${encodeURIComponent(id)}`, texto: "Volver al producto" } : { href: "/", texto: "Seguir comprando" }}
      />
    </div>
  );
}
