import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import { formatearBs } from "@/lib/formato";
import type { Producto } from "@/types/catalogo";

const tasaVE = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Tarjeta de precio de la página de producto (rediseño del 2026-12-05): blanca, filo rojo a la izquierda, partida en
 * dos. A la izquierda "PRECIO" y el precio en $ grande en rojo (centavos más pequeños); a la derecha, tras una línea
 * fina, "EN BOLÍVARES", el monto en Bs (el de Saint, con IVA) y "Tasa BCV … · IVA incluido". Lo usan la página
 * (producto suelto) y CompraConVariantes (cambia con la medida elegida).
 */
export default function BloquePrecio({ producto }: { producto: Producto }) {
  const conBs = producto.precioBs !== undefined && producto.tasa !== undefined;
  const etiqueta = `${plexMono.className} block text-[10px] max-md:text-[11px] font-medium tracking-[0.14em] text-gris-azulado uppercase`;
  return (
    <div className="mt-5 flex items-center justify-between gap-4 rounded-[20px] border-l-[5px] border-pico-rojo bg-pico-blanco px-5 py-4 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_6%,transparent)] md:px-[22px] md:py-[18px]">
      <div className="min-w-0">
        <span className={etiqueta}>Precio</span>
        <p className="mt-1">
          <Precio
            valor={producto.precio}
            centavos="text-[24px] md:text-[32px]"
            className="block text-[40px]! leading-none tracking-[-0.02em] tabular-nums md:text-[56px]!"
          />
        </p>
      </div>
      {conBs && (
        <div className="shrink-0 border-l border-gris-borde/70 pl-4 text-right md:pl-[22px]">
          <span className={etiqueta}>En bolívares</span>
          <b className="mt-1.5 block text-lg text-pico-azul tabular-nums md:text-[22px]">{formatearBs(producto.precioBs!)}</b>
          <span className={`${plexMono.className} mt-1 block text-[10.5px] max-md:text-[11px] text-gris-azulado`}>
            Tasa BCV {tasaVE.format(producto.tasa!)} · IVA incluido
          </span>
        </div>
      )}
    </div>
  );
}
