import { formatearPrecio } from "@/lib/formato";

type Props = {
  valor: number; // USD
  tamano?: "normal" | "pequeno" | "grande";
  /** "logo" usa el rojo del rebranding (solo página de producto por ahora); "hereda" toma el color de lo que lo rodea (ej. dentro de un botón rojo). */
  tono?: "marca" | "logo" | "hereda";
  /** Si viene: los centavos (",94") van en un span con estas clases (ej. más pequeños, en la tarjeta de precio del producto). */
  centavos?: string;
  className?: string;
};

const tamanos = {
  pequeno: "text-sm",
  normal: "text-lg",
  grande: "text-2xl",
};

const tonos = {
  marca: "text-pico-rojo",
  logo: "text-logo-rojo",
  hereda: "",
};

/**
 * Todo precio del sitio se muestra con este componente. Desde el 2026-12-06 ("Patio de obra") en el rótulo:
 * Big Shoulders 800 (`font-rotulo`). Los precios en Bs siguen en IBM Plex Mono (PrecioBs, BloquePrecio…).
 */
export default function Precio({ valor, tamano = "normal", tono = "marca", centavos, className = "" }: Props) {
  const texto = formatearPrecio(valor);
  const coma = centavos ? texto.lastIndexOf(",") : -1;
  return (
    <span className={`font-rotulo font-extrabold tracking-[0.01em] whitespace-nowrap ${tonos[tono]} ${tamanos[tamano]} ${className}`}>
      {coma === -1 ? (
        texto
      ) : (
        <>
          {texto.slice(0, coma)}
          <span className={centavos}>{texto.slice(coma)}</span>
        </>
      )}
    </span>
  );
}
