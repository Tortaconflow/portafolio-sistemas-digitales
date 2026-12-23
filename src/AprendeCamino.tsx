import { useState } from "react";
import { STATUS_LABEL, type Camino } from "./aprende-camino.ts";

export function AprendeCamino({ camino }: { camino: Camino }) {
  return <section className="camino" aria-labelledby="camino-title">
    <div className="camino-next">
      <p className="aprende-kicker">{camino.started ? "Tu siguiente paso" : "Tu primer paso"}</p>
      <h2 id="camino-title">{camino.next.title}</h2>
      <p>{camino.next.detail}</p>
      <a className="aprende-btn" href={camino.next.hash}>{camino.next.action}</a>
    </div>
    <ol className="camino-stones" aria-label="Tu camino">
      {camino.stages.map((stage, i) => <li key={stage.id} data-status={stage.status}><a href={stage.hash}>
        <span className="camino-stone" aria-hidden="true">{stage.status === "recorrido" ? "✓" : i + 1}</span>
        <span><strong>{stage.title}</strong><small>{STATUS_LABEL[stage.status]}</small></span>
      </a></li>)}
    </ol>
  </section>;
}

/** Abre el menú de compartir del teléfono; si no existe, copia el texto. Nada se envía solo. */
export function ShareButton({ label, title, text, hash }: { label: string; title: string; text: string; hash: string }) {
  const [notice, setNotice] = useState("");
  const share = async () => {
    const url = new URL(`/comunidad/${hash}`, window.location.origin).href;
    setNotice("");
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text}\n\n${url}`); setNotice("Copiado. Pégalo en WhatsApp o donde quieras compartirlo."); }
    catch { setNotice("No se pudo copiar. Descarga el trabajo o selecciona el texto."); }
  };
  return <><button type="button" className="aprende-btn aprende-btn--secondary" onClick={() => void share()}>{label}</button><p className="aprende-share-notice" role="status">{notice}</p></>;
}
