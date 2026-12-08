"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { plexMono } from "@/components/tarjetas-categoria/fuentes";
import { ChevronDown, ChevronUp, CircleHelp, ShoppingCart, X } from "lucide-react";
import { useCarrito } from "@/components/carrito/ProveedorCarrito";
import { useTasaBCV } from "@/components/layout/TasaBCV";
import PrecioAnimado from "@/components/ui/PrecioAnimado";
import { LogoWhatsApp } from "@/components/finalizar-pedido/LogosPedido";
import { MENSAJE_CONSULTA, enlaceWhatsApp } from "@/lib/whatsapp";
import type { IdMaterial } from "@/lib/calculadoras/materiales";
import { ajustarOpciones, medidasCompletas, obtenerCalculadora, opcionesDisponibles, opcionesIniciales } from "@/lib/calculadoras/registro";
import type { Calculadora, Campo } from "@/lib/calculadoras/tipos";
import { numero } from "@/lib/calculadoras/util";
import ConfirmacionCarrito, { type DatosConfirmacion } from "./ConfirmacionCarrito";
import Diagrama from "./Diagrama";
import MuroPlano from "./MuroPlano";
import { CampoMedida, ExtrasRecomendados, Paso, SelectorOpciones } from "./Formulario";
import {
  armarLineas,
  CANTIDAD_MAXIMA,
  claveAjuste,
  leerNumero,
  textoParaCompartir,
  totales,
  type Ajustes,
  type LineaResumen,
  type ProductosPorCodigo,
} from "./proyecto";
import ResumenProyecto from "./ResumenProyecto";

const MS_AGREGADO = 2000;
const sinSuscripcion = () => () => {};

/** Mensaje de error de una medida, o null si está bien (vacío no es error: solo falta). */
function errorDeCampo(campo: Campo, texto: string): string | null {
  if (texto.trim() === "") return null;
  const n = leerNumero(texto);
  if (Number.isNaN(n)) return "Escribe solo números, por ejemplo 3,5.";
  if (n < 0 || (n === 0 && !campo.opcional)) return "Debe ser mayor que 0.";
  if (campo.entero && !Number.isInteger(n)) return "Debe ser un número entero.";
  if (campo.maximo && n > campo.maximo) return `El máximo es ${numero(campo.maximo)} ${campo.unidad}.`;
  return null;
}

function etiquetaDe(campo: Campo, opciones: Record<string, string>): string {
  return campo.etiquetaSegun?.etiquetas[opciones[campo.etiquetaSegun.grupo]] ?? campo.etiqueta;
}

type Props = {
  slug: string;
  /** Productos del catálogo que usa esta calculadora, por código (los trae la página en el servidor). */
  productos: ProductosPorCodigo;
};

export default function CalculadoraProyecto({ slug, productos }: Props) {
  const calculadora = obtenerCalculadora(slug);
  if (!calculadora) return null; // la página ya responde 404 antes de llegar aquí
  return <Proyecto calculadora={calculadora} productos={productos} />;
}

function Proyecto({ calculadora, productos }: { calculadora: Calculadora; productos: ProductosPorCodigo }) {
  const { agregar, abrir } = useCarrito();
  const { tasa } = useTasaBCV();
  const montado = useSyncExternalStore(sinSuscripcion, () => true, () => false);

  const [textos, setTextos] = useState<Record<string, string>>(() =>
    Object.fromEntries(calculadora.campos.map((c) => [c.id, c.defecto === null ? "" : numero(c.defecto)])),
  );
  const [opciones, setOpciones] = useState(() => opcionesIniciales(calculadora));
  const [extras, setExtras] = useState<IdMaterial[]>([]);
  const [ajustes, setAjustes] = useState<Ajustes>({});
  const [confirmacion, setConfirmacion] = useState<DatosConfirmacion | null>(null);
  const [recienAgregado, setRecienAgregado] = useState(false);
  const [hojaAbierta, setHojaAbierta] = useState(false);

  // Medidas, errores y resultado: todo se recalcula con cada cambio.
  const { medidas, errores, resultado } = useMemo(() => {
    const errores: Record<string, string | null> = {};
    const medidas: Record<string, number> = {};
    for (const campo of calculadora.campos) {
      errores[campo.id] = errorDeCampo(campo, textos[campo.id] ?? "");
      const n = leerNumero(textos[campo.id] ?? "");
      if (!Number.isNaN(n)) medidas[campo.id] = n;
    }
    // En paredes: lo que se descuenta no puede ser toda la pared.
    if (!errores.vanos && medidas.vanos > 0 && medidas.largo > 0 && medidas.alto > 0 && medidas.vanos >= medidas.largo * medidas.alto) {
      errores.vanos = "No puede ser igual o mayor que el área de la pared.";
    }
    const valido = Object.values(errores).every((e) => !e) && medidasCompletas(calculadora, medidas);
    return { medidas, errores, resultado: valido ? calculadora.calcular({ medidas, opciones }) : null };
  }, [calculadora, textos, opciones]);

  const lineas = useMemo(() => {
    const conMateriales = resultado && { ...resultado, materiales: resultado.materiales.filter((m) => m.cantidad > 0) };
    return armarLineas(conMateriales, extras, ajustes, productos);
  }, [resultado, extras, ajustes, productos]);
  const { articulos, totalUsd, paraCarrito, porConsultar } = totales(lineas);

  const enlaceCompartir = resultado
    ? `https://wa.me/?text=${encodeURIComponent(textoParaCompartir(calculadora, { medidas, opciones }, resultado, lineas))}`
    : null;

  const cambiarCantidad = (linea: LineaResumen, cantidad: number) =>
    setAjustes((a) => ({ ...a, [claveAjuste(linea.material, linea.recomendada)]: Math.min(CANTIDAD_MAXIMA, Math.max(0, cantidad)) }));

  const alternarExtra = (id: IdMaterial) => setExtras((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

  const agregarTodo = () => {
    if (paraCarrito.length === 0) return;
    // Mismo carrito de toda la tienda: una llamada a agregar() por producto.
    for (const linea of paraCarrito) agregar(linea.producto!, linea.cantidad);
    setConfirmacion({
      articulos: paraCarrito.reduce((suma, l) => suma + l.cantidad, 0),
      totalUsd,
      porConsultar: porConsultar.length,
    });
    setRecienAgregado(true);
    setHojaAbierta(false);
  };

  useEffect(() => {
    if (!recienAgregado) return;
    const t = setTimeout(() => setRecienAgregado(false), MS_AGREGADO);
    return () => clearTimeout(t);
  }, [recienAgregado]);

  // Con la hoja del resumen abierta (móvil) la página no se desplaza por detrás.
  useEffect(() => {
    if (!hojaAbierta) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && setHojaAbierta(false);
    document.addEventListener("keydown", alPresionar);
    return () => {
      document.body.style.overflow = previo;
      document.removeEventListener("keydown", alPresionar);
    };
  }, [hojaAbierta]);

  const cerrarConfirmacion = useCallback(() => setConfirmacion(null), []);

  const resumen = (
    <ResumenProyecto
      lineas={lineas}
      datos={resultado?.datos ?? []}
      tasa={tasa}
      sinCalculo={!resultado}
      recienAgregado={recienAgregado}
      enlaceCompartir={enlaceCompartir}
      alCambiarCantidad={cambiarCantidad}
      alAgregarTodo={agregarTodo}
    />
  );

  return (
    <>
      {/* Rediseño: a la derecha (arriba en el teléfono) el PANEL de 430px, fijo al bajar desde 1024px: foto con el nombre,
          las medidas, el dibujo del muro (calculadoras de paredes) y el resumen (lista con cantidad y subtotal, total en
          $ y Bs, "Agregar todo al carrito" y "Enviar la lista por WhatsApp"). A la izquierda, las opciones, los extras,
          cómo medir y cómo calculamos. En el teléfono el resumen sigue en la barra de abajo y su hoja. */}
      <div className="grid grid-cols-1 gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-stretch lg:pb-0 xl:gap-8">
        <aside
          aria-label={`Calculadora: ${calculadora.titulo}`}
          className={`${plexMono.variable} min-w-0 rounded-[20px] bg-pico-blanco sombra-flota motion-safe:animate-aparecer lg:order-last`}
        >
          {/* Simetría (2026-12-08): la tarjeta se estira hasta el final de la columna de la izquierda (las dos terminan a
              la misma altura) y su contenido sigue fijo al bajar. */}
          <div className="flex flex-col overflow-hidden rounded-[20px] lg:sticky lg:top-[calc(var(--alto-header)+1.5rem)] lg:max-h-[calc(100dvh-var(--alto-header)-3rem)] lg:overflow-y-auto print:static print:max-h-none print:overflow-visible">
          {/* Foto de 120px con degradado y el nombre de la calculadora. */}
          <div className="relative h-[120px] shrink-0 bg-gradient-to-br from-pico-azul to-pico-azul-oscuro print:hidden">
            {calculadora.imagen && <Image src={calculadora.imagen} alt="" fill sizes="430px" className="object-cover" priority />}
            <span className="absolute inset-0 bg-gradient-to-t from-pico-azul-oscuro/90 via-pico-azul-oscuro/40 to-transparent" aria-hidden />
            <p className="absolute inset-x-4 bottom-3 text-lg leading-tight font-bold text-pico-blanco">{calculadora.titulo}</p>
          </div>

          <div className="space-y-4 p-4 md:p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-pico-azul">
              <span className="flex size-6 items-center justify-center rounded-chip bg-pico-azul text-xs text-pico-blanco" aria-hidden>
                1
              </span>
              Tus medidas
              <span className="ml-auto text-[12px] font-medium text-gris-texto">en metros; decimales con coma</span>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {calculadora.campos.map((campo) => (
                <CampoMedida
                  key={campo.id}
                  campo={campo}
                  etiqueta={etiquetaDe(campo, opciones)}
                  valor={textos[campo.id] ?? ""}
                  error={errores[campo.id]}
                  alCambiar={(valor) => setTextos((t) => ({ ...t, [campo.id]: valor }))}
                />
              ))}
            </div>
            {/* Paredes: el muro dibujado a escala, que cambia con las medidas. */}
            {calculadora.diagrama === "pared" && (
              <MuroPlano
                largo={medidas.largo ?? 0}
                alto={medidas.alto ?? 0}
                tipo={opciones.tipo === "concreto" ? "concreto" : "arcilla"}
                className="block w-full overflow-hidden rounded-[12px] print:hidden"
              />
            )}
          </div>

          {/* El resumen va en el panel desde 1024px; en el teléfono, en la barra de abajo y su hoja. */}
          <div className="hidden flex-col border-t border-gris-borde lg:flex print:flex">{resumen}</div>
        </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-5">
          <Paso numero={2} titulo="Elige tus opciones">
            <div className="space-y-5">
              {/* Solo las opciones que hay en la tienda con lo elegido (ej. de arcilla no hay de 20 cm). */}
              {calculadora.grupos.map((grupo) => (
                <SelectorOpciones
                  key={grupo.id}
                  grupo={{ ...grupo, opciones: opcionesDisponibles(grupo, opciones) }}
                  valor={opciones[grupo.id]}
                  alCambiar={(valor) => setOpciones((o) => ajustarOpciones(calculadora, { ...o, [grupo.id]: valor }))}
                />
              ))}
            </div>
          </Paso>

          <div className="print:hidden">
            <Paso numero={3} titulo="Herramientas y extras recomendados" detalle="Opcional: marca lo que te haga falta.">
              <ExtrasRecomendados herramientas={calculadora.herramientas} productos={productos} elegidas={extras} alAlternar={alternarExtra} />
            </Paso>
          </div>

          {/* Cómo medir (antes iba junto a las medidas). */}
          <figure className="grid gap-4 rounded-[20px] bg-pico-blanco sombra-flota p-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-center md:p-6 print:hidden">
            <div className="rounded-tarjeta bg-gris-fondo p-3">
              <Diagrama tipo={calculadora.diagrama} className="w-full" />
            </div>
            <figcaption className="text-sm leading-relaxed text-gris-texto">
              <strong className="block text-base font-bold text-pico-azul">Cómo medir</strong>
              {calculadora.comoMedir}
            </figcaption>
          </figure>

          <details className="group rounded-[20px] bg-pico-blanco sombra-flota print:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-banner px-4 py-4 text-lg font-bold text-pico-azul transition-colors hover:bg-gris-fondo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul md:px-6 [&::-webkit-details-marker]:hidden">
              <CircleHelp className="size-5 shrink-0 text-pico-rojo" aria-hidden />
              ¿Cómo calculamos esto?
              <ChevronDown className="ml-auto size-5 shrink-0 transition-transform duration-300 group-open:rotate-180" aria-hidden />
            </summary>
            <div className="space-y-3 px-4 pb-5 md:px-6">
              <ol className="space-y-2.5">
                {calculadora.explicacion.map((parrafo, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed text-texto">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-chip bg-pico-azul-claro text-[11px] font-bold text-pico-azul" aria-hidden>
                      {i + 1}
                    </span>
                    {parrafo}
                  </li>
                ))}
              </ol>
              {resultado && (
                <div className="rounded-tarjeta bg-gris-fondo p-3">
                  <p className="mb-1.5 text-[13px] font-semibold text-pico-azul">Con tus medidas:</p>
                  <ul className="space-y-1 text-[13px] leading-snug text-gris-texto tabular-nums">
                    {resultado.materiales.map((m) => (
                      <li key={m.material}>{m.nota}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </details>
        </div>
      </div>

      {/* Móvil: barra fija con el total; se abre como hoja con el resumen completo. En portal para que nada la encierre. */}
      {montado &&
        createPortal(
          // data-barra-compra (2026-12-07): en el teléfono no sale el menú de navegación; esta es la única barra de abajo.
          <div data-barra-compra className="lg:hidden print:hidden">
            {hojaAbierta && (
              <div className="fixed inset-0 z-50">
                <div className="absolute inset-0 bg-pico-azul-oscuro/55 backdrop-blur-[2px]" onClick={() => setHojaAbierta(false)} aria-hidden />
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Resumen de tu proyecto"
                  className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-banner bg-pico-blanco shadow-tarjeta-hover motion-safe:animate-aparecer"
                >
                  <button
                    type="button"
                    onClick={() => setHojaAbierta(false)}
                    className="absolute top-3 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-chip bg-pico-blanco/15 text-pico-blanco focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-blanco"
                    aria-label="Cerrar resumen"
                  >
                    <X className="size-5" />
                  </button>
                  <div className="flex min-h-0 flex-1 flex-col [&_h2]:pr-10 [&_h2+span]:hidden">{resumen}</div>
                </div>
              </div>
            )}
            {!hojaAbierta && (
              // Teléfono y tableta: UNA barra fija abajo (sin menú de navegación en el teléfono): la cantidad de artículos
              // (abre el resumen para cambiarla), "Agregar · $ total" rojo y WhatsApp con la lista. Respeta la zona del gesto
              // de inicio del iPhone.
              <div className="fixed inset-x-0 bottom-(--alto-barra-inferior) z-30 border-t border-gris-borde bg-pico-blanco px-3 pt-2.5 pb-[calc(0.625rem+var(--seguro-inferior))] shadow-tarjeta-hover">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHojaAbierta(true)}
                    className="flex h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] bg-campo px-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
                    aria-expanded={false}
                    aria-label={`Ver resumen: ${articulos} ${articulos === 1 ? "artículo" : "artículos"}`}
                  >
                    <ChevronUp className="size-4 text-pico-azul" aria-hidden />
                    <span className="leading-tight">
                      <span className="block text-[17px] font-bold text-pico-azul tabular-nums">{articulos}</span>
                      <span className="block text-[11px] text-gris-texto">{articulos === 1 ? "artículo" : "artículos"}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={agregarTodo}
                    disabled={paraCarrito.length === 0}
                    className={`flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-3 text-[15px] font-bold text-pico-blanco transition duration-200 disabled:cursor-not-allowed disabled:bg-gris-borde disabled:text-gris-texto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul ${
                      recienAgregado ? "bg-pico-azul" : "bg-pico-rojo"
                    }`}
                  >
                    <ShoppingCart className="size-[18px] shrink-0" aria-hidden />
                    {recienAgregado ? (
                      "¡Agregado!"
                    ) : (
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        Agregar ·<PrecioAnimado valor={totalUsd} tono="hereda" className="text-[length:inherit]!" />
                      </span>
                    )}
                  </button>
                  <a
                    href={enlaceCompartir ?? enlaceWhatsApp(MENSAJE_CONSULTA)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Enviar la lista por WhatsApp (se abre en una pestaña nueva)"
                    className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-tinte-verde focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul"
                  >
                    <LogoWhatsApp className="size-7" />
                  </a>
                </div>
              </div>
            )}
          </div>,
          document.body,
        )}

      <ConfirmacionCarrito
        datos={confirmacion}
        alCerrar={cerrarConfirmacion}
        alVerCarrito={() => {
          setConfirmacion(null);
          abrir();
        }}
      />
    </>
  );
}
