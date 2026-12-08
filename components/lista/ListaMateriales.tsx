"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Camera, Check, ClipboardPaste, Loader2, Minus, PencilLine, Plus, Share2, ShoppingCart, X } from "lucide-react";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { formatearTasa, useTasaBCV } from "@/components/layout/TasaBCV";
import ImagenProducto from "@/components/producto/ImagenProducto";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import Precio from "@/components/ui/Precio";
import { registrarEvento } from "@/lib/eventos/cliente";
import { formatearBs, tituloProducto } from "@/lib/formato";
import { codificarPresupuesto, MAXIMO_LINEAS, separarLista } from "@/lib/lista";
import { ACEPTA, IMAGENES, MAXIMO_BYTES, mensajeNoAceptado, tipoDeArchivo } from "@/lib/listaArchivo/reglas";
import type { Producto } from "@/types/catalogo";
import { guardarExtras } from "./almacenExtras";
import type { LineaLista } from "./tipos";

const EJEMPLO = `10 sacos de cemento gris
3 cabillas de 1/2
1 galón pintura blanca
2 rollos manto
cinta para techo
pega para cerámica`;

/** Ejemplo atenuado de la lista armada (solo se ve con la lista vacía). Precios de muestra: no son del catálogo. */
const EJEMPLO_ARMADO = [
  { escrito: "10 sacos de cemento gris", producto: "Cemento gris saco 42,5 kg", precio: "10 × $ 13,77" },
  { escrito: "3 cabillas de 1/2", producto: "Cabilla 1/2\" × 12 m", precio: "3 × $ 9,80" },
  { escrito: "1 galón pintura blanca", producto: "Pintura caucho blanco galón", precio: "1 × $ 16,65" },
];

type RespuestaApi = {
  lineas: { original: string; cantidad: number; estado: "encontrado" | "dudoso" | "ninguno"; opciones: Producto[] }[];
};

let contador = 0;
const nuevaClave = () => `l${++contador}`;

/** Respuesta de /api/lista → líneas de la pantalla (las encontradas ya con su producto elegido). */
function aLineas(respuesta: RespuestaApi): LineaLista[] {
  return respuesta.lineas.map((l) => ({ ...l, clave: nuevaClave(), elegido: l.estado === "encontrado" ? 0 : null }));
}

const elegidoDe = (l: LineaLista): Producto | null => (l.elegido === null ? null : (l.opciones[l.elegido] ?? null));

/** Lado mayor de la foto que se sube: suficiente para leer letra a mano, y la foto del teléfono baja de ~5 MB a ~400 KB. */
const LADO_FOTO = 2000;

/**
 * Foto del teléfono → JPEG de 2000px como mucho (también pasa a JPEG las HEIC del iPhone, que Safari sí abre). Si el
 * navegador no la puede abrir, va tal cual cuando es un tipo que Claude entiende.
 */
async function prepararFoto(archivo: File): Promise<File> {
  try {
    const imagen = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_FOTO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    imagen.close();
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, "image/jpeg", 0.85));
    if (blob) return new File([blob], "lista.jpg", { type: "image/jpeg" });
  } catch {}
  if ((IMAGENES as readonly string[]).includes(archivo.type) && archivo.size <= 4.5 * 1024 * 1024) return archivo;
  throw new Error("foto");
}

/**
 * "Pega tu lista" (/lista, "Patio de obra", 2026-12-06). Izquierda (azul pico): la hoja de cuaderno donde el cliente
 * pega o escribe la lista y "Buscar mis materiales". Derecha: "TU LISTA, ARMADA", una fila por línea (lo que escribió →
 * el producto encontrado, con cantidad y subtotal; o las opciones para elegir si la coincidencia es dudosa) y abajo la
 * barra con el total en $ y Bs, "Compartir presupuesto" y "Agregar todo al carrito". `inicial`: la lista de un enlace
 * compartido (/lista?p=…), ya armada en el servidor con los precios de hoy.
 */
export default function ListaMateriales({
  inicial = [],
  leeFotos = false,
}: {
  inicial?: LineaLista[];
  /** Hay clave de Claude en el servidor: se aceptan fotos y PDF (sin ella, solo Excel, Word y texto). */
  leeFotos?: boolean;
}) {
  const { agregar, abrir } = useCarrito();
  const { tasa } = useTasaBCV();
  const [texto, setTexto] = useState("");
  const [lineas, setLineas] = useState<LineaLista[]>(inicial);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cambiando, setCambiando] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [ilegibles, setIlegibles] = useState<string[]>([]);
  const hoja = useRef<HTMLTextAreaElement>(null);
  const selector = useRef<HTMLInputElement>(null);
  const resultados = useRef<HTMLDivElement>(null);

  const cantidadLineas = separarLista(texto).length;
  const elegidas = lineas.flatMap((l) => {
    const p = elegidoDe(l);
    return p ? [{ producto: p, cantidad: l.cantidad }] : [];
  });
  const extras = lineas.filter((l) => !elegidoDe(l)).map((l) => l.original);
  const encontradas = lineas.filter((l) => l.estado === "encontrado").length;
  const porElegir = lineas.filter((l) => l.estado === "dudoso").length;
  const total = useMemo(() => elegidas.reduce((s, e) => s + e.producto.precio * e.cantidad, 0), [elegidas]);

  const buscar = async (lista: string = texto) => {
    if (!lista.trim() || buscando) return;
    setBuscando(true);
    setError(null);
    setAviso(null);
    try {
      const r = await fetch("/api/lista", { method: "POST", body: JSON.stringify({ texto: lista }) });
      if (!r.ok) throw new Error(String(r.status));
      const nuevas = aLineas((await r.json()) as RespuestaApi);
      setLineas(nuevas);
      // Las líneas que no encontramos quedan en el registro de búsquedas (sin resultados): así se sabe qué sinónimo falta.
      for (const l of nuevas) if (l.estado === "ninguno") registrarEvento({ tipo: "busqueda", termino: l.original, resultados: 0 });
      requestAnimationFrame(() => {
        if (window.matchMedia("(max-width: 1023px)").matches) resultados.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setError("No pudimos revisar tu lista ahora. Intenta de nuevo en unos segundos.");
    } finally {
      setBuscando(false);
    }
  };

  /** Foto, PDF, Excel, Word o texto → /api/lista/archivo la pasa en limpio → va a la hoja y se busca de una vez. */
  const subir = async (archivo: File | undefined) => {
    if (!archivo || leyendo) return;
    setError(null);
    setIlegibles([]);
    const tipo = tipoDeArchivo(archivo.name, archivo.type) ?? (archivo.type.startsWith("image/") ? "imagen" : null);
    if (!tipo) return setError(mensajeNoAceptado(archivo.name));
    if ((tipo === "imagen" || tipo === "pdf") && !leeFotos) {
      return setError("Por ahora no podemos leer fotos ni PDF. Sube un Excel o un Word, o escribe la lista.");
    }
    setLeyendo(true);
    try {
      let envio = archivo;
      if (tipo === "imagen") {
        try {
          envio = await prepararFoto(archivo);
        } catch {
          throw new Error("No pudimos abrir esa foto. Prueba con una captura de pantalla o tómala de nuevo.");
        }
      }
      if (envio.size > MAXIMO_BYTES) throw new Error("El archivo pesa demasiado (máximo 8 MB).");
      const datos = new FormData();
      datos.append("archivo", envio);
      const r = await fetch("/api/lista/archivo", { method: "POST", body: datos });
      const respuesta = (await r.json().catch(() => ({}))) as { texto?: string; ilegibles?: string[]; error?: string };
      if (!r.ok || typeof respuesta.texto !== "string") throw new Error(respuesta.error ?? "No pudimos leer tu lista. Intenta de nuevo.");
      setTexto(respuesta.texto);
      setIlegibles(respuesta.ilegibles ?? []);
      if (respuesta.texto.trim()) void buscar(respuesta.texto);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos leer tu lista. Intenta de nuevo.");
    } finally {
      setLeyendo(false);
      if (selector.current) selector.current.value = "";
    }
  };

  const pegar = async () => {
    try {
      const pegado = await navigator.clipboard.readText();
      if (pegado.trim()) setTexto((t) => (t.trim() ? `${t.trim()}\n${pegado.trim()}` : pegado.trim()));
      hoja.current?.focus();
    } catch {
      setError("Tu navegador no nos dejó leer lo copiado: mantén presionada la hoja y elige «Pegar».");
      hoja.current?.focus();
    }
  };

  const cambiar = (clave: string, cambio: Partial<LineaLista>) =>
    setLineas((ls) => ls.map((l) => (l.clave === clave ? { ...l, ...cambio } : l)));

  const agregarTodo = () => {
    for (const e of elegidas) agregar(e.producto, e.cantidad);
    guardarExtras(extras);
    setAviso(
      `Agregamos ${elegidas.length} ${elegidas.length === 1 ? "producto" : "productos"} al carrito.${
        extras.length ? ` Lo que falta (${extras.length}) va en tu mensaje de WhatsApp como «También necesito».` : ""
      }`,
    );
    abrir();
  };

  const compartir = async () => {
    const p = codificarPresupuesto(elegidas.map((e) => ({ id: e.producto.id, cantidad: e.cantidad })));
    const parametros = new URLSearchParams({ p });
    if (extras.length) parametros.set("t", extras.join("|"));
    const url = `${window.location.origin}/lista?${parametros.toString()}`;
    const datos = { title: "Presupuesto El Pico", text: "Mi lista de materiales en El Pico:", url };
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(datos))) {
        await navigator.share(datos);
        return;
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // el cliente cerró el menú de compartir
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso("¡Enlace copiado! Pégalo en WhatsApp para compartir tu presupuesto.");
    } catch {
      setAviso(url);
    }
  };

  return (
    <div className="grid overflow-hidden rounded-[28px] bg-arena sombra-flota lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
      {/* ── Izquierda: la hoja ── */}
      <section aria-labelledby="titulo-lista" className="bg-pico-azul px-5 py-7 text-pico-blanco md:px-9 md:py-10">
        <p className={`${plexMono.className} text-[11px] leading-none tracking-[0.2em] text-amarillo-obra uppercase md:text-xs`}>
          Nuevo · Gratis
        </p>
        <h1 id="titulo-lista" className="mt-3 text-[38px] leading-[1.02] font-bold md:text-[50px]">
          Pega tu <span className="block text-amarillo-obra">lista</span>
        </h1>
        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-pico-blanco/80">
          Como te la pasó el maestro de obra o el arquitecto: escríbela, pégala o súbele una foto. Nosotros buscamos cada cosa.
        </p>

        {/* Subir la lista: foto (en el teléfono abre la cámara o la galería), PDF, Excel, Word o texto. */}
        <input
          ref={selector}
          type="file"
          accept={leeFotos ? ACEPTA : ".xlsx,.docx,.csv,.txt"}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => subir(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => selector.current?.click()}
          disabled={leyendo || buscando}
          className="mt-6 flex w-full cursor-pointer items-center gap-3 rounded-[18px] border-2 border-dashed border-pico-blanco/35 bg-pico-blanco/6 px-4 py-3.5 text-left transition-colors hover:border-amarillo-obra hover:bg-pico-blanco/12 disabled:cursor-wait disabled:opacity-80"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-amarillo-obra text-pico-azul-oscuro">
            {leyendo ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Camera className="size-5" aria-hidden />}
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold">
              {leyendo ? "Leyendo tu lista…" : leeFotos ? "Subir foto o archivo" : "Subir Excel o Word"}
            </span>
            <span className="block text-xs text-pico-blanco/70">
              {leyendo
                ? "Esto tarda unos segundos"
                : leeFotos
                  ? "Foto de la hoja, PDF, Excel o Word. Aunque esté escrita a mano."
                  : "Excel (.xlsx), Word (.docx) o .txt"}
            </span>
          </span>
        </button>
        <p className={`${plexMono.className} mt-4 text-center text-[11px] tracking-[0.16em] text-pico-blanco/55 uppercase`}>o escríbela aquí</p>

        <label htmlFor="hoja-lista" className="sr-only">
          Tu lista de materiales (una cosa por línea)
        </label>
        <textarea
          id="hoja-lista"
          ref={hoja}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={EJEMPLO}
          rows={8}
          spellCheck={false}
          className={`${plexMono.className} hoja-cuaderno mt-2 block min-h-[17rem] w-full resize-y rounded-[18px] py-[17px] pr-4 pl-11 text-[15px] leading-[34px] text-texto shadow-[0_18px_40px_-20px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_80%,transparent)] placeholder:text-gris-texto/70 focus:outline-3 focus:outline-amarillo-obra`}
        />
        <p className={`${plexMono.className} mt-2 text-right text-[11px] ${cantidadLineas > MAXIMO_LINEAS ? "text-amarillo-obra" : "text-pico-blanco/55"}`}>
          {cantidadLineas} / {MAXIMO_LINEAS} líneas{cantidadLineas > MAXIMO_LINEAS ? " · solo buscamos las primeras 50" : ""}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => hoja.current?.focus()}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-amarillo-obra text-sm font-bold whitespace-nowrap text-pico-azul-oscuro transition-colors hover:bg-amarillo-obra-oscuro"
          >
            <PencilLine className="size-4" aria-hidden />
            Escribir
          </button>
          <button
            type="button"
            onClick={pegar}
            className="@container inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-pico-blanco/10 text-sm font-bold whitespace-nowrap text-pico-blanco ring-1 ring-pico-blanco/20 transition-colors hover:bg-pico-blanco/20"
          >
            {/* Siempre en una línea: "de WhatsApp" sale solo si el botón tiene ancho para todo el texto (consulta de
                contenedor sobre el propio botón); si no, ícono + "Pegar". */}
            <ClipboardPaste className="size-4 shrink-0" aria-hidden />
            <span>
              Pegar<span className="hidden @[10.5rem]:inline"> de WhatsApp</span>
            </span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => buscar()}
          disabled={!texto.trim() || buscando}
          className="mt-3 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-pico-rojo text-[17px] font-bold text-pico-blanco shadow-[0_14px_28px_-14px_color-mix(in_srgb,var(--color-pico-rojo)_90%,transparent)] transition-colors hover:bg-pico-rojo-oscuro disabled:cursor-not-allowed disabled:opacity-60"
        >
          {buscando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
          {buscando ? "Buscando tus materiales…" : "Buscar mis materiales"}
          {!buscando && <ArrowRight className="size-5" aria-hidden />}
        </button>
        {error && (
          <p role="alert" className="mt-3 rounded-[12px] bg-pico-blanco/10 px-3 py-2 text-sm text-pico-blanco">
            {error}
          </p>
        )}
        {ilegibles.length > 0 && (
          <div role="status" className="mt-3 rounded-[12px] bg-amarillo-obra/15 px-3 py-2.5 text-sm text-pico-blanco ring-1 ring-amarillo-obra/40">
            <p className="font-semibold text-amarillo-obra">
              {ilegibles.length === 1 ? "Esta línea no la pudimos leer bien:" : `Estas ${ilegibles.length} líneas no las pudimos leer bien:`}
            </p>
            <ul className="mt-1 list-disc pl-5 text-pico-blanco/85">
              {ilegibles.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
            <p className="mt-1 text-pico-blanco/70">Si las necesitas, escríbelas en la hoja y toca «Buscar mis materiales».</p>
          </div>
        )}
      </section>

      {/* ── Derecha: la lista armada ── */}
      <section ref={resultados} aria-labelledby="titulo-armada" className="scroll-mt-[calc(var(--alto-header)+1rem)] px-4 py-7 md:px-9 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="titulo-armada" className="text-[26px] leading-[1.1] font-bold text-pico-azul md:text-[32px]">
            Tu lista, armada
          </h2>
          {lineas.length > 0 && (
            <p className={`${plexMono.className} text-xs tracking-[0.06em] md:text-[13px]`} aria-live="polite">
              <span className="font-semibold text-estado-abierto">
                {encontradas} de {lineas.length} encontrados
              </span>
              {porElegir > 0 && <span className="text-gris-texto"> · {porElegir} por elegir</span>}
            </p>
          )}
        </div>

        {lineas.length === 0 ? (
          // Vacía (2026-12-07): un ejemplo atenuado de cómo queda la lista armada (decorativo, no se puede tocar).
          <div className="mt-6">
            <p className={`${plexMono.className} text-[11px] tracking-[0.16em] text-gris-azulado uppercase`}>Así se verá tu lista</p>
            <ul className="mt-3 space-y-2.5 opacity-60 select-none" aria-hidden>
              {EJEMPLO_ARMADO.map((f) => (
                <li key={f.escrito} className="flex items-center gap-3 rounded-[16px] bg-pico-blanco px-4 py-3 shadow-[0_1px_2px_color-mix(in_srgb,var(--color-pico-azul-oscuro)_8%,transparent)]">
                  <span className={`${plexMono.className} w-[38%] shrink-0 break-words md:truncate text-[13px] text-gris-texto`}>{f.escrito}</span>
                  <ArrowRight className="size-4 shrink-0 text-gris-azulado" />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words md:truncate text-sm font-semibold text-pico-azul">{f.producto}</span>
                    <span className="block text-[13px] font-bold text-pico-rojo">{f.precio}</span>
                  </span>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-tinte-verde text-estado-abierto">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-md text-sm text-gris-texto">
              Pega la lista (una cosa por línea, con su cantidad si la sabes) y toca «Buscar mis materiales». Te mostramos
              cada producto con su precio para que lo agregues al carrito de una vez.
            </p>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {lineas.map((l) => (
              <Fila
                key={l.clave}
                linea={l}
                cambiando={cambiando === l.clave}
                alCambiar={(cambio) => cambiar(l.clave, cambio)}
                alAlternar={() => setCambiando((c) => (c === l.clave ? null : l.clave))}
                alQuitar={() => setLineas((ls) => ls.filter((x) => x.clave !== l.clave))}
              />
            ))}
          </ul>
        )}

        {/* Barra del total */}
        {lineas.length > 0 && (
          <div className="mt-6 flex flex-col gap-5 rounded-[22px] bg-pico-azul-oscuro p-5 text-pico-blanco md:flex-row md:items-center md:justify-between md:p-7">
            <div>
              <p className={`${plexMono.className} text-[11px] tracking-[0.18em] text-header-texto uppercase`}>Total referencial</p>
              <Precio valor={total} tono="hereda" className="mt-1 block text-[34px]! leading-none text-pico-blanco md:text-[42px]!" />
              <p className={`${plexMono.className} mt-1.5 text-xs text-header-texto md:text-[13px]`}>
                {tasa ? `${formatearBs(total * tasa.tasa)} · Tasa BCV ${formatearTasa(tasa.tasa)}` : "Bs. según la tasa BCV del día"}
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={compartir}
                disabled={elegidas.length === 0}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-pico-blanco/10 px-5 text-[15px] font-bold text-pico-blanco ring-1 ring-pico-blanco/15 transition-colors hover:bg-pico-blanco/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Share2 className="size-4" aria-hidden />
                Compartir presupuesto
              </button>
              <button
                type="button"
                onClick={agregarTodo}
                disabled={elegidas.length === 0}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-pico-rojo px-5 text-[15px] font-bold text-pico-blanco transition-colors hover:bg-pico-rojo-oscuro disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="size-4" aria-hidden />
                Agregar todo al carrito
              </button>
            </div>
          </div>
        )}
        {aviso && (
          <p role="status" className="mt-3 rounded-[14px] bg-tinte-verde px-4 py-3 text-sm font-medium break-words text-estado-abierto">
            {aviso}
          </p>
        )}
      </section>
    </div>
  );
}

/** Una fila: lo que escribió el cliente → el producto (o las opciones para elegir). */
function Fila({
  linea,
  cambiando,
  alCambiar,
  alAlternar,
  alQuitar,
}: {
  linea: LineaLista;
  cambiando: boolean;
  alCambiar: (cambio: Partial<LineaLista>) => void;
  alAlternar: () => void;
  alQuitar: () => void;
}) {
  const producto = elegidoDe(linea);
  const otras = linea.opciones.filter((_, i) => i !== linea.elegido).slice(0, 4);
  const quitar = (
    <button
      type="button"
      onClick={alQuitar}
      aria-label={`Quitar «${linea.original}» de la lista`}
      className="area-tactil grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-gris-azulado transition-colors hover:bg-arena hover:text-pico-rojo"
    >
      <X className="size-4" aria-hidden />
    </button>
  );

  return (
    <li className="grid items-center gap-2 md:grid-cols-[minmax(0,14rem)_1.5rem_minmax(0,1fr)] md:gap-3">
      <div className="min-w-0">
        <p className={`${plexMono.className} text-[10px] max-md:text-[11px] tracking-[0.18em] text-gris-texto uppercase`}>Escribiste</p>
        <p className={`${plexMono.className} mt-0.5 text-[13.5px] leading-snug break-words text-pico-azul`}>“{linea.original}”</p>
      </div>
      <span className="hidden text-center text-gris-azulado md:block" aria-hidden>
        →
      </span>

      {producto ? (
        <div className="rounded-[18px] bg-pico-blanco p-3 sombra-flota">
          <div className="flex items-center gap-3">
            <ImagenProducto
              src={producto.imagen}
              alt=""
              sizes="56px"
              categoria={producto.categoriaSlug}
              subcategoria={producto.subcategoria}
              className="size-14 shrink-0 rounded-[12px]"
            />
            <div className="min-w-0 flex-1">
              {producto.marca && (
                <p className={`${plexMono.className} break-words md:truncate text-[10px] max-md:text-[11px] tracking-[0.14em] text-gris-texto uppercase`}>{producto.marca}</p>
              )}
              <p className="break-words md:line-clamp-2 text-[14.5px] leading-snug font-semibold text-pico-azul">{tituloProducto(producto)}</p>
            </div>
            {quitar}
          </div>
          {/* Teléfono: a la izquierda cantidad, estado y "Cambiar" (pueden pasar a dos líneas) y el precio siempre a la
              derecha. Desde 768px el grupo de la izquierda no existe (`md:contents`): la fila es la de siempre. */}
          <div className="mt-2.5 flex items-center gap-x-3 gap-y-2 max-md:items-end md:flex-wrap">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 md:contents">
            <div className="flex items-center rounded-full bg-arena" role="group" aria-label="Cantidad">
              <button
                type="button"
                onClick={() => alCambiar({ cantidad: Math.max(1, linea.cantidad - 1) })}
                aria-label="Quitar uno"
                className="area-tactil grid size-8 cursor-pointer place-items-center rounded-full text-pico-azul hover:bg-concreto"
              >
                <Minus className="size-3.5" aria-hidden />
              </button>
              <span className={`${plexMono.className} min-w-7 text-center text-sm font-semibold text-pico-azul tabular-nums`}>{linea.cantidad}</span>
              <button
                type="button"
                onClick={() => alCambiar({ cantidad: Math.min(9999, linea.cantidad + 1) })}
                aria-label="Agregar uno"
                className="area-tactil grid size-8 cursor-pointer place-items-center rounded-full text-pico-azul hover:bg-concreto"
              >
                <Plus className="size-3.5" aria-hidden />
              </button>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-tinte-verde px-2.5 py-1 text-xs font-semibold text-estado-abierto">
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
              {linea.estado === "encontrado" ? "Encontrado" : "Elegido"}
            </span>
            {linea.opciones.length > 1 && (
              <button type="button" onClick={alAlternar} aria-expanded={cambiando} className="cursor-pointer text-xs font-semibold text-pico-azul underline-offset-2 hover:underline">
                {cambiando ? "Listo" : "Cambiar"}
              </button>
            )}
            </div>
            <Precio valor={producto.precio * linea.cantidad} tono="hereda" className="ml-auto shrink-0 text-[22px]! leading-none text-pico-azul" />
          </div>
          {cambiando && (
            <Opciones
              opciones={otras}
              alElegir={(p) => {
                alCambiar({ elegido: linea.opciones.indexOf(p) });
                alAlternar();
              }}
              alPreguntar={() => {
                alCambiar({ estado: "pregunta", elegido: null });
                alAlternar();
              }}
            />
          )}
        </div>
      ) : linea.estado === "dudoso" ? (
        <div className="rounded-[18px] border-[1.5px] border-dashed border-amarillo-obra bg-amarillo-claro p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-pico-azul">¿Cuál de estos es?</p>
            {quitar}
          </div>
          <Opciones
            opciones={linea.opciones.slice(0, 3)}
            alElegir={(p) => alCambiar({ estado: "encontrado", elegido: linea.opciones.indexOf(p) })}
            alPreguntar={() => alCambiar({ estado: "pregunta", elegido: null })}
          />
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-[18px] border-[1.5px] border-dashed border-concreto bg-pico-blanco/50 p-3">
          <p className="min-w-0 flex-1 text-sm text-gris-texto">
            {linea.estado === "pregunta" ? (
              <>
                <b className="font-semibold text-pico-azul">Se lo preguntamos a la tienda.</b> Va en tu mensaje de WhatsApp.
              </>
            ) : (
              <>
                <b className="font-semibold text-pico-azul">No lo encontramos.</b> Va en tu mensaje de WhatsApp como «También necesito».
              </>
            )}
          </p>
          {quitar}
        </div>
      )}
    </li>
  );
}

/** Opciones para elegir (en la línea dudosa o al tocar "Cambiar") y "Ninguna, pregúntale a la tienda". */
function Opciones({ opciones, alElegir, alPreguntar }: { opciones: Producto[]; alElegir: (p: Producto) => void; alPreguntar: () => void }) {
  return (
    <div className="mt-2.5">
      <div className="flex flex-wrap gap-2 max-md:flex-col">
        {opciones.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => alElegir(p)}
            className="inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-[12px] max-md:w-full max-md:justify-between bg-pico-blanco px-3 py-2 text-left text-[13.5px] font-medium text-pico-azul ring-1 ring-concreto transition hover:ring-pico-azul/40"
          >
            <span className="min-w-0 break-words md:line-clamp-2">{tituloProducto(p)}</span>
            <Precio valor={p.precio} tono="hereda" className="shrink-0 text-[17px]! text-pico-rojo" />
          </button>
        ))}
      </div>
      <button type="button" onClick={alPreguntar} className="mt-2.5 cursor-pointer text-[13px] text-gris-texto underline-offset-2 hover:text-pico-azul hover:underline">
        Ninguna, pregúntale a la tienda
      </button>
    </div>
  );
}
