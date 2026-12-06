import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import AccesosContacto from "@/components/contacto/AccesosContacto";
import PanelContacto from "@/components/contacto/PanelContacto";
import Boton from "@/components/ui/Boton";
import Contenedor from "@/components/ui/Contenedor";
import EncabezadoPagina from "@/components/ui/EncabezadoPagina";
import { CONTACTO, enlaceLlamada } from "@/lib/tienda";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import IconoTelefono from "@/components/icons/pico/IconoTelefono";
import IconoMensaje from "@/components/icons/pico/IconoMensaje";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import IconoCorreo from "@/components/icons/pico/IconoCorreo";

// Contacto — responsable: persona A (rama `contacto`). Correo y teléfonos se cambian en lib/tienda.ts (CONTACTO).

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos por WhatsApp, llámanos o envíanos un correo. Te ayudamos a encontrar lo que necesitas.",
};

/** Una fila de la tarjeta: ícono, para qué sirve y el dato (o "Muy pronto" si aún no está). */
function Fila({ icono, titulo, detalle, children }: { icono: ReactNode; titulo: string; detalle: string; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 border-b border-gris-borde px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between md:px-6">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-chip bg-pico-azul-claro text-pico-rojo">{icono}</span>
        <div>
          <h2 className="text-base font-bold text-pico-azul">{titulo}</h2>
          <p className="text-sm text-gris-texto">{detalle}</p>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 pl-15 sm:items-end sm:pl-0">{children}</div>
    </li>
  );
}

function MuyPronto() {
  return <span className="text-sm text-gris-texto italic">Muy pronto</span>;
}

/** Enlace del dato (número o correo): grande, azul y fácil de tocar en el teléfono. */
function Dato({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="text-base font-bold text-texto hover:text-pico-azul hover:underline">
      {children}
    </a>
  );
}

/** El mismo enlace de WhatsApp en el panel de arriba y en la fila de la lista. */
const WHATSAPP = enlaceWhatsApp("¡Hola, El Pico! Tengo una pregunta.");

export default function PaginaContacto() {
  const { correo, telefonos } = CONTACTO;

  return (
    <>
      <EncabezadoPagina
        titulo="Contacto"
        descripcion="¿Tienes una duda o quieres saber si tenemos un producto? Escríbenos, llámanos o envíanos un correo."
        ruta={[{ texto: "Contacto" }]}
        icono={IconoTelefono}
      />
      <Contenedor className="space-y-8 py-6 md:space-y-10 md:py-10">
        {/* Panel principal y accesos rápidos, encima de la lista de siempre. Todo al mismo ancho que el encabezado
            (alineado con su título); dos columnas iguales y los accesos llenan el alto del panel. En el teléfono, uno
            debajo del otro. */}
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <PanelContacto whatsapp={WHATSAPP} />
          <AccesosContacto />
        </div>

        <div className="space-y-6">
          <ul className="overflow-hidden rounded-[20px] bg-pico-blanco sombra-flota">
            <Fila
              icono={<IconoMensaje className="size-6" />}
              titulo="WhatsApp"
              detalle="La forma más rápida. Te respondemos en horario de tienda."
            >
              <Boton href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                <LogoWhatsApp className="size-5" blanco />
                Escríbenos
              </Boton>
            </Fila>

            <Fila
              icono={<IconoTelefono className="size-6" />}
              titulo={telefonos.length > 1 ? "Teléfonos" : "Teléfono"}
              detalle="Llámanos en horario de tienda."
            >
              {telefonos.length > 0 ? (
                telefonos.map((t) => (
                  <span key={t.numero} className="flex items-baseline gap-2 sm:justify-end">
                    {telefonos.length > 1 && <span className="text-[13px] text-gris-texto">{t.etiqueta}</span>}
                    <Dato href={enlaceLlamada(t.numero)}>{t.numero}</Dato>
                  </span>
                ))
              ) : (
                <MuyPronto />
              )}
            </Fila>

            <Fila
              icono={<IconoCorreo className="size-6" />}
              titulo="Correo"
              detalle="Para cotizaciones, facturas o pedidos grandes."
            >
              {correo ? <Dato href={`mailto:${correo}`}>{correo}</Dato> : <MuyPronto />}
            </Fila>
          </ul>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/horario" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-pico-rojo hover:underline">
              <Clock className="size-4" aria-hidden />
              Ver el horario
              <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/ubicanos" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-pico-rojo hover:underline">
              <MapPin className="size-4" aria-hidden />
              ¿Cómo llegar? Ver la ubicación
              <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </Contenedor>
    </>
  );
}
