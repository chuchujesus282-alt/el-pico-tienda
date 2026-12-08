"use client";

import { useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, Layers, MapPin, MapPinPlus, ShoppingCart } from "lucide-react";
import { RUTA_CALCULADORAS } from "@/components/calculadoras/rutas";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { useDirecciones } from "@/components/direcciones/almacenDirecciones";
import { useMinuto } from "@/components/horario/useMinuto";
import { IconoCandado, IconoPin, IconoReloj } from "@/components/icons/IconosPico";
import CheckDibujado from "@/components/icons/pico/CheckDibujado";
import IconoCalculadora from "@/components/icons/pico/IconoCalculadora";
import { formatearTasa, useTasaBCV } from "@/components/layout/TasaBCV";
import { usePedidoEnCuenta } from "@/components/pedidos/usePedidoEnCuenta";
import ImagenProducto from "@/components/producto/ImagenProducto";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import EncabezadoPagina from "@/components/ui/EncabezadoPagina";
import Contenedor from "@/components/ui/Contenedor";
import Precio from "@/components/ui/Precio";
import PrecioAnimado from "@/components/ui/PrecioAnimado";
import { descripcionProducto, formatearBs, tituloProducto } from "@/lib/formato";
import { jornadaHoy } from "@/lib/jornada";
import { registrarSenales } from "@/lib/recomendaciones/almacenPerfil";
import { direccionCorta, TIENDA } from "@/lib/tienda";
import { enlaceWhatsApp, totalCarrito } from "@/lib/whatsapp";
import type { ItemCarrito } from "@/types/carrito";
import { LOGOS_PAGO, LOGOS_RETIRO, LogoWhatsApp } from "./LogosPedido";
import Opcion from "./Opcion";
import {
  armarMensajeFinal,
  type FormaRetiro,
  FORMAS_RETIRO,
  METODOS_COMBINABLES,
  type MetodoPago,
} from "./pedido";

type Props = {
  /** "Comprar ahora": solo ese producto. Sin esto, el pedido es el carrito. */
  itemsDirectos: ItemCarrito[] | null;
  /** "← Seguir comprando" (o "Volver al producto" en "Comprar ahora"). */
  volver: { href: string; texto: string };
};

// Lo que se VE en cada opción (rediseño del 2026-12-05). Las etiquetas de pedido.ts no cambian: son las del mensaje de
// WhatsApp y del resumen.
const TEXTOS_RETIRO: Record<FormaRetiro, { titulo: string; detalle: string }> = {
  pickup: { titulo: "Retiro en tienda", detalle: "Lo retiras en la tienda" },
  delivery: { titulo: "Delivery", detalle: "Te lo llevamos a tu dirección" },
  flete: { titulo: "Flete", detalle: "Pedidos grandes o materiales pesados" },
};
const TEXTOS_PAGO: Record<MetodoPago, { titulo: string; detalle?: string }> = {
  divisas: { titulo: "Divisas", detalle: "Efectivo en dólares" },
  "pago-movil": { titulo: "Pago móvil", detalle: "En bolívares a tasa BCV" },
  transferencia: { titulo: "Transferencia", detalle: "Bancaria en bolívares" },
  zelle: { titulo: "Zelle" },
  usdt: { titulo: "USDT", detalle: "Binance o billetera" },
  cashea: { titulo: "Cashea", detalle: "Paga en cuotas" },
  combinado: { titulo: "Pago combinado", detalle: "Divide el total entre dos o más métodos" },
};
/** Los métodos de pago en orden, en una sola cuadrícula (sin "Pago combinado", que va a lo ancho debajo). */
const METODOS_PAGO: MetodoPago[] = ["divisas", "pago-movil", "transferencia", "zelle", "usdt", "cashea"];
/** Métodos en bolívares: con ellos se muestra el monto en Bs a la tasa BCV. */
const EN_BOLIVARES: MetodoPago[] = ["pago-movil", "transferencia"];

const sinSuscripcion = () => () => {};

/** Los 3 pasos en una cápsula blanca con borde (en la franja clara del encabezado): hecho en verde con ✓, el actual en rojo, pendiente en gris. */
function Pasos({ estados }: { estados: [boolean, boolean, boolean] }) {
  const nombres = ["Recibir", "Pagar", "Enviar"];
  const actual = estados.findIndex((e) => !e);
  return (
    <ol
      className="flex items-center gap-2.5 rounded-[12px] border border-campo-borde bg-pico-blanco px-3.5 py-2.5 whitespace-nowrap print:hidden"
      aria-label="Avance del pedido"
    >
      {nombres.map((nombre, i) => {
        const hecho = estados[i];
        const esActual = i === actual;
        return (
          <li key={nombre} className="flex items-center gap-2.5">
            {i > 0 && <span className={`h-0.5 w-6 rounded-full sm:w-8 ${estados[i - 1] ? "bg-estado-abierto-claro" : "bg-campo-borde"}`} aria-hidden />}
            <span className={`flex items-center gap-2 text-[13.5px] font-semibold ${hecho || esActual ? "text-pico-azul" : "text-gris-azulado"}`}>
              <i
                className={`${plexMono.className} grid size-[26px] place-items-center rounded-full border-[1.5px] text-xs not-italic ${
                  hecho
                    ? "border-estado-abierto-claro bg-estado-abierto-claro text-pico-blanco"
                    : esActual
                      ? "border-pico-rojo bg-pico-rojo text-pico-blanco"
                      : "border-campo-borde text-gris-azulado"
                }`}
              >
                {hecho ? <CheckDibujado className="size-3" grosor={3.4} /> : i + 1}
              </i>
              {nombre}
              <span className="sr-only">{hecho ? "(listo)" : esActual ? "(ahora)" : "(pendiente)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Tarjeta blanca de cada sección, con el número en rojo claro dentro de un cuadrito azul. */
function Seccion({ numero, titulo, extra, children }: { numero: number; titulo: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <fieldset
      className="rounded-[20px] bg-pico-blanco px-4 pt-5 pb-5 sombra-flota motion-safe:animate-aparecer md:px-6 md:pb-6"
      style={{ animationDelay: `${numero * 80}ms` }}
    >
      <legend className="sr-only">{titulo}</legend>
      <div className="mb-4 flex flex-wrap items-center gap-3" aria-hidden>
        <span className={`${plexMono.className} grid size-[30px] place-items-center rounded-[10px] bg-pico-azul text-sm font-semibold text-rojo-claro`}>
          {numero}
        </span>
        <h2 className="text-[21px] font-bold text-pico-azul">{titulo}</h2>
        {extra}
      </div>
      {children}
    </fieldset>
  );
}

/** Retiro en tienda: la dirección y la próxima apertura o cierre (al minuto), "Ver mapa". */
function DatosTienda() {
  const ahora = useMinuto();
  const jornada = ahora ? jornadaHoy(ahora) : null;
  const cambio = jornada ? jornada.cambio.charAt(0).toUpperCase() + jornada.cambio.slice(1) : null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-7 gap-y-3 rounded-[12px] border border-dashed border-campo-borde bg-campo px-4 py-3.5 motion-safe:animate-aparecer">
      <div className="flex items-center gap-2.5">
        <IconoPin className="size-[18px] shrink-0" />
        <span>
          <b className="block text-[13.5px] text-pico-azul">{TIENDA.nombre}</b>
          <small className="block text-xs text-gris-azulado">{direccionCorta()}</small>
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <IconoReloj className="size-[18px] shrink-0" />
        <span>
          <b className="block text-[13.5px] text-pico-azul">{cambio ?? "Horario de la tienda"}</b>
          <Link href="/horario" className="area-tactil block text-xs text-gris-azulado hover:underline">
            Ver horario completo
          </Link>
        </span>
      </div>
      <Link href="/ubicanos" className="area-tactil text-[13px] font-semibold text-tinte-pinturas-texto hover:underline sm:ml-auto">
        Ver mapa →
      </Link>
    </div>
  );
}

/** Pantalla de cierre: forma de retiro + método de pago → mensaje armado por WhatsApp. */
export default function FormularioPedido({ itemsDirectos, volver }: Props) {
  const carrito = useCarrito();
  // Direcciones guardadas por el cliente (Mis direcciones). La elegida en el header viene marcada;
  // aquí se puede cambiar, y la de aquí es la que va en el mensaje de WhatsApp.
  const { direcciones, elegida } = useDirecciones();
  // El carrito vive en el navegador: hasta montar no se sabe si está vacío.
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);
  const { tasa } = useTasaBCV();

  const [retiro, setRetiro] = useState<FormaRetiro | null>(null);
  const [direccionId, setDireccionId] = useState<string | null>(null);
  const [pago, setPago] = useState<MetodoPago | null>(null);
  const [combinados, setCombinados] = useState<MetodoPago[]>([]);
  // Datos (persona A, components/pedidos/): al enviar guarda el pedido en la cuenta y registra el evento; WhatsApp se
  // abre igual. Antes, confirma con Saint el precio actual de cada producto: `items` ya viene con el precio de hoy y sin
  // lo que no está a la venta; `aviso` dice qué cambió; mientras `confirmando`, el botón espera.
  const { alEnviar, ventana, bloqueado, items, confirmando, preciosPorConfirmar, aviso } = usePedidoEnCuenta({
    conCarrito: !itemsDirectos,
    items: itemsDirectos ?? carrito.items,
  });
  const unidades = items.reduce((suma, i) => suma + i.cantidad, 0);
  const necesitaDireccion = retiro === "delivery" || retiro === "flete";
  const direccion = direcciones.find((d) => d.id === (direccionId ?? elegida?.id)) ?? null;
  // Al agregar una dirección desde aquí, se vuelve a este mismo pedido.
  const volverAqui = itemsDirectos
    ? `/finalizar-pedido?producto=${encodeURIComponent(itemsDirectos[0].producto.id)}&cantidad=${itemsDirectos[0].cantidad}`
    : "/finalizar-pedido";
  const enlaceAgregar = `/mis-direcciones/nueva?volver=${encodeURIComponent(volverAqui)}`;

  const retiroListo = !!retiro && (!necesitaDireccion || !!direccion);
  const pagoListo = !!pago && (pago !== "combinado" || combinados.length >= 2);
  const listo = retiroListo && pagoListo && items.length > 0 && !confirmando;

  const faltantes = [
    !retiro && "elige cómo retiras",
    necesitaDireccion && !direccion && "elige la dirección de entrega",
    !pago && "elige el método de pago",
    pago === "combinado" && combinados.length < 2 && "marca al menos dos métodos para el pago combinado",
  ].filter((f): f is string => !!f);
  // Con todo elegido, el botón espera la confirmación de precios (normalmente un par de segundos).
  if (faltantes.length === 0 && confirmando) faltantes.push("confirmando precios…");

  const alternarCombinado = (valor: MetodoPago) =>
    setCombinados((actuales) =>
      actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor],
    );

  const encabezado = (
    <EncabezadoPagina
      titulo="Finalizar pedido"
      descripcion="Elige cómo lo recibes y cómo pagas. Te llevamos a WhatsApp con todo listo."
      ruta={[{ texto: "Finalizar pedido" }]}
      derecha={items.length > 0 ? <Pasos estados={[retiroListo, pagoListo, listo]} /> : undefined}
    />
  );

  if (!itemsDirectos && !montado) {
    return (
      <>
        {encabezado}
        <Contenedor className="py-6 md:py-10">
          <div className="h-96 animate-pulse rounded-[20px] bg-gris-borde" aria-hidden />
        </Contenedor>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        {encabezado}
        <Contenedor className="py-6 md:py-10">
          {/* Si se vació porque sus productos ya no están a la venta, el aviso lo dice (usePedidoEnCuenta). */}
          {aviso}
          <div className="flex flex-col items-center gap-3 rounded-[20px] bg-pico-blanco sombra-flota px-6 py-14 text-center motion-safe:animate-aparecer">
            <span className="flex size-20 items-center justify-center rounded-full bg-pico-azul-claro">
              <ShoppingCart className="size-10 text-pico-azul" strokeWidth={1.5} aria-hidden />
            </span>
            {/* "Comprar ahora" solo queda sin productos si el suyo ya no está a la venta. */}
            <p className="text-2xl font-bold text-pico-azul">
              {itemsDirectos ? "Este producto ya no está a la venta" : "Tu carrito está vacío"}
            </p>
            <p className="text-[13px] text-gris-texto">
              {itemsDirectos ? "Busca otro parecido en el catálogo." : "Agrega productos del catálogo para armar tu pedido."}
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex h-11 items-center gap-2 rounded-[12px] bg-pico-rojo px-5 text-sm font-semibold text-pico-blanco transition-colors hover:bg-pico-rojo-oscuro"
            >
              Ver productos
            </Link>
            <Link
              href={RUTA_CALCULADORAS}
              className="group mt-1 inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-[13px] font-semibold text-pico-azul transition-colors hover:text-pico-rojo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
            >
              <IconoCalculadora className="size-5 motion-safe:group-hover:animate-sacudir" />
              ¿No sabes cuánto material necesitas? Calcúlalo
            </Link>
          </div>
        </Contenedor>
      </>
    );
  }

  const datosPedido = { items, retiro: retiro!, direccion: necesitaDireccion ? direccion : null, pago: pago!, combinados, preciosPorConfirmar };
  const urlWhatsApp = listo ? enlaceWhatsApp(armarMensajeFinal(datosPedido)) : "";
  const total = totalCarrito(items);
  const totalBs = tasa ? total * tasa.tasa : null;
  const enBolivares = !!pago && EN_BOLIVARES.includes(pago);

  // El botón de enviar: en el resumen (desde 1024px) y en la barra fija del teléfono. Misma lógica en los dos.
  const botonEnviar = (clase: string) =>
    listo ? (
      <a
        href={urlWhatsApp}
        // 2 s después de tocarlo no responde (doble toque); solo se avisa al lector de pantalla, no cambia cómo se ve.
        aria-disabled={bloqueado || undefined}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          // Señal más fuerte del perfil de "Te puede interesar": lo que el cliente pidió.
          registrarSenales(items.map((i) => ({ tipo: "whatsapp", id: i.producto.id })));
          alEnviar(e, datosPedido, urlWhatsApp);
        }}
        className={`flex h-[54px] w-full items-center justify-center gap-2.5 rounded-[12px] bg-pico-rojo text-[15.5px] font-bold text-pico-blanco shadow-[0_14px_24px_-14px_color-mix(in_srgb,var(--color-pico-rojo)_90%,transparent)] transition duration-200 hover:bg-pico-rojo-oscuro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul motion-safe:animate-pop motion-safe:hover:-translate-y-0.5 ${clase}`}
      >
        <span className="grid size-6 place-items-center rounded-full bg-pico-blanco">
          <LogoWhatsApp className="size-[22px]" blanco />
        </span>
        Enviar pedido por WhatsApp
      </a>
    ) : (
      // Aún no: el botón dice el siguiente paso que falta (y debajo, lo que viene después).
      <button
        type="button"
        disabled
        className={`flex h-[54px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-pico-azul/25 bg-pico-azul-claro px-3 text-[15px] font-semibold text-pico-azul/80 ${clase}`}
      >
        <span key={faltantes[0]} className="motion-safe:animate-aparecer">
          {faltantes[0] ? faltantes[0].charAt(0).toUpperCase() + faltantes[0].slice(1) : "Enviar pedido por WhatsApp"}
        </span>
      </button>
    );

  return (
    <>
      {encabezado}
      {ventana}
      <Contenedor className="pt-5 pb-10">
        {/* Simetría (2026-12-08): "Volver" va encima de las dos columnas, así el formulario y el resumen empiezan a la
            misma altura; el resumen se estira hasta el final del formulario (su contenido sigue fijo al bajar). */}
        <Link href={volver.href} className="group mb-4 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-gris-azulado hover:text-pico-azul">
          <ArrowLeft className="size-3.5 transition-transform motion-safe:group-hover:-translate-x-1" aria-hidden />
          {volver.texto}
        </Link>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch">
          <div className="flex min-w-0 flex-col gap-4">

            <Seccion numero={1} titulo="¿Cómo lo recibes?">
              <div className="grid gap-2.5 sm:auto-rows-fr sm:grid-cols-3">
                {FORMAS_RETIRO.map((forma) => (
                  <Opcion
                    key={forma.valor}
                    tipo="radio"
                    nombre="retiro"
                    valor={forma.valor}
                    marcada={retiro === forma.valor}
                    alCambiar={() => setRetiro(forma.valor)}
                    icono={LOGOS_RETIRO[forma.valor]}
                    titulo={TEXTOS_RETIRO[forma.valor].titulo}
                    detalle={TEXTOS_RETIRO[forma.valor].detalle}
                  />
                ))}
              </div>

              {retiro === "pickup" && <DatosTienda />}

              {necesitaDireccion && (
                <div className="mt-3 rounded-[12px] bg-campo p-3 motion-safe:animate-aparecer md:p-4">
                  <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-pico-azul">
                    <MapPin className="size-4" aria-hidden />
                    {direcciones.length > 0 ? "¿A cuál de tus direcciones?" : "¿A dónde te lo llevamos?"}
                  </p>
                  <div className="grid gap-2.5 md:auto-rows-fr md:grid-cols-2">
                    {direcciones.map((d) => (
                      <Opcion
                        key={d.id}
                        tipo="radio"
                        nombre="direccion"
                        valor={d.id}
                        marcada={direccion?.id === d.id}
                        alCambiar={() => setDireccionId(d.id)}
                        titulo={d.nombre}
                        detalle={<span className="line-clamp-2">{d.descripcion}</span>}
                      />
                    ))}
                    {/* Otra dirección: lleva al mapa y, al guardarla, vuelve a este pedido. */}
                    <Link
                      href={enlaceAgregar}
                      className="group flex min-h-[70px] items-center justify-center gap-2.5 rounded-[20px] border-2 border-dashed border-pico-azul/25 bg-pico-blanco px-3 py-3 text-sm font-semibold text-pico-azul transition-colors hover:border-pico-rojo hover:text-pico-rojo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
                    >
                      <MapPinPlus className="size-5 transition-transform duration-300 motion-safe:group-hover:scale-110" aria-hidden />
                      {direcciones.length > 0 ? "Agregar otra dirección" : "Agregar una dirección"}
                    </Link>
                  </div>
                </div>
              )}
            </Seccion>

            <Seccion
              numero={2}
              titulo="¿Cómo pagas?"
              extra={
                <small className="ml-auto flex items-center gap-1.5 rounded-full bg-campo px-2.5 py-1.5 text-[12.5px] font-semibold text-gris-azulado">
                  <IconoCandado className="size-[18px]" />
                  No cobramos en la web
                </small>
              }
            >
              {/* Una sola cuadrícula (2026-12-08; antes dos grupos con subtítulo): 3 columnas desde 640px, una en el
                  teléfono; Pago combinado a lo ancho debajo. */}
              <div className="mt-1 grid gap-2.5 sm:auto-rows-fr sm:grid-cols-3">
                {METODOS_PAGO.map((valor) => (
                  <Opcion
                    key={valor}
                    tipo="radio"
                    nombre="pago"
                    valor={valor}
                    marcada={pago === valor}
                    alCambiar={() => setPago(valor)}
                    icono={LOGOS_PAGO[valor]}
                    titulo={TEXTOS_PAGO[valor].titulo}
                    detalle={TEXTOS_PAGO[valor].detalle}
                  />
                ))}
              </div>
              <div className="mt-2.5">
                <Opcion
                  tipo="radio"
                  nombre="pago"
                  valor="combinado"
                  marcada={pago === "combinado"}
                  alCambiar={() => setPago("combinado")}
                  icono={LOGOS_PAGO.combinado}
                  titulo={TEXTOS_PAGO.combinado.titulo}
                  detalle={TEXTOS_PAGO.combinado.detalle}
                />
              </div>

              {pago === "combinado" && (
                <div className="mt-3 rounded-[12px] bg-campo p-3 motion-safe:animate-aparecer md:p-4">
                  <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-pico-azul">
                    <Layers className="size-4" aria-hidden />
                    ¿Cuáles vas a combinar?
                    <span className="font-normal text-gris-texto">(mínimo dos)</span>
                  </p>
                  <div className="grid gap-2.5 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
                    {METODOS_COMBINABLES.map((metodo) => (
                      <Opcion
                        key={metodo.valor}
                        tipo="checkbox"
                        nombre="combinados"
                        valor={metodo.valor}
                        marcada={combinados.includes(metodo.valor)}
                        alCambiar={() => alternarCombinado(metodo.valor)}
                        icono={LOGOS_PAGO[metodo.valor]}
                        titulo={TEXTOS_PAGO[metodo.valor].titulo}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Método en bolívares: el monto en Bs a la tasa BCV de hoy (referencial). */}
              {enBolivares && totalBs !== null && tasa && (
                <div className="mt-3.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 rounded-[12px] bg-rojo-suave px-4 py-3 motion-safe:animate-aparecer">
                  <span className="text-[13px] font-semibold text-tinte-construccion-texto">Pagarías en bolívares</span>
                  <b className="text-lg text-pico-azul tabular-nums">{formatearBs(totalBs)}</b>
                  <small className={`${plexMono.className} ml-auto text-[10.5px] max-md:text-[11px] text-tinte-construccion-texto`}>
                    Tasa BCV {formatearTasa(tasa.tasa)} · referencial
                  </small>
                </div>
              )}
            </Seccion>
          </div>

          {/* Resumen: fijo al bajar desde 1024px; en el teléfono, debajo de las secciones. */}
          <aside
            aria-label="Resumen del pedido"
            className="rounded-[20px] bg-[color-mix(in_srgb,var(--color-campo)_60%,var(--color-pico-blanco))] sombra-flota motion-safe:animate-aparecer max-lg:overflow-hidden"
            style={{ animationDelay: "240ms" }}
          >
            {/* El fondo de la tarjeta es el mismo del pie del resumen: lo que se estira abajo se ve continuo. */}
            <div className="overflow-hidden rounded-[20px] bg-pico-blanco lg:sticky lg:top-[calc(var(--alto-header)+1.25rem)]">
            <div className="flex items-center justify-between border-b border-gris-borde/70 px-5 py-4">
              <div>
                <small className={`${plexMono.className} block text-[10px] max-md:text-[11px] tracking-[0.16em] text-gris-azulado`}>TU PEDIDO</small>
                <h2 className="text-[17px] font-bold text-pico-azul">
                  {unidades} {unidades === 1 ? "artículo" : "artículos"}
                </h2>
              </div>
              {!itemsDirectos && (
                <button type="button" onClick={carrito.abrir} className="text-[13px] font-semibold text-tinte-pinturas-texto hover:underline">
                  Editar
                </button>
              )}
            </div>

            {/* pt-2 deja espacio al globito de cantidad del primer producto (el scroll lo recortaba). */}
            <ul className="max-h-[300px] overflow-y-auto px-5 pt-1.5 pb-1.5">
              {items.map(({ producto, cantidad }) => (
                <li key={producto.id} className="flex items-center gap-3 border-b border-gris-borde/50 py-[11px] last:border-b-0">
                  <span className="relative shrink-0">
                    <ImagenProducto src={producto.imagen} alt={producto.nombre} sizes="52px" className="size-[52px] rounded-[12px] bg-campo" />
                    <span className={`${plexMono.className} absolute -top-1 left-10 grid h-5 min-w-5 place-items-center rounded-full border-2 border-pico-blanco bg-pico-azul px-1 text-[10.5px] max-md:text-[11px] font-semibold text-pico-blanco`}>
                      {cantidad}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="line-clamp-2 block text-[13.5px] leading-tight font-semibold text-pico-azul">{tituloProducto(producto)}</b>
                    <small className={`${plexMono.className} line-clamp-1 text-[10.5px] max-md:text-[11px] text-gris-azulado`}>
                      {descripcionProducto(producto) ? `${descripcionProducto(producto)} · ` : ""}
                      {producto.id}
                    </small>
                  </div>
                  <Precio valor={producto.precio * cantidad} tono="hereda" className="shrink-0 text-[15px]! text-pico-azul" />
                </li>
              ))}
            </ul>

            <div className="border-t border-gris-borde/70 bg-campo/60 px-5 pt-4 pb-5">
              <div className="flex justify-between py-0.5 text-[13.5px] text-gris-azulado">
                <span>Subtotal</span>
                <Precio valor={total} tono="hereda" className="text-[13.5px]! text-pico-azul" />
              </div>
              {retiro && (
                <div className="flex justify-between gap-3 py-0.5 text-[13.5px] text-gris-azulado">
                  <span>
                    {TEXTOS_RETIRO[retiro].titulo}
                    {direccion && necesitaDireccion && ` · ${direccion.nombre}`}
                  </span>
                  {retiro === "pickup" ? (
                    <b className="text-estado-abierto">Gratis</b>
                  ) : (
                    <b className="text-right text-pico-azul">Se confirma por WhatsApp</b>
                  )}
                </div>
              )}
              <div className="mt-2.5 flex items-end justify-between border-t border-dashed border-campo-borde pt-3">
                <span className="mb-1.5 text-sm font-semibold text-pico-azul">Total referencial</span>
                <PrecioAnimado valor={total} tamano="grande" tono="logo" className="text-[42px] leading-none tracking-[-0.02em] tabular-nums" />
              </div>
              {totalBs !== null && tasa && (
                <p className={`${plexMono.className} mt-1 text-right text-[11px] text-gris-azulado`}>
                  {formatearBs(totalBs)} · Tasa BCV {formatearTasa(tasa.tasa)}
                </p>
              )}

              <div className="mt-4">
                {aviso}
                {botonEnviar("max-lg:hidden")}
                {!listo && (
                  <p className="mt-2 text-center text-[13px] text-gris-texto" aria-live="polite">
                    {faltantes.length > 1 ? `Luego, ${faltantes.slice(1).join(" y ")}.` : "Es el último paso para enviar tu pedido por WhatsApp."}
                  </p>
                )}
                <p className="mt-2.5 text-center text-xs leading-snug text-gris-azulado">
                  Te confirmamos disponibilidad y forma de pago por WhatsApp antes de cobrar.
                </p>
              </div>
            </div>
            </div>
          </aside>
        </div>
      </Contenedor>

      {/* Teléfono: el botón de WhatsApp fijo abajo (sobre la barra inferior), con un relleno al final de la página.
          Más relleno abajo: el botón de WhatsApp de la barra inferior sobresale 22px. Portal al <body>: la animación de
          entrada encerraría al "fixed". */}
      {montado &&
        createPortal(
          <>
            <div className="h-[96px] lg:hidden" aria-hidden />
            <div className="fixed inset-x-0 bottom-(--alto-barra-inferior) z-40 border-t border-gris-borde bg-pico-blanco/95 px-4 pt-2.5 pb-[calc(1.75rem+var(--seguro-inferior))] shadow-tarjeta-hover backdrop-blur lg:hidden">
              {botonEnviar("")}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
