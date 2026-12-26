import { useState, type RefObject } from "react";
import { crearPostal } from "./barrio-postal.ts";

/** Va dentro del texto: junto a una imagen, varias apps ignoran el campo url. */
const ENLACE = "https://reilycastro.com/comunidad/#juego-barrio";

export function BarrioPostal({ stage, datos }: { stage: RefObject<HTMLDivElement | null>; datos: string }) {
  const [card, setCard] = useState<{ url: string; file: File; datos: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const shareable = !!card && !!navigator.canShare?.({ files: [card.file] });

  const make = async () => {
    const root = stage.current, scene = root?.querySelector<SVGSVGElement>(".barrio-escena");
    if (!root || !scene) return;
    setBusy(true); setNotice("");
    try {
      const canvas = await crearPostal(scene, getComputedStyle(root).backgroundColor, { titulo: "Mi barrio echa raíces", datos, pie: "Juega Barrio Raíz · reilycastro.com/comunidad" });
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Sin imagen"))), "image/png"));
      setCard({ url: canvas.toDataURL("image/png"), file: new File([blob], "mi-barrio-raiz.png", { type: "image/png" }), datos });
    } catch {
      setNotice("No se pudo crear la postal en este navegador.");
    }
    setBusy(false);
  };
  const share = async () => {
    try { await navigator.share({ files: [card!.file], text: `Así va mi barrio en Barrio Raíz. ¿Cómo quedaría el tuyo? ${ENLACE}` }); }
    catch (error) { if ((error as Error).name !== "AbortError") setNotice("No se pudo compartir. Descarga la imagen."); }
  };

  return <div className="barrio-postal">
    <button type="button" className="aprende-btn aprende-btn--secondary" disabled={busy} onClick={make}>{busy ? "Dibujando…" : card ? "Actualizar mi postal" : "Hacer postal de mi barrio"}</button>
    {card && <figure><img src={card.url} width={270} height={338} alt={`Postal de tu barrio. ${card.datos}`} />
      <figcaption>{shareable && <button type="button" className="aprende-btn" onClick={share}>Compartir</button>}<a className="aprende-btn aprende-btn--secondary" href={card.url} download={card.file.name}>Descargar</a></figcaption></figure>}
    <p role="status">{notice}</p>
  </div>;
}
