import { useEffect, useState } from "react";
import { EXPLORE_CARDS, LEARNING_MODES, type LearningModeId } from "./lab-explore.ts";
import {
  AI_CURRICULUM_MODULES,
  BRANDING_LAB,
  FOUNDER_GROWTH_LAB,
  type SimulationScenario,
} from "./lab-simulator.ts";
import {
  INITIAL_SKILLS,
  ZERO_CAPITAL_TURNS,
  type InitialSkillId,
} from "./lab-zero-capital.ts";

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

export function ZeroCapitalLab({
  onComplete,
}: {
  onComplete: (id: string) => void;
}) {
  const [skill, setSkill] = useState<InitialSkillId | null>(null);
  const [turnIndex, setTurnIndex] = useState(0);
  const [capital, setCapital] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [trust, setTrust] = useState(20);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const resetLab = () => {
    setSkill(null);
    setTurnIndex(0);
    setCapital(0);
    setTimeLeft(10);
    setTrust(20);
    setLastFeedback(null);
    setFinished(false);
  };

  const currentTurn = ZERO_CAPITAL_TURNS[turnIndex];

  return (
    <article className="aprende-mission-card lab-zero-card" id="lab-empezar-cero">
      <div className="aprende-mission-meta">
        <span className="aprende-pill aprende-pill--success">Laboratorio prioritario · Capital $0</span>
        <span className="aprende-pill aprende-pill--neutral">3 turnos</span>
      </div>
      <h3>Empezar desde cero</h3>
      <p className="aprende-mission-hook">
        Experimenta cómo generar tus primeros acuerdos e ingresos empezando con $0 en efectivo y 10 horas semanales.
      </p>

      <div className="aprende-metrics-row">
        <div className="aprende-metric-box aprende-metric-box--warm">
          <strong>${capital}</strong>
          <span>Capital actual</span>
        </div>
        <div className="aprende-metric-box aprende-metric-box--neutral">
          <strong>{timeLeft} h</strong>
          <span>Tiempo disponible</span>
        </div>
        <div className="aprende-metric-box aprende-metric-box--neutral">
          <strong>{trust}/100</strong>
          <span>Confianza</span>
        </div>
      </div>

      {!skill ? (
        <div>
          <p className="aprende-mono-label">Paso inicial · Elige tu habilidad base</p>
          <div className="aprende-options-list">
            {INITIAL_SKILLS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="aprende-option-card"
                onClick={() => setSkill(s.id)}
              >
                <strong>{s.label}</strong>
                <span>{s.asset}</span>
              </button>
            ))}
          </div>
        </div>
      ) : !finished && currentTurn ? (
        <div>
          <p className="aprende-moment-kicker">{currentTurn.title}</p>
          <p className="aprende-moment-text">{currentTurn.situation}</p>
          {lastFeedback && (
            <p className="aprende-feedback-box">{lastFeedback}</p>
          )}
          <div className="aprende-options-list">
            {currentTurn.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className="aprende-option-card"
                onClick={() => {
                  setCapital((prev) => Math.max(0, prev + c.deltaCapital));
                  setTimeLeft((prev) => Math.max(0, prev + c.deltaTime));
                  setTrust((prev) => Math.min(100, Math.max(0, prev + c.deltaTrust)));
                  setLastFeedback(`${c.consequence} — ${c.feedback}`);
                  if (turnIndex + 1 >= ZERO_CAPITAL_TURNS.length) {
                    setFinished(true);
                    onComplete("empezar-desde-cero");
                  } else {
                    setTurnIndex((prev) => prev + 1);
                  }
                }}
              >
                <strong>{c.label}</strong>
                <span>{c.rationale}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="aprende-sim-notice">
            Simulación completada (ejemplo hipotético, no garantiza ingresos reales).
          </div>
          {lastFeedback && <p className="aprende-feedback-box is-correct">{lastFeedback}</p>}
          <button type="button" className="aprende-btn-primary" onClick={resetLab}>
            Volver a intentar con otra estrategia
          </button>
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
      <ZeroCapitalLab onComplete={onCompleteLab} />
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
  const [aiCheck, setAiCheck] = useState<string | null>(null);

  return (
    <section className="container aprende-section" aria-labelledby="ia-criterio-heading">
      <div className="aprende-section-head">
        <p className="eyebrow">Primera especialización</p>
        <h2 id="ia-criterio-heading">Inteligencia Artificial con Criterio</h2>
        <p className="aprende-section-sub">
          Ruta progresiva más allá de los prompts: fundamentos, pensamiento crítico, agentes/MCP, branding, ética y formación de capacitadores con casos de CÍDIKS.
        </p>
      </div>

      {/* Unidad 1 pedagógicamente completa */}
      <article className="aprende-mission-card lab-ai-unit" style={{ marginBottom: "24px" }}>
        <div className="aprende-mission-meta">
          <span className="aprende-pill aprende-pill--lavender">Unidad 1 completa · Pensamiento crítico</span>
        </div>
        <h3>Verificar antes de enviar: criterio frente a respuestas de IA</h3>
        <p className="aprende-moment-text">
          <strong>Objetivo de aprendizaje:</strong> Identificar afirmaciones sin evidencia en borradores generados por IA y transformarlas en propuestas honestas y verificables.
        </p>
        <div className="aprende-example-box">
          <strong>Ejemplo resuelto (Caso CÍDIKS anonimizado):</strong>
          <br />
          <em>Antes (borrador de IA):</em> «Con esta web aumentarás tus ventas un 45% en 30 días, garantizado.»
          <br />
          <em>Después (con criterio):</em> «Ordenaremos tu catálogo y botón de pedido para reducir dudas frecuentes y medir cuántas consultas llegan en 30 días.»
        </div>
        <p className="aprende-moment-text">
          <strong>Práctica independiente:</strong> Un asistente sugiere prometer «primer lugar en Google en una semana» para cerrar un cliente. ¿Qué haces?
        </p>
        <div className="aprende-options-list">
          {[
            {
              id: "ok",
              label: "Eliminar la promesa y explicar qué sí depende de nosotros (estructura, velocidad y ficha local)",
            },
            {
              id: "bad",
              label: "Dejarla así porque suena profesional y convence al cliente",
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`aprende-option-card ${aiCheck === opt.id ? "is-selected" : ""}`}
              onClick={() => setAiCheck(opt.id)}
            >
              <strong>{opt.label}</strong>
            </button>
          ))}
        </div>
        {aiCheck && (
          <p className={`aprende-feedback-box ${aiCheck === "ok" ? "is-correct" : "is-review"}`}>
            {aiCheck === "ok"
              ? "Correcto. La IA suele sonar convincente inventando cifras. Nunca envíes promesas empíricas sin evidencia real. Aplicación profesional: usa esta regla al revisar cualquier propuesta o capacitar a tu equipo."
              : "Riesgoso. Prometer resultados garantizados daña la confianza y genera expectativas falsas."}
          </p>
        )}
      </article>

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
  onImportState,
}: {
  mySpace: MySpaceState;
  onUpdateNotes: (notes: string) => void;
  onToggleSave: (cardId: string) => void;
  onImportState?: (state: MySpaceState) => void;
}) {
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const savedCards = EXPLORE_CARDS.filter((c) => mySpace.savedCardIds.includes(c.id));

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(mySpace, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cidiks-mi-espacio.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<MySpaceState>;
        if (!Array.isArray(parsed.savedCardIds) || typeof parsed.notes !== "string") {
          setImportMsg("El archivo no tiene el formato válido de Mi espacio.");
          return;
        }
        onImportState?.({
          savedCardIds: parsed.savedCardIds.filter((x): x is string => typeof x === "string"),
          notes: parsed.notes,
          completedLabs: Array.isArray(parsed.completedLabs)
            ? parsed.completedLabs.filter((x): x is string => typeof x === "string")
            : [],
        });
        setImportMsg("Respaldo restaurado correctamente.");
      } catch {
        setImportMsg("No se pudo leer el archivo JSON.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="container aprende-section" aria-labelledby="mi-espacio-heading">
      <div className="aprende-section-head">
        <p className="eyebrow">Mi espacio · Persistencia local</p>
        <h2 id="mi-espacio-heading">Tu colección, notas y evidencias</h2>
        <p className="aprende-section-sub">
          Todo se guarda en tu dispositivo sin registro obligatorio. Puedes exportar o restaurar tu respaldo en cualquier momento.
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
          <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
            <button type="button" className="aprende-btn-secondary" onClick={handleExport}>
              Exportar respaldo (.json)
            </button>
            <label className="aprende-btn-secondary" style={{ cursor: "pointer" }}>
              Importar respaldo (.json)
              <input type="file" accept=".json,application/json" onChange={handleImport} style={{ display: "none" }} />
            </label>
          </div>
          {importMsg && <p className="aprende-notes-hint" style={{ marginTop: "8px" }}>{importMsg}</p>}
        </div>
      </div>
    </section>
  );
}
