import { PackageSearch } from "lucide-react";
import Boton from "@/components/ui/Boton";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";

/**
 * Se muestra cuando no llegó ningún producto (catálogo caído o vacío): la venta sigue por WhatsApp.
 * Sin botón de "reintentar": la portada se guarda unos minutos en caché y recargar mostraría lo mismo.
 */
export default function AvisoCatalogo() {
  return (
    <section
      role="status"
      className="flex flex-col items-center gap-3 rounded-[20px] bg-pico-blanco sombra-flota px-6 py-12 text-center motion-safe:animate-aparecer"
    >
      <span className="flex size-20 items-center justify-center rounded-chip bg-pico-azul-claro">
        <PackageSearch className="size-10 text-pico-azul" strokeWidth={1.5} aria-hidden />
      </span>
      <h2 className="text-xl font-bold text-pico-azul">No pudimos cargar los productos</h2>
      <p className="max-w-md text-sm text-gris-texto">
        El catálogo no está disponible en este momento; vuelve en unos minutos. Si lo necesitas ya, escríbenos por
        WhatsApp y armamos tu pedido contigo.
      </p>
      <Boton
        href={enlaceWhatsApp("¡Hola, El Pico! Quiero hacer un pedido.")}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2"
      >
        <LogoWhatsApp className="size-6" blanco />
        Pedir por WhatsApp
      </Boton>
    </section>
  );
}
