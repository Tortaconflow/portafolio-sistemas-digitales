import { useEffect, useState } from "react";
import { EXPLORE_CARDS, LEARNING_MODES, type LearningModeId } from "./lab-explore.ts";
import {
  AI_CURRICULUM_MODULES,
  BRANDING_LAB,
  FOUNDER_GROWTH_LAB,
  type SimulationScenario,
} from "./lab-simulator.ts";

const MY_SPACE_KEY = "cidiks_mi_espacio_v1";

export interface MySpaceState {
  savedCardIds: string[];
  notes: string;
  completedLabs: string[];
}

export function loadMySpace(): MySpaceState {
  if (typeof window === "undefined") {
    return { savedCardIds: [], notes: "", completedLabs: [] };
  }
  try {
    const raw = window.localStorage.getItem(MY_SPACE_KEY);
    return raw
      ? (JSON.parse(raw) as MySpaceState)
      : { savedCardIds: [], notes: "", completedLabs: [] };
  } catch {
    return { savedCardIds: [], notes: "", completedLabs: [] };
  }
}

export function saveMySpace(state: MySpaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MY_SPACE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function ExploreSpace({
  mySpace,
  onToggleSave,
}: {
  mySpace: MySpaceState;
  onToggleSave: (cardId: string) => void;
}) {
  const [activeMode, setActiveMode] = useState<LearningModeId>("todos");

  const filtered =
    activeMode === "todos"
      ? EXPLORE_CARDS
      : EXPLORE_CARDS.filter((c) => c.mode === activeMode);

  return (
    <section className="container aprende-section" aria-labelledby="explorar-heading">
      <div className="aprende-section-head">
        <p className="eyebrow">Explorar · Descubrimiento visual</p>
        <h2 id="explorar-heading">Ideas, principios y experimentos para tu proyecto</h2>
        <p className="aprende-section-sub">
          Filtra por modo de aprendizaje según tu objetivo actual y guarda en «Mi espacio» lo que quieras aplicar.
        </p>
      </div>

      <div className="lab-mode-filters" role="group" aria-label="Filtrar por modo de aprendizaje">
        {LEARNING_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`aprende-tab-btn ${activeMode === m.id ? "is-active" : ""}`}
            onClick={() => setActiveMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="lab-explore-grid">
        {filtered.map((card) => {
          const isSaved = mySpace.savedCardIds.includes(card.id);
          return (
            <article key={card.id} className={`lab-explore-card lab-explore-card--${card.tone}`}>
              <div className="lab-explore-top">
                <span className="aprende-pill aprende-pill--neutral">{card.kind}</span>
                <span className="aprende-mono-label">{card.modeLabel}</span>
              </div>
              <h3>{card.title}</h3>
              <p className="lab-explore-insight">{card.insight}</p>
              <div className="lab-explore-action">
                <strong>Acción sugerida:</strong> {card.actionPrompt}
              </div>
              <button
                type="button"
                className={isSaved ? "aprende-btn-primary" : "aprende-btn-secondary"}
                onClick={() => onToggleSave(card.id)}
              >
                {isSaved ? "Guardado en Mi espacio ✓" : "Guardar en Mi espacio"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function SimulationRunner({
  scenario,
  isCompleted,
  onComplete,
}: {
  scenario: SimulationScenario;
  isCompleted: boolean;
  onComplete: (scenarioId: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = scenario.decisions.find((d) => d.id === selectedId);

  return (
    <article className="aprende-mission-card lab-sim-card">
      <div className="aprende-mission-meta">
        <span className="aprende-pill aprende-pill--warm">{scenario.badge}</span>
        {isCompleted && <span className="aprende-pill aprende-pill--success">Completado</span>}
      </div>
      <h3>{scenario.title}</h3>
      <p className="aprende-mission-hook">
        <strong>Tu rol:</strong> {scenario.role}
      </p>
      <p className="aprende-moment-text">{scenario.context}</p>

      <div className="lab-sim-meta-grid">
        <div>
          <span className="aprende-mono-label">Objetivo</span>
          <p>{scenario.goal}</p>
        </div>
        <div>
          <span className="aprende-mono-label">Recursos y restricciones</span>
          <ul>
            {scenario.resources.map((r) => (
              <li key={r}>{r}</li>
            ))}
            {scenario.constraints.map((c) => (
              <li key={c}>Restricción: {c}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="aprende-mono-label">Elige una estrategia para simular</p>
      <div className="aprende-options-list">
        {scenario.decisions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`aprende-option-card ${selectedId === opt.id ? "is-selected" : ""}`}
            onClick={() => {
              setSelectedId(opt.id);
              onComplete(scenario.id);
            }}
          >
            <strong>{opt.label}</strong>
            <span>{opt.hypothesis}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="lab-sim-result">
          <div className="aprende-sim-notice">
            Ejemplo hipotético: no es una predicción empírica garantizada.
          </div>
          <h4>{selected.consequenceTitle}</h4>
          <p>{selected.consequenceDetail}</p>
          <div className="aprende-metrics-row">
            {selected.indicators.map((ind) => (
              <div key={ind.label} className="aprende-metric-box aprende-metric-box--neutral">
                <strong>{ind.value}</strong>
                <span>{ind.label}</span>
              </div>
            ))}
          </div>
          <p className="aprende-feedback-box is-correct">{selected.feedback}</p>
          <div className="aprende-example-box">
            <strong>Reflexión:</strong> {scenario.reflectionPrompt}
            <br />
            <strong>Transferencia real:</strong> {scenario.realWorldTransfer}
          </div>
        </div>
      )}
    </article>
  );
}

export function FounderAndBrandingLabs({
  mySpace,
  onCompleteLab,
}: {
  mySpace: MySpaceState;
  onCompleteLab: (id: string) => void;
}) {
  return (
    <div className="lab-scenarios-stack">
      <SimulationRunner
        scenario={FOUNDER_GROWTH_LAB}
        isCompleted={mySpace.completedLabs.includes(FOUNDER_GROWTH_LAB.id)}
        onComplete={onCompleteLab}
      />
      <SimulationRunner
        scenario={BRANDING_LAB}
        isCompleted={mySpace.completedLabs.includes(BRANDING_LAB.id)}
        onComplete={onCompleteLab}
      />
    </div>
  );
}

export function AcademyAISpace() {
  return (
    <section className="container aprende-section" aria-labelledby="ia-criterio-heading">
      <div className="aprende-section-head">
        <p className="eyebrow">Primera especialización</p>
        <h2 id="ia-criterio-heading">Inteligencia Artificial con Criterio</h2>
        <p className="aprende-section-sub">
          Ruta progresiva más allá de los prompts: fundamentos, pensamiento crítico, agentes/MCP, branding, ética y formación de capacitadores con casos de CÍDIKS.
        </p>
      </div>
      <div className="lab-ai-grid">
        {AI_CURRICULUM_MODULES.map((mod) => (
          <article key={mod.step} className="lab-ai-card">
            <span className="aprende-pill aprende-pill--lavender">Nivel {mod.step}</span>
            <h3>{mod.title}</h3>
            <p>{mod.focus}</p>
            <p className="lab-ai-case">
              <strong>{mod.cidiksCase}</strong>
            </p>
            <p className="lab-ai-outcome">
              <strong>Logro:</strong> {mod.outcome}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function MySpace({
  mySpace,
  onUpdateNotes,
  onToggleSave,
}: {
  mySpace: MySpaceState;
  onUpdateNotes: (notes: string) => void;
  onToggleSave: (cardId: string) => void;
}) {
  const savedCards = EXPLORE_CARDS.filter((c) => mySpace.savedCardIds.includes(c.id));

  return (
    <section className="container aprende-section" aria-labelledby="mi-espacio-heading">
      <div className="aprende-section-head">
        <p className="eyebrow">Mi espacio · Persistencia local</p>
        <h2 id="mi-espacio-heading">Tu colección, notas y evidencias</h2>
        <p className="aprende-section-sub">
          Todo se guarda en tu dispositivo sin registro obligatorio. Úsalo como cuaderno de trabajo para tu proyecto.
        </p>
      </div>

      <div className="lab-myspace-grid">
        <div className="lab-myspace-block">
          <h3>Ideas guardadas ({savedCards.length})</h3>
          {savedCards.length === 0 ? (
            <p className="aprende-section-sub">
              Aún no has guardado tarjetas. Ve a «Explorar» y guarda las que quieras aplicar.
            </p>
          ) : (
            <ul className="lab-saved-list">
              {savedCards.map((c) => (
                <li key={c.id}>
                  <div>
                    <strong>{c.title}</strong>
                    <span>{c.modeLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="aprende-link-btn"
                    onClick={() => onToggleSave(c.id)}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lab-myspace-block">
          <h3>Notas de trabajo</h3>
          <textarea
            className="lab-notes-area"
            rows={5}
            placeholder="Escribe aquí tus hipótesis, decisiones o pendientes para tu negocio..."
            value={mySpace.notes}
            onChange={(e) => onUpdateNotes(e.target.value)}
            aria-label="Notas personales de aprendizaje"
          />
          <p className="lab-notes-hint">
            Simulaciones completadas: <strong>{mySpace.completedLabs.length}</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
