import { useEffect, useState } from "react";
import { COMMUNITY_MISSIONS, type CommunityMission } from "./comunidad-misiones.ts";
import {
  COMMUNITY_INSTITUTIONS,
  COMMUNITY_RESOURCES,
  type VerifiedCommunityResource,
} from "./comunidad-recursos.ts";

export interface MissionProgress {
  step: number; // 1..5
  decisionId?: string;
  retrievalId?: string;
  checkedItems: string[];
  completed: boolean;
  updatedAt: string;
}

export type AprendeProgressMap = Record<string, MissionProgress>;

const STORAGE_KEY = "cidiks_aprende_progress_v1";

export function loadAprendeProgress(): AprendeProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AprendeProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveAprendeProgress(map: AprendeProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

const MOMENT_LABELS = [
  "1. Descubre el problema",
  "2. ¿Qué harías tú?",
  "3. Mira qué sucede",
  "4. Descubre por qué",
  "5. Aplícalo a tu negocio",
];

function PurposefulCalculator({ type }: { type: CommunityMission["transfer"]["calculatorType"] }) {
  const [a, setA] = useState(type === "conversion" ? 80 : 12);
  const [b, setB] = useState(type === "conversion" ? 5 : 6);

  if (type === "conversion") {
    const messages = Math.round((a * b) / 100);
    return (
      <div className="aprende-calc" aria-label="Calculadora de conversión de interés a consultas">
        <p className="aprende-calc-title">Simulador de claridad: de «me gusta» a consultas</p>
        <div className="aprende-calc-grid">
          <label>
            <span>Personas que ven tu oferta</span>
            <input
              type="number"
              min={10}
              max={10000}
              value={a}
              onChange={(e) => setA(Math.max(0, Number(e.target.value)))}
            />
          </label>
          <label>
            <span>% que entiende precio y cómo pedir</span>
            <input
              type="number"
              min={1}
              max={100}
              value={b}
              onChange={(e) => setB(Math.min(100, Math.max(0, Number(e.target.value))))}
            />
          </label>
        </div>
        <p className="aprende-calc-result">
          Estimación educativa: <strong>{messages}</strong> personas tendrían claridad suficiente para escribirte sin preguntar «¿info?».
        </p>
      </div>
    );
  }

  if (type === "time-cost") {
    const monthlyHours = ((a * b * 22) / 60).toFixed(1);
    return (
      <div className="aprende-calc" aria-label="Calculadora de tiempo mensual en tareas repetitivas">
        <p className="aprende-calc-title">Calculadora de tiempo oculto al mes</p>
        <div className="aprende-calc-grid">
          <label>
            <span>Veces al día que repites la tarea</span>
            <input
              type="number"
              min={1}
              max={200}
              value={a}
              onChange={(e) => setA(Math.max(0, Number(e.target.value)))}
            />
          </label>
          <label>
            <span>Minutos promedio por vez</span>
            <input
              type="number"
              min={1}
              max={120}
              value={b}
              onChange={(e) => setB(Math.max(0, Number(e.target.value)))}
            />
          </label>
        </div>
        <p className="aprende-calc-result">
          En 22 días laborales, esa tarea te toma <strong>{monthlyHours} horas al mes</strong>.
        </p>
      </div>
    );
  }

  return null;
}

export function ComunidadMission({
  mission,
  onProgressChange,
}: {
  mission: CommunityMission;
  onProgressChange?: (map: AprendeProgressMap) => void;
}) {
  const [progress, setProgress] = useState<MissionProgress>({
    step: 1,
    checkedItems: [],
    completed: false,
    updatedAt: new Date().toISOString(),
  });

  useEffect(() => {
    const all = loadAprendeProgress();
    if (all[mission.id]) {
      setProgress(all[mission.id]);
    }
  }, [mission.id]);

  const updateProgress = (patch: Partial<MissionProgress>) => {
    setProgress((prev) => {
      const next: MissionProgress = {
        ...prev,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      const all = loadAprendeProgress();
      all[mission.id] = next;
      saveAprendeProgress(all);
      onProgressChange?.(all);
      return next;
    });
  };

  const selectedDecision = mission.decision.options.find((o) => o.id === progress.decisionId);
  const selectedRetrieval = mission.comprehension.retrieval.options.find(
    (o) => o.id === progress.retrievalId,
  );
  const relatedCourse = COMMUNITY_RESOURCES.find(
    (r): r is VerifiedCommunityResource =>
      r.status === "verified" && r.id === mission.transfer.relatedResourceId,
  );

  return (
    <article className="aprende-mission-card" id={`mision-${mission.id}`}>
      <header className="aprende-mission-header">
        <div className="aprende-mission-meta">
          <span className="aprende-pill aprende-pill--warm">{mission.badge}</span>
          <span className="aprende-pill aprende-pill--neutral">{mission.duration}</span>
          {progress.completed && (
            <span className="aprende-pill aprende-pill--success">Completada</span>
          )}
        </div>
        <h3>{mission.title}</h3>
        <p className="aprende-mission-hook">{mission.hookQuestion}</p>
      </header>

      <div className="aprende-progress-track" aria-hidden="true">
        <div
          className="aprende-progress-fill"
          style={{ width: `${(progress.step / 5) * 100}%` }}
        />
      </div>

      <nav className="aprende-stepper" aria-label={`Progreso en ${mission.title}`}>
        {MOMENT_LABELS.map((label, idx) => {
          const stepNum = idx + 1;
          const isActive = progress.step === stepNum;
          const isDone = progress.step > stepNum || progress.completed;
          return (
            <button
              key={label}
              type="button"
              className={`aprende-step-btn ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}`}
              onClick={() => updateProgress({ step: stepNum })}
              aria-current={isActive ? "step" : undefined}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <div className="aprende-mission-body">
        {progress.step === 1 && (
          <div className="aprende-moment" data-moment="1">
            <p className="aprende-moment-kicker">Paso 1 · Descubre el problema</p>
            <p className="aprende-moment-text">{mission.curiosity.context}</p>
            <div className="aprende-metrics-row">
              {mission.curiosity.metrics.map((m) => (
                <div key={m.label} className={`aprende-metric-box aprende-metric-box--${m.tone}`}>
                  <strong>{m.value}</strong>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
            <div className="aprende-moment-actions">
              <button
                type="button"
                className="aprende-btn-primary"
                onClick={() => updateProgress({ step: 2 })}
              >
                Analizar y decidir qué hacer
              </button>
            </div>
          </div>
        )}

        {progress.step === 2 && (
          <div className="aprende-moment" data-moment="2">
            <p className="aprende-moment-kicker">Paso 2 · ¿Qué harías tú?</p>
            <p className="aprende-moment-text">
              <strong>{mission.decision.prompt}</strong>
            </p>
            <div className="aprende-options-list">
              {mission.decision.options.map((opt) => {
                const selected = progress.decisionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`aprende-option-card ${selected ? "is-selected" : ""}`}
                    onClick={() => updateProgress({ decisionId: opt.id, step: 3 })}
                  >
                    <strong>{opt.label}</strong>
                    <span>{opt.summary}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {progress.step === 3 && (
          <div className="aprende-moment" data-moment="3">
            <p className="aprende-moment-kicker">Paso 3 · Mira qué sucede</p>
            {selectedDecision ? (
              <>
                <div className="aprende-sim-notice">
                  Ejemplo hipotético (no es una predicción garantizada): observa cómo podría cambiar el escenario según tu hipótesis.
                </div>
                <h4 className="aprende-consequence-title">{selectedDecision.consequenceTitle}</h4>
                <p className="aprende-moment-text">{selectedDecision.consequenceDetail}</p>
                <div className="aprende-sim-table">
                  {selectedDecision.simulatedMetrics.map((row) => (
                    <div key={row.label} className="aprende-sim-row">
                      <span>{row.label}</span>
                      <span>
                        Antes: <strong>{row.before}</strong> → Después: <strong>{row.after}</strong>
                      </span>
                    </div>
                  ))}
                </div>
                <p className="aprende-feedback-box">{selectedDecision.feedback}</p>
                <div className="aprende-moment-actions">
                  <button
                    type="button"
                    className="aprende-btn-secondary"
                    onClick={() => updateProgress({ step: 2 })}
                  >
                    Probar otra decisión
                  </button>
                  <button
                    type="button"
                    className="aprende-btn-primary"
                    onClick={() => updateProgress({ step: 4 })}
                  >
                    Entender el concepto
                  </button>
                </div>
              </>
            ) : (
              <p className="aprende-moment-text">
                Elige una decisión en el Momento 2 para ver su simulación.{" "}
                <button
                  type="button"
                  className="aprende-link-btn"
                  onClick={() => updateProgress({ step: 2 })}
                >
                  Ir a Decisión
                </button>
              </p>
            )}
          </div>
        )}

        {progress.step === 4 && (
          <div className="aprende-moment" data-moment="4">
            <p className="aprende-moment-kicker">Momento 4 · Comprensión</p>
            <h4 className="aprende-consequence-title">{mission.comprehension.conceptName}</h4>
            <p className="aprende-moment-text">{mission.comprehension.explanation}</p>
            <div className="aprende-example-box">{mission.comprehension.concreteExample}</div>

            <div className="aprende-retrieval">
              <p className="aprende-retrieval-prompt">
                <strong>Comprueba tu criterio:</strong> {mission.comprehension.retrieval.prompt}
              </p>
              <div className="aprende-options-list">
                {mission.comprehension.retrieval.options.map((opt) => {
                  const chosen = progress.retrievalId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`aprende-option-card ${chosen ? "is-selected" : ""}`}
                      onClick={() => updateProgress({ retrievalId: opt.id })}
                    >
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              {selectedRetrieval && (
                <p
                  className={`aprende-feedback-box ${
                    selectedRetrieval.isCorrect ? "is-correct" : "is-review"
                  }`}
                >
                  {selectedRetrieval.explanation}
                </p>
              )}
            </div>

            <div className="aprende-moment-actions">
              <button
                type="button"
                className="aprende-btn-primary"
                onClick={() => updateProgress({ step: 5 })}
              >
                Aplicar a mi negocio
              </button>
            </div>
          </div>
        )}

        {progress.step === 5 && (
          <div className="aprende-moment" data-moment="5">
            <p className="aprende-moment-kicker">Momento 5 · Transferencia</p>
            <p className="aprende-moment-text">{mission.transfer.prompt}</p>

            <PurposefulCalculator type={mission.transfer.calculatorType} />

            <ul className="aprende-checklist">
              {mission.transfer.checklist.map((item) => {
                const checked = progress.checkedItems.includes(item);
                return (
                  <li key={item}>
                    <label className="aprende-check-label">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const nextItems = checked
                            ? progress.checkedItems.filter((i) => i !== item)
                            : [...progress.checkedItems, item];
                          updateProgress({
                            checkedItems: nextItems,
                            completed: nextItems.length === mission.transfer.checklist.length,
                          });
                        }}
                      />
                      <span>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>

            <div className="aprende-transfer-footer">
              <div>
                <span className="aprende-mono-label">Habilidad practicada</span>
                <strong>{mission.skillPracticed}</strong>
              </div>
              {relatedCourse && (
                <a
                  href={`#curso-${relatedCourse.id}`}
                  className="aprende-btn-secondary"
                >
                  Ver curso: {COMMUNITY_INSTITUTIONS[relatedCourse.institutionId].name}
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export function getMissionByRoute(routeId: string): CommunityMission | undefined {
  return COMMUNITY_MISSIONS.find((m) => m.routeId === routeId);
}
