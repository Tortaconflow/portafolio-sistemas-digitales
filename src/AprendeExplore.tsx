import { useState } from "react";
import { EXPLORE_CARDS, LEARNING_MODES, type LearningModeId } from "./lab-explore.ts";

export function AprendeExplore({ saved, onToggleSave, onOpen }: { saved: string[]; onToggleSave: (id: string) => void; onOpen: (hash: string) => void }) {
  const [mode, setMode] = useState<LearningModeId>("todos");
  const cards = EXPLORE_CARDS.filter((card) => mode === "todos" || card.mode === mode);
  const destination = (kind: LearningModeId) => kind === "ia" ? "#academia" : kind === "branding" ? "#lab-branding" : kind === "emprendimiento" ? "#lab-fundador" : "#laboratorios";
  return <section className="aprende-section" aria-labelledby="explorar-heading">
    <div className="aprende-section-heading"><div><p className="aprende-kicker">Explorar</p><h2 id="explorar-heading">Sigue una idea. Prueba algo.</h2></div><p>No necesitas tener un negocio. Puedes practicar con un proyecto escolar, un oficio o un caso imaginado.</p></div>
    <div className="aprende-filter-list" role="group" aria-label="Filtrar ideas por tema">
      {LEARNING_MODES.map((item) => <button type="button" key={item.id} className="aprende-chip" aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>{item.label}</button>)}
    </div>
    <p className="visually-hidden" role="status">{mode === "todos" ? "" : `${cards.length} ${cards.length === 1 ? "idea" : "ideas"} de este tema`}</p>
    <div className="aprende-board">
      {cards.map((card) => <article key={card.id} className={`aprende-idea aprende-idea--${card.tone}`}>
        <div className="aprende-idea-art" aria-hidden="true"><span className={`aprende-shape aprende-shape--${card.mode}`} /></div>
        <p className="aprende-kicker">{card.kind} · {card.modeLabel}</p><h3>{card.title}</h3><p>{card.insight}</p>
        <details><summary>Una acción para probar</summary><p>{card.actionPrompt}</p></details>
        <div className="aprende-card-actions"><button type="button" className="aprende-btn aprende-btn--small" onClick={() => onOpen(destination(card.mode))}>Llevar a la práctica</button><button type="button" className="aprende-save" aria-pressed={saved.includes(card.id)} aria-label={`${saved.includes(card.id) ? "Quitar" : "Guardar"}: ${card.title}`} onClick={() => onToggleSave(card.id)}>{saved.includes(card.id) ? "Guardado" : "Guardar"}</button></div>
      </article>)}
    </div>
  </section>;
}
