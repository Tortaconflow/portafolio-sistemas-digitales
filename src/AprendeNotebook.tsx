import { useRef, useState } from "react";
import { EXPLORE_CARDS } from "./lab-explore.ts";
import { MAX_BACKUP_BYTES, createAprendeBackup, previewAprendeImport, type AprendeImportPreview, type AprendeState } from "./aprende-storage.ts";
import { ShareButton } from "./AprendeCamino.tsx";
import { MiCuadernoPanel, type CuadernoState } from "./ComunidadMission.tsx";

export function downloadAprendeText(filename: string, text: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AprendeNotebook({ state, onUpdate, onSaveEvidence, onImport, onNavigate, onUpdateCuaderno, onResetCuaderno }: {
  state: AprendeState;
  onUpdate: (updater: (prev: AprendeState) => AprendeState) => void;
  onSaveEvidence: (title: string, text: string) => boolean | void;
  onImport: (text: string) => { ok: boolean; error?: string };
  onNavigate: (hash: string) => void;
  onUpdateCuaderno: (updater: (prev: CuadernoState) => CuadernoState) => void;
  onResetCuaderno: () => void;
}) {
  const [preview, setPreview] = useState<AprendeImportPreview | null>(null);
  const [importText, setImportText] = useState("");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [reading, setReading] = useState(false);
  const readVersion = useRef(0);
  const draft = state.activities["cuaderno-borrador"] as { title?: unknown; text?: unknown } | undefined;
  const title = typeof draft?.title === "string" ? draft.title : "";
  const body = typeof draft?.text === "string" ? draft.text : "";
  const patchDraft = (patch: { title?: string; text?: string }) => onUpdate((prev) => ({ ...prev, activities: { ...prev.activities, "cuaderno-borrador": { title, text: body, ...patch } } }));
  const exportBackup = () => {
    try { downloadAprendeText("cidiks-aprende-respaldo.json", createAprendeBackup(state), "application/json"); setMessage("Respaldo descargado. Guarda una copia fuera de este navegador."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo preparar el respaldo."); }
  };
  const readImport = async (file?: File) => {
    const version = ++readVersion.current;
    setPreview(null); setImportText(""); setMessage(""); setReading(false);
    if (!file) { setReading(false); setFileName(""); return; }
    setFileName(file.name);
    if (file.size > MAX_BACKUP_BYTES) { setMessage("El archivo supera 2 MB. Tu cuaderno no cambió."); return; }
    setReading(true);
    try {
      const text = await file.text();
      if (version !== readVersion.current) return;
      const result = previewAprendeImport(text, state);
      setPreview(result); setImportText(result.ok ? text : "");
      if (!result.ok) setMessage(result.error);
    } catch { if (version === readVersion.current) setMessage("No se pudo leer el archivo. Tu cuaderno no cambió."); }
    finally { if (version === readVersion.current) setReading(false); }
  };
  const acceptImport = () => {
    const result = onImport(importText);
    setMessage(result.ok ? "Respaldo combinado. Las versiones distintas se conservan en el historial." : result.error || "No se pudo combinar el respaldo.");
    if (result.ok) { setPreview(null); setImportText(""); }
  };
  return <section className="aprende-section" aria-labelledby="mi-espacio-heading">
    <div className="aprende-section-heading"><div><p className="aprende-kicker">Mi espacio</p><h2 id="mi-espacio-heading">Lo que estás construyendo</h2></div><p>Tus ideas, intentos y trabajos en este navegador. Descarga un respaldo para llevarlos a otro dispositivo.</p></div>
    <div className="aprende-notebook-grid">
      <div className="aprende-paper"><h3>Mi cuaderno de ideas</h3><div className="aprende-field"><label htmlFor="aprende-notas">Notas personales</label><textarea id="aprende-notas" value={state.notes} maxLength={100000} onChange={(e) => onUpdate((prev) => ({ ...prev, notes: e.target.value }))} placeholder="Qué descubrí, qué quiero probar, qué todavía no entiendo…" /></div><p className="aprende-fine">El guardado es local. Borrar los datos del navegador también borra su copia; el respaldo te permite recuperarla.</p></div>
      <div className="aprende-paper"><h3>Guarda un trabajo propio</h3><p>Una oferta, una explicación, un acuerdo de trueque o una prueba que hiciste fuera de la pantalla.</p><div className="aprende-field"><label htmlFor="aprende-trabajo-titulo">Título del trabajo</label><input id="aprende-trabajo-titulo" value={title} maxLength={200} onChange={(e) => patchDraft({ title: e.target.value })} placeholder="Mi primera oferta clara" /></div><div className="aprende-field"><label htmlFor="aprende-trabajo-texto">Mi trabajo</label><textarea id="aprende-trabajo-texto" value={body} maxLength={90000} onChange={(e) => patchDraft({ text: e.target.value })} placeholder="Escribe qué hiciste, por qué lo hiciste y qué observaste." /></div><button type="button" className="aprende-btn" disabled={!body.trim()} onClick={() => { const result = onSaveEvidence(title.trim() || "Mi trabajo", body); setMessage(result === false ? "El trabajo sigue en esta sesión, pero no se pudo guardar en el navegador. Descarga un respaldo." : "Trabajo añadido a tu colección. El borrador sigue disponible para revisarlo."); }}>Guardar trabajo en Mi espacio</button></div>
    </div>
    <section className="aprende-section" aria-labelledby="mis-trabajos"><h3 id="mis-trabajos">Mis trabajos · {state.evidence.length}</h3>{state.evidence.length ? <div className="aprende-evidence-list">{state.evidence.map((item, i) => <article className="aprende-paper" key={item.id}><p className="aprende-kicker">Trabajo propio · {new Date(item.createdAt).toLocaleDateString("es-MX")}</p><h4>{item.title}</h4><p className="aprende-preline">{item.text}</p><button className="aprende-btn aprende-btn--secondary" type="button" onClick={() => downloadAprendeText(`cidiks-trabajo-${i + 1}.txt`, `${item.title}\n\n${item.text}`)}>Descargar este trabajo</button><ShareButton label="Pedir una opinión" title={item.title} text={`${item.title}\n\n${item.text}\n\n¿Se entiende sin que yo te lo explique? ¿Qué cambiarías?`} hash="" /></article>)}</div> : <div className="aprende-empty"><p>Aquí aparecerán tus fichas y planes. Puedes empezar con un caso sin tener negocio.</p><button className="aprende-btn" type="button" onClick={() => onNavigate("#academia")}>Probar IA con criterio</button></div>}</section>
    <section className="aprende-section" aria-labelledby="mis-ideas"><h3 id="mis-ideas">Ideas guardadas · {state.savedCardIds.length}</h3>{state.savedCardIds.length ? <div className="aprende-saved-list">{state.savedCardIds.map((id) => { const card = EXPLORE_CARDS.find((c) => c.id === id); return <article className="aprende-paper" key={id}><h4>{card?.title || "Idea de una versión anterior"}</h4><p>{card?.actionPrompt || `Referencia conservada: ${id}`}</p><button className="aprende-btn aprende-btn--secondary" type="button" onClick={() => onNavigate("#explorar")}>Volver a Explorar</button></article>; })}</div> : <p>Guarda una idea de Explorar para volver a ella.</p>}</section>
    <section className="aprende-paper aprende-backup" aria-labelledby="respaldo-heading"><h3 id="respaldo-heading">Llévate tu aprendizaje</h3><p>El respaldo reúne el cuaderno, las prácticas, los trabajos y las copias de progreso recuperadas. Importar combina; tus notas distintas permanecen en el historial.</p><div className="aprende-actions"><button type="button" className="aprende-btn" onClick={exportBackup}>Descargar respaldo JSON</button><label className="aprende-file-label">Importar respaldo JSON<input type="file" accept=".json,application/json" onChange={(e) => void readImport(e.target.files?.[0])} /></label></div><p role="status" aria-live="polite">{reading ? "Leyendo el respaldo…" : message}</p>
      {preview?.ok && <div className="aprende-import-preview" aria-label="Vista previa del respaldo"><h4>Revisa antes de combinar</h4><p>{fileName}</p><ul><li>{preview.summary.notes} notas y {preview.summary.savedCards} ideas guardadas.</li><li>{preview.summary.evidence} trabajos y {preview.summary.activities} prácticas.</li><li>{preview.summary.snapshots} copias de versiones anteriores.</li></ul>{preview.warnings.map((warning) => <p key={warning}>{warning}</p>)}<div className="aprende-actions"><button className="aprende-btn" type="button" onClick={acceptImport}>Combinar con mi cuaderno</button><button className="aprende-btn aprende-btn--secondary" type="button" onClick={() => { setPreview(null); setImportText(""); setMessage("Importación cancelada. Tu cuaderno no cambió."); }}>Cancelar importación</button></div></div>}
    </section>
    {(state.archivedNotes.length > 0 || state.activityArchives.length > 0 || state.legacySnapshots.length > 0 || state.savedResources.length > 0) && <details className="aprende-history"><summary>Historial recuperado y versiones conservadas</summary>{state.archivedNotes.map((note) => <article className="aprende-paper" key={note.id}><h4>{note.title}</h4><p className="aprende-preline">{note.text}</p></article>)}{state.savedResources.map((item, i) => <p key={`${item.id}-${i}`}><strong>{item.title}</strong> · {item.institution} · Guardado en una versión anterior.</p>)}<p>{state.activityArchives.length} versiones de prácticas y {state.legacySnapshots.length} copias originales están incluidas en el respaldo.</p>{state.activityArchives.map((item) => <details key={item.id}><summary>Ver práctica conservada: {item.activityId}</summary><pre className="aprende-json">{JSON.stringify(item.data, null, 2)}</pre></details>)}</details>}
    <div id="mi-cuaderno" className="aprende-section"><h3>Mi Cuaderno de Taller</h3><p>Conserva las rutas, lecturas y pasos que ya habías marcado en La Calle Viva.</p><MiCuadernoPanel cuaderno={state.cuaderno} onUpdateCuaderno={onUpdateCuaderno} onResetCuaderno={onResetCuaderno} /></div>
  </section>;
}
