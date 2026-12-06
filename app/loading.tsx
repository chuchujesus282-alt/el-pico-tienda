import ProductCardEsqueleto from "@/components/producto/ProductCardEsqueleto";
import Contenedor from "@/components/ui/Contenedor";

/**
 * Estado "cargando" de las páginas que no tienen uno propio (el inicio, el buscador, la cuenta): sale en el mismo toque
 * mientras el servidor arma la página. Categoría, producto y calculadoras tienen el suyo.
 * Desde el 2026-12-06 la fila de productos son tarjetas esqueleto (ProductCardEsqueleto: la forma de ProductCard, gris
 * con un brillo suave que cruza; quietas con "reducir movimiento"), no bloques grises.
 */
export default function Cargando() {
  return (
    <Contenedor className="pt-4 pb-10 md:pt-6">
      <div className="space-y-6" aria-hidden>
        <div className="relative h-44 overflow-hidden rounded-banner bg-gris-borde md:h-72">
          <span className="absolute inset-y-0 -left-full w-full bg-gradient-to-r from-transparent via-pico-blanco/50 to-transparent motion-safe:animate-brillo" />
        </div>
        <div className="h-6 w-56 rounded bg-gris-borde" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={`${i > 1 ? "hidden sm:block" : ""} ${i > 2 ? "sm:hidden lg:block" : ""}`}>
              <ProductCardEsqueleto />
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        Cargando…
      </p>
    </Contenedor>
  );
}
