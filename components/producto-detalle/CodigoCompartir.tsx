"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

type Props = {
  codigo: string;
  titulo: string;
};

type Aviso = "codigo" | "enlace" | null;

const claseBoton =
  "area-tactil inline-flex items-center gap-[5px] rounded-[6px] text-[13px] font-semibold text-pico-azul hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pico-azul";

/** "⧉ 3M0015 · Compartir": el código con botón para copiarlo (útil para pedir por WhatsApp) y el de compartir. */
export default function CodigoCompartir({ codigo, titulo }: Props) {
  const [aviso, setAviso] = useState<Aviso>(null);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 1500);
    return () => clearTimeout(t);
  }, [aviso]);

  const copiar = async (texto: string, tipo: Exclude<Aviso, null>) => {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso(tipo);
    } catch {
      // Sin permiso de portapapeles: no hacemos nada.
    }
  };

  const compartir = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: `${titulo} en El Pico`, url });
      } catch {
        // El cliente canceló.
      }
      return;
    }
    copiar(url, "enlace");
  };

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <button type="button" onClick={() => copiar(codigo, "codigo")} className={claseBoton} aria-label={`Copiar código ${codigo}`}>
        {aviso === "codigo" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
        {aviso === "codigo" ? "¡Copiado!" : codigo}
      </button>
      <i className="size-[3px] rounded-full bg-campo-borde" aria-hidden />
      <button type="button" onClick={compartir} className={claseBoton} aria-label="Compartir producto">
        {aviso === "enlace" ? <Check className="size-3.5" aria-hidden /> : <Share2 className="size-3.5" aria-hidden />}
        <span>{aviso === "enlace" ? "Enlace copiado" : "Compartir"}</span>
      </button>
    </div>
  );
}
