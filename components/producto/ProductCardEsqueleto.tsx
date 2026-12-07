import { Montanas } from "@/components/layout/Logo";

/**
 * Estado de carga con la misma forma que ProductCard (recuadro de la foto, marca, dos líneas de nombre y la fila de
 * precio + botón cuadrado), con el mismo brillo que cruza de los demás esqueletos (quieto con "reducir movimiento").
 */
export default function ProductCardEsqueleto() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] bg-pico-blanco sombra-flota" aria-hidden>
      <div className="m-2 flex aspect-square items-center justify-center rounded-2xl border border-borde-foto max-sm:aspect-auto max-sm:h-[108px]">
        <Montanas className="h-1/4 w-auto fill-pico-azul/10" />
      </div>
      <div className="flex flex-1 flex-col bg-gradient-to-b from-tinte-tornilleria to-tinte-tornilleria-fuerte px-3 pt-2 pb-3 sm:px-4 sm:pt-3 sm:pb-4">
        <div className="h-3 w-1/3 rounded-chip bg-gris-fondo" />
        <div className="mt-2 h-3.5 w-full rounded-chip bg-gris-fondo" />
        <div className="mt-1.5 h-3.5 w-2/3 rounded-chip bg-gris-fondo" />
        <div className="mt-auto flex items-end justify-between pt-3">
          <div className="h-5 w-16 rounded-chip bg-gris-fondo" />
          <div className="size-8 rounded-[10px] bg-gris-fondo sm:size-[46px] sm:rounded-[14px]" />
        </div>
      </div>
      <span className="absolute inset-y-0 -left-full w-full bg-gradient-to-r from-transparent via-pico-blanco/70 to-transparent motion-safe:animate-brillo" />
    </div>
  );
}
