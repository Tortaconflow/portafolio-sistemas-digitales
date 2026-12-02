import { useRef, useState, type KeyboardEvent } from "react";
import { COMMUNITY_ROUTES, guidesForRoute, type CommunityRouteId } from "./comunidad.ts";
import {
  COMMUNITY_MISSIONS,
  METER_DEFINITIONS,
  type BusinessMeters,
  type CommunityMission,
} from "./comunidad-misiones.ts";
import { COMMUNITY_INSTITUTIONS, COMMUNITY_RESOURCES, type VerifiedCommunityResource } from "./comunidad-recursos.ts";
import { CalleVivaSceneSvg } from "./ComunidadIllustrations.tsx";
import { CalleVivaTurno } from "./CalleVivaTurno.tsx";
import { EsquinaVivaDosDias } from "./EsquinaVivaDosDias.tsx";
import { ESQUINA_FIELD_TASK } from "./esquina-viva.ts";

export interface MissionSavedState {
  decisionId?: string;
  retrievalId?: string;
  solved?: boolean;
}

export interface CuadernoState {
  giro: string;
  focusRouteId: CommunityRouteId;
  readGuides: string[];
  completedSteps: string[];
  missions: Record<string, MissionSavedState>;
  esquinaFieldTask?: "pending" | "done";
}

export const GIRO_OPTIONS = [
  "Taller o artesanía",
  "Comida o café",
  "Comercio de barrio",
  "Servicios u oficio",
  "Turismo o experiencias",
] as const;

export const DEFAULT_CUADERNO_STATE: CuadernoState = {
  giro: "Taller o artesanía",
  focusRouteId: "empezar-a-vender",
  readGuides: [],
  completedSteps: [],
  missions: {},
};

const STORAGE_KEY = "cidiks_cuaderno_taller_v2";

export function loadCuadernoState(): CuadernoState {
  if (typeof window === "undefined") return DEFAULT_CUADERNO_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUADERNO_STATE;
    const parsed = JSON.parse(raw) as Partial<CuadernoState>;
    const validRouteIds = new Set<string>(COMMUNITY_ROUTES.map((r) => r.id));
    return {
      giro:
        typeof parsed.giro === "string" && parsed.giro.trim()
          ? parsed.giro
          : DEFAULT_CUADERNO_STATE.giro,
      focusRouteId:
        typeof parsed.focusRouteId === "string" && validRouteIds.has(parsed.focusRouteId)
          ? (parsed.focusRouteId as CommunityRouteId)
          : DEFAULT_CUADERNO_STATE.focusRouteId,
      readGuides: Array.isArray(parsed.readGuides)
        ? parsed.readGuides.filter((x): x is string => typeof x === "string")
        : [],
      completedSteps: Array.isArray(parsed.completedSteps)
        ? parsed.completedSteps.filter((x): x is string => typeof x === "string")
        : [],
      esquinaFieldTask:
        parsed.esquinaFieldTask === "pending" || parsed.esquinaFieldTask === "done"
          ? parsed.esquinaFieldTask
          : undefined,
      missions:
        parsed.missions && typeof parsed.missions === "object"
          ? (parsed.missions as Record<string, MissionSavedState>)
          : {},
    };
  } catch {
    return DEFAULT_CUADERNO_STATE;
  }
}

export function saveCuadernoState(next: CuadernoState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Si el navegador bloquea el almacenamiento local, la sesión sigue funcionando en memoria.
  }
}

function MeterSegments({
  base,
  current,
  hasDecision,
}: {
  base: number;
  current: number;
  hasDecision: boolean;
}) {
  const delta = current - base;
  const deltaText = delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : "Igual";
  const deltaTone = delta > 0 ? "up" : delta < 0 ? "down" : "same";

  return (
    <div className="calle-meter-bar-wrap">
      <div className="calle-meter-segments" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((idx) => (
          <span
            key={idx}
            className={`calle-meter-seg ${idx <= current ? "is-filled" : ""} ${
              hasDecision && idx > base && idx <= current ? "is-gained" : ""
            }`}
          />
        ))}
      </div>
      <span className="calle-meter-score">
        {current}/5
        {hasDecision && (
          <em className={`calle-meter-delta calle-meter-delta--${deltaTone}`}>{deltaText}</em>
        )}
      </span>
    </div>
  );
}

function HandsOnLab({ mission }: { mission: CommunityMission }) {
  const [activePieces, setActivePieces] = useState<string[]>(["foto-oficio"]);
  const [timesPerDay, setTimesPerDay] = useState<number>(18);
  const [minutesEach, setMinutesEach] = useState<number>(6);
  const [fixedChannels, setFixedChannels] = useState<string[]>([]);

  if (mission.lab.kind === "offer-builder") {
    const pieces = mission.lab.pieces;
    const enabledCount = pieces.filter((p) => activePieces.includes(p.id)).length;
    const remainingDoubts = pieces.length - enabledCount;

    return (
      <div className="calle-lab" aria-label={mission.lab.title}>
        <div className="calle-lab-head">
          <span className="taller-mono-kicker">Acto II · Practica con tus manos</span>
          <h4>{mission.lab.title}</h4>
          <p>{mission.lab.instruction}</p>
        </div>

        <div className="calle-lab-split">
          <div className="calle-lab-controls" role="group" aria-label="Elementos de una oferta clara">
            {pieces.map((piece) => {
              const isOn = activePieces.includes(piece.id);
              return (
                <button
                  key={piece.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isOn}
                  className={`calle-toggle-btn ${isOn ? "is-on" : ""}`}
                  onClick={() =>
                    setActivePieces((prev) =>
                      prev.includes(piece.id)
                        ? prev.filter((id) => id !== piece.id)
                        : [...prev, piece.id],
                    )
                  }
                >
                  <span className="calle-toggle-box" aria-hidden="true">
                    {isOn ? "✓" : "+"}
                  </span>
                  <span className="calle-toggle-copy">
                    <strong>{piece.label}</strong>
                    <small>{piece.doubtRemoved}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calle-phone-preview" aria-live="polite">
            <div className="calle-phone-top">
              <span>Vista del cliente en celular</span>
              <span
                className={`taller-tag ${
                  remainingDoubts === 0 ? "taller-tag--monte" : "taller-tag--grana"
                }`}
              >
                {remainingDoubts === 0
                  ? "0 dudas · Listo para pedir"
                  : `${remainingDoubts} ${remainingDoubts === 1 ? "duda frena" : "dudas frenan"} el pedido`}
              </span>
            </div>
            <div className="calle-phone-body">
              <p className="calle-phone-shop">Bruma Textil · Oaxaca</p>
              <ul className="calle-phone-lines">
                {pieces.map((piece) => {
                  const isOn = activePieces.includes(piece.id);
                  return (
                    <li key={piece.id} className={isOn ? "is-present" : "is-missing"}>
                      {isOn ? piece.previewLine : `Falta: ${piece.label.replace(/^\d+\.\s*/, "")}`}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mission.lab.kind === "time-lab") {
    const monthlyHours = Math.round(((timesPerDay * minutesEach * 22) / 60) * 10) / 10;
    const orderedHours = Math.round(((timesPerDay * Math.max(1, Math.round(minutesEach / 3)) * 22) / 60) * 10) / 10;
    const savedHours = Math.max(0, Math.round((monthlyHours - orderedHours) * 10) / 10);
    const workdaysEquivalent = Math.max(1, Math.min(12, Math.round(monthlyHours / 4)));

    return (
      <div className="calle-lab" aria-label={mission.lab.title}>
        <div className="calle-lab-head">
          <span className="taller-mono-kicker">Acto II · Practica con tus manos</span>
          <h4>{mission.lab.title}</h4>
          <p>{mission.lab.instruction}</p>
        </div>

        <div className="calle-lab-split">
          <div className="calle-time-selectors">
            <div>
              <p className="calle-selector-label">¿Cuántas veces al día se repite?</p>
              <div className="calle-chip-row" role="group" aria-label="Veces al día">
                {mission.lab.presetsTimesPerDay.map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={timesPerDay === val}
                    className={`calle-num-chip ${timesPerDay === val ? "is-selected" : ""}`}
                    onClick={() => setTimesPerDay(val)}
                  >
                    {val} veces
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="calle-selector-label">¿Cuántos minutos te toma cada vez?</p>
              <div className="calle-chip-row" role="group" aria-label="Minutos por vez">
                {mission.lab.presetsMinutesEach.map((val) => (
                  <button
                    key={val}
                    type="button"
                    aria-pressed={minutesEach === val}
                    className={`calle-num-chip ${minutesEach === val ? "is-selected" : ""}`}
                    onClick={() => setMinutesEach(val)}
                  >
                    {val} min
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="calle-time-readout" aria-live="polite">
            <p className="calle-time-big">
              <strong>{monthlyHours} horas al mes</strong> dedicadas solo a repetir esa tarea.
            </p>
            <div className="calle-hour-blocks" aria-hidden="true">
              {Array.from({ length: 12 }, (_, idx) => (
                <span
                  key={idx}
                  className={`calle-hour-cell ${idx < workdaysEquivalent ? "is-busy" : ""}`}
                />
              ))}
            </div>
            <p className="calle-time-note">
              Si ordenas el proceso en 5 pasos y usas respuestas listas (bajando a{" "}
              {Math.max(1, Math.round(minutesEach / 3))} min por vez), liberarías cerca de{" "}
              <strong>{savedHours} horas al mes</strong> sin pagar suscripciones.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const items = mission.lab.contradictions;
  const alignedCount = fixedChannels.length;
  const pct = Math.round((alignedCount / items.length) * 100);

  return (
    <div className="calle-lab" aria-label={mission.lab.title}>
      <div className="calle-lab-head">
        <span className="taller-mono-kicker">Acto II · Practica con tus manos</span>
        <h4>{mission.lab.title}</h4>
        <p>{mission.lab.instruction}</p>
      </div>

      <div className="calle-inspector-top" aria-live="polite">
        <span>Coherencia ante un cliente desconocido:</span>
        <strong className={alignedCount === items.length ? "is-complete" : ""}>
          {pct}% ({alignedCount} de {items.length} puntos alineados)
        </strong>
      </div>

      <div className="calle-inspector-grid" role="group" aria-label="Puntos de presencia local">
        {items.map((item) => {
          const isFixed = fixedChannels.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isFixed}
              className={`calle-channel-card ${isFixed ? "is-fixed" : ""}`}
              onClick={() =>
                setFixedChannels((prev) =>
                  prev.includes(item.id)
                    ? prev.filter((x) => x !== item.id)
                    : [...prev, item.id],
                )
              }
            >
              <span className="calle-channel-head">
                <span className="taller-mono-kicker">{item.channel}</span>
                <span className={`taller-tag ${isFixed ? "taller-tag--monte" : "taller-tag--grana"}`}>
                  {isFixed ? "Unificado ✓" : "Toca para corregir"}
                </span>
              </span>
              <strong>{isFixed ? item.fixedLabel : item.brokenLabel}</strong>
              <small>{item.impact}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const MAP_SHOP_LABELS = ["Bruma Textil", "La Raíz", "Esquina Viva"];

export function CalleVivaSimulator({
  cuaderno,
  onUpdateCuaderno,
}: {
  cuaderno: CuadernoState;
  onUpdateCuaderno: (updater: (prev: CuadernoState) => CuadernoState) => void;
}) {
  const [activeMissionId, setActiveMissionId] = useState<string>(COMMUNITY_MISSIONS[0].id);

  const mission =
    COMMUNITY_MISSIONS.find((m) => m.id === activeMissionId) || COMMUNITY_MISSIONS[0];
  const saved = cuaderno.missions[mission.id] || {};
  const chosenOption = mission.decision.options.find((o) => o.id === saved.decisionId);
  const chosenRetrieval = mission.comprehension.retrieval.options.find(
    (o) => o.id === saved.retrievalId,
  );

  const currentMeters: BusinessMeters = chosenOption
    ? chosenOption.metersAfter
    : mission.initialMeters;
  const currentBubble = chosenOption ? chosenOption.customerBubble : mission.initialBubble;
  const currentMood = chosenOption ? chosenOption.sceneMood : "initial";

  const relatedResource = COMMUNITY_RESOURCES.find(
    (r): r is VerifiedCommunityResource =>
      r.status === "verified" && r.id === mission.relatedResourceId,
  );

  const setMissionPatch = (patch: Partial<MissionSavedState>) => {
    onUpdateCuaderno((prev) => {
      const currentMissionState = prev.missions[mission.id] || {};
      const merged: MissionSavedState = { ...currentMissionState, ...patch };
      const chosenRet = mission.comprehension.retrieval.options.find(
        (o) => o.id === merged.retrievalId,
      );
      if (merged.decisionId && chosenRet?.isCorrect) {
        merged.solved = true;
      }
      return {
        ...prev,
        missions: {
          ...prev.missions,
          [mission.id]: merged,
        },
      };
    });
  };

  const completedCount = COMMUNITY_MISSIONS.filter((item) => cuaderno.missions[item.id]?.solved).length;
  const missionIndex = COMMUNITY_MISSIONS.indexOf(mission);
  const nextMission = [...COMMUNITY_MISSIONS.slice(missionIndex + 1), ...COMMUNITY_MISSIONS.slice(0, missionIndex)]
    .find((item) => !cuaderno.missions[item.id]?.solved);

  function selectShop(item: CommunityMission, moveFocus = false) {
    setActiveMissionId(item.id);
    if (moveFocus) document.getElementById(`tab-${item.id}`)?.focus();
  }

  function handleShopKeys(event: KeyboardEvent<HTMLDivElement>) {
    const last = COMMUNITY_MISSIONS.length - 1;
    let target: number;
    switch (event.key) {
      case "ArrowLeft": target = missionIndex === 0 ? last : missionIndex - 1; break;
      case "ArrowRight": target = missionIndex === last ? 0 : missionIndex + 1; break;
      case "Home": target = 0; break;
      case "End": target = last; break;
      default: return;
    }
    event.preventDefault();
    selectShop(COMMUNITY_MISSIONS[target], true);
  }

  return (
    <div className="calle-simulator">
      <div className="calle-map">
        <div className="calle-map-header">
          <div>
            <h3>Explora el barrio</h3>
            <p>Elige un local. Juega una carta y acierta la pregunta para resolver su reto.</p>
          </div>
          <p className="calle-map-progress" role="status">
            <strong>{completedCount} de {COMMUNITY_MISSIONS.length}</strong> retos resueltos
          </p>
        </div>
        <div className="calle-map-scene">
          <img
            src="/aprende/calle-viva-mapa.webp"
            srcSet="/aprende/calle-viva-mapa-sm.webp 600w, /aprende/calle-viva-mapa.webp 1200w"
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 90vw, 1100px"
            alt=""
            width="1200"
            height="800"
            loading="lazy"
            decoding="async"
          />
          <div className="calle-map-shops" role="tablist" aria-label="Locales de La Calle Viva" onKeyDown={handleShopKeys}>
            {COMMUNITY_MISSIONS.map((item, index) => {
              const isSelected = item.id === mission.id;
              const isSolved = Boolean(cuaderno.missions[item.id]?.solved);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className={`calle-map-shop${isSelected ? " is-active" : ""}${isSolved ? " is-solved" : ""}`}
                  onClick={() => selectShop(item)}
                >
                  <span className="calle-map-marker" aria-hidden="true">{isSolved ? "✓" : index + 1}</span>
                  <span className="calle-map-label">{MAP_SHOP_LABELS[index]}</span>
                  {isSolved && <span className="calle-map-status">, reto resuelto</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="calle-map-caption">
          <div>
            <strong>{mission.shopName}</strong>
            <p>{mission.title} · {mission.duration}</p>
          </div>
          <div className="calle-map-actions">
            <a className="taller-btn taller-btn--primary" href="#dos-dias-en-esquina-viva">Jugar dos días</a>
            <a className="taller-btn taller-btn--outline" href="#turno-del-barrio">Jugar un turno</a>
            <a className="taller-btn taller-btn--outline" href={`#panel-${mission.id}`}>
              {saved.solved ? "Revisar el reto" : "Entrar al reto"}
            </a>
          </div>
        </div>
      </div>

      <EsquinaVivaDosDias
        onSaveFieldTask={() =>
          onUpdateCuaderno((prev) => ({
            ...prev,
            focusRouteId: "mejorar-mi-presencia-digital",
            esquinaFieldTask: prev.esquinaFieldTask ?? "pending",
          }))
        }
      />
      <CalleVivaTurno />

      {COMMUNITY_MISSIONS.filter((item) => item.id !== mission.id).map((item) => (
        <div
          key={item.id}
          id={`panel-${item.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${item.id}`}
          hidden
        />
      ))}
      <article
        className="calle-board"
        role="tabpanel"
        id={`panel-${mission.id}`}
        aria-labelledby={`tab-${mission.id}`}
        tabIndex={-1}
      >
        <header className="calle-board-header">
          <div>
            <p className="taller-mono-kicker">{mission.placeLabel}</p>
            <h3>{mission.title}</h3>
            <p className="calle-hook">{mission.hookQuestion}</p>
          </div>
          <div className="calle-signals">
            {mission.curiosity.signals.map((sig) => (
              <div key={sig.label} className={`calle-signal calle-signal--${sig.tone}`}>
                <strong>{sig.value}</strong>
                <span>{sig.label}</span>
              </div>
            ))}
          </div>
        </header>

        <p className="calle-story-context">{mission.curiosity.context}</p>

        {/* Escenario Vivo (Minami Lane) + Medidores de Recursos (Reigns/Council) */}
        <div className="calle-stage-grid">
          <div className="calle-stage-visual">
            <CalleVivaSceneSvg routeId={mission.routeId} mood={currentMood} />
            <blockquote className={`calle-speech calle-speech--${currentMood}`} aria-live="polite">
              <header>
                <strong>{currentBubble.speaker}</strong>
                <span> · {currentBubble.role}</span>
              </header>
              <p>{currentBubble.quote}</p>
            </blockquote>
          </div>

          <aside className="calle-meters-card" aria-label="Indicadores del negocio en la simulación">
            <div className="calle-meters-head">
              <span className="taller-mono-kicker">Pulso del local</span>
              <span className="calle-sim-disclaimer">Simulación pedagógica</span>
            </div>
            <dl className="calle-meters-list">
              {METER_DEFINITIONS.map((m) => (
                <div key={m.key} className="calle-meter-item">
                  <dt>
                    <strong>{m.label}</strong>
                    <small>{m.hint}</small>
                  </dt>
                  <dd>
                    <MeterSegments
                      base={mission.initialMeters[m.key]}
                      current={currentMeters[m.key]}
                      hasDecision={Boolean(chosenOption)}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        {/* ACTO I · CARTAS DE DECISIÓN */}
        <div className="calle-act">
          <div className="calle-act-head">
            <span className="taller-mono-kicker">Acto I · Toma una decisión</span>
            <h4>{mission.decision.prompt}</h4>
          </div>

          <div className="calle-cards-deck" role="group" aria-label="Cartas de decisión">
            {mission.decision.options.map((opt) => {
              const isSelected = saved.decisionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`calle-dilemma-card ${isSelected ? "is-selected" : ""} ${
                    isSelected && opt.isRecommended ? "is-recommended" : ""
                  }`}
                  onClick={() => setMissionPatch({ decisionId: opt.id })}
                >
                  <span className="calle-card-ornament">
                    <span>Carta {opt.roman}</span>
                    <span>{opt.effortTag}</span>
                  </span>
                  <strong className="calle-card-title">{opt.label}</strong>
                  <span className="calle-card-hyp">{opt.hypothesis}</span>
                  <span className="calle-card-cta">
                    {isSelected ? "Carta en juego ✓" : "Probar esta carta →"}
                  </span>
                </button>
              );
            })}
          </div>

          {chosenOption && (
            <div
              className={`calle-consequence-panel ${
                chosenOption.isRecommended ? "is-recommended" : "is-caution"
              }`}
              aria-live="polite"
            >
              <div className="calle-consequence-top">
                <span className="taller-mono-kicker">
                  Qué ocurre al jugar la Carta {chosenOption.roman} · Ejemplo hipotético (no garantiza resultados)
                </span>
                <h5>{chosenOption.consequenceTitle}</h5>
                <p>{chosenOption.consequenceDetail}</p>
              </div>
              <div className="calle-ba-grid">
                {chosenOption.beforeAfter.map((row) => (
                  <div key={row.label} className="calle-ba-item">
                    <span>{row.label}</span>
                    <p>
                      Antes: <strong>{row.before}</strong> → Después: <strong>{row.after}</strong>
                    </p>
                  </div>
                ))}
              </div>
              <p className="calle-lesson-note">
                <strong>Criterio CÍDIKS:</strong> {chosenOption.feedback}
              </p>
            </div>
          )}
        </div>

        {/* ACTO II · MESA DE PRUEBA MANIPULABLE */}
        <HandsOnLab key={mission.id} mission={mission} />

        {/* ACTO III · COMPRENSIÓN Y SELLO DE CRITERIO */}
        <div className="calle-act calle-act--closing">
          <div className="calle-concept-grid">
            <div className="calle-concept-box">
              <span className="taller-mono-kicker">Raíz del problema</span>
              <h4>{mission.comprehension.conceptName}</h4>
              <p>{mission.comprehension.explanation}</p>
              <p className="calle-concept-example">{mission.comprehension.concreteExample}</p>
            </div>

            <div className="calle-retrieval-box">
              <span className="taller-mono-kicker">Acto III · Comprueba tu criterio</span>
              <p className="calle-retrieval-q">
                <strong>{mission.comprehension.retrieval.prompt}</strong>
              </p>
              <div className="calle-retrieval-opts" role="group" aria-label="Comprobación de criterio">
                {mission.comprehension.retrieval.options.map((opt) => {
                  const isPicked = saved.retrievalId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isPicked}
                      className={`calle-retrieval-btn ${isPicked ? "is-picked" : ""} ${
                        isPicked ? (opt.isCorrect ? "is-right" : "is-review") : ""
                      }`}
                      onClick={() => setMissionPatch({ retrievalId: opt.id })}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {chosenRetrieval && (
                <p
                  className={`calle-retrieval-feedback ${
                    chosenRetrieval.isCorrect ? "is-right" : "is-review"
                  }`}
                  aria-live="polite"
                >
                  {chosenRetrieval.explanation}
                </p>
              )}
            </div>
          </div>

          {saved.solved && (
            <div className="calle-map-finish">
              <div>
                <strong>{nextMission ? "¡Local resuelto!" : "¡Completaste La Calle Viva!"}</strong>
                <p>{nextMission ? "El siguiente local tiene otra decisión para practicar." : "Lleva lo aprendido a tu negocio con el plan de siete días."}</p>
              </div>
              {nextMission ? (
                <button type="button" className="taller-btn taller-btn--primary" onClick={() => selectShop(nextMission, true)}>
                  Visitar {nextMission.shopName}
                </button>
              ) : (
                <a className="taller-btn taller-btn--primary" href="#mi-cuaderno">Abrir mi cuaderno</a>
              )}
            </div>
          )}

          <footer className="calle-board-footer">
            <div>
              <span className="taller-mono-kicker">Habilidad trabajada</span>
              <strong>{mission.skillPracticed}</strong>
            </div>
            <div className="calle-footer-links">
              <a className="taller-btn taller-btn--outline" href={`#${mission.routeId}`}>
                Ir a la ruta completa ↓
              </a>
              {relatedResource && (
                <a
                  className="taller-btn taller-btn--ghost"
                  href={`#recurso-${relatedResource.id}`}
                >
                  Ficha oficial: {COMMUNITY_INSTITUTIONS[relatedResource.institutionId].name} ↓
                </a>
              )}
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}

export function MiCuadernoPanel({
  cuaderno,
  onUpdateCuaderno,
  onResetCuaderno,
}: {
  cuaderno: CuadernoState;
  onUpdateCuaderno: (updater: (prev: CuadernoState) => CuadernoState) => void;
  onResetCuaderno: () => void;
}) {
  const [copyMessage, setCopyMessage] = useState<string>("");
  const summaryRef = useRef<HTMLPreElement>(null);

  const activeRoute =
    COMMUNITY_ROUTES.find((r) => r.id === cuaderno.focusRouteId) || COMMUNITY_ROUTES[0];
  const activeRouteGuides = guidesForRoute(activeRoute);
  const fieldTask = activeRoute.id === "mejorar-mi-presencia-digital" ? cuaderno.esquinaFieldTask : undefined;

  const solvedCount = COMMUNITY_MISSIONS.filter((m) => cuaderno.missions[m.id]?.solved).length;
  const totalSteps = COMMUNITY_ROUTES.reduce((acc, r) => acc + r.activity.steps.length, 0);

  const doneInActiveRoute = activeRoute.activity.steps.filter((_, idx) =>
    cuaderno.completedSteps.includes(`${activeRoute.id}:${idx}`),
  ).length;

  const plainTextPlan = [
    `MI CUADERNO DE TALLER · CÍDIKS COMUNIDAD`,
    `Giro de mi negocio: ${cuaderno.giro}`,
    `Ruta prioritaria esta semana: ${activeRoute.title}`,
    `Actividad de 7 días: ${activeRoute.activity.title} (${activeRoute.activity.duration})`,
    `Avance en esta actividad: ${doneInActiveRoute} de ${activeRoute.activity.steps.length} pasos`,
    ``,
    `Pasos para mi semana:`,
    ...activeRoute.activity.steps.map((step, idx) => {
      const done = cuaderno.completedSteps.includes(`${activeRoute.id}:${idx}`);
      return `${done ? "[✓]" : "[ ]"} ${idx + 1}. ${step}`;
    }),
    ``,
    `Cómo comprobar que aprendí: ${activeRoute.learningCriterion}`,
    ...(fieldTask ? ["", `Prueba de Esquina Viva: ${fieldTask === "done" ? "[✓]" : "[ ]"} ${ESQUINA_FIELD_TASK}`] : []),
    `Guías leídas: ${cuaderno.readGuides.length}/10 · Simulaciones resueltas: ${solvedCount}/3`,
  ].join("\n");

  const handleCopySummary = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("unavailable");
      await navigator.clipboard.writeText(plainTextPlan);
      setCopyMessage("Plan copiado al portapapeles. Pégalo en tus Notas o en tu propio WhatsApp.");
    } catch {
      if (summaryRef.current) {
        const range = document.createRange();
        range.selectNodeContents(summaryRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyMessage("El texto quedó seleccionado abajo para que lo copies manualmente.");
    }
  };

  return (
    <div className="cuaderno-layout">
      <aside className="cuaderno-sidebar" aria-label="Perfil de tu cuaderno local">
        <div className="cuaderno-card">
          <span className="taller-mono-kicker">Privacidad total</span>
          <h3>Tu mesa personal</h3>
          <p className="cuaderno-privacy-note">
            Lo que marques aquí se guarda solo en este navegador. No abrimos cuentas ni recibimos tus respuestas.
          </p>

          <div className="cuaderno-block">
            <p className="cuaderno-label">1. Giro más cercano a tu oficio</p>
            <div className="cuaderno-chips" role="group" aria-label="Giro de tu negocio">
              {GIRO_OPTIONS.map((giro) => (
                <button
                  key={giro}
                  type="button"
                  aria-pressed={cuaderno.giro === giro}
                  className={`cuaderno-chip ${cuaderno.giro === giro ? "is-selected" : ""}`}
                  onClick={() => onUpdateCuaderno((prev) => ({ ...prev, giro }))}
                >
                  {giro}
                </button>
              ))}
            </div>
          </div>

          <div className="cuaderno-block">
            <p className="cuaderno-label">2. Ruta en la que te enfocas hoy</p>
            <div className="cuaderno-route-picks" role="group" aria-label="Ruta enfocada">
              {COMMUNITY_ROUTES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={cuaderno.focusRouteId === r.id}
                  className={`cuaderno-route-btn ${cuaderno.focusRouteId === r.id ? "is-selected" : ""}`}
                  onClick={() => onUpdateCuaderno((prev) => ({ ...prev, focusRouteId: r.id }))}
                >
                  {r.title}
                </button>
              ))}
            </div>
          </div>

          <dl className="cuaderno-stats">
            <div>
              <dt>Locales resueltos</dt>
              <dd>{solvedCount} / 3</dd>
            </div>
            <div>
              <dt>Guías leídas</dt>
              <dd>{cuaderno.readGuides.length} / 10</dd>
            </div>
            <div>
              <dt>Pasos de campo</dt>
              <dd>{cuaderno.completedSteps.length} / {totalSteps}</dd>
            </div>
          </dl>
        </div>
      </aside>

      <div className="cuaderno-canvas">
        <div className="cuaderno-card">
          <div className="cuaderno-canvas-head">
            <div>
              <span className="taller-mono-kicker">Bitácora activa · {cuaderno.giro}</span>
              <h3>{activeRoute.title}: {activeRoute.activity.title}</h3>
            </div>
            <span className="taller-tag taller-tag--ocre">
              {doneInActiveRoute} de {activeRoute.activity.steps.length} pasos listos
            </span>
          </div>

          <p className="cuaderno-goal">{activeRoute.learningGoal}</p>

          <div className="cuaderno-steps-list" role="group" aria-label={`Pasos de ${activeRoute.activity.title}`}>
            {activeRoute.activity.steps.map((step, idx) => {
              const stepKey = `${activeRoute.id}:${idx}`;
              const isDone = cuaderno.completedSteps.includes(stepKey);
              return (
                <button
                  key={stepKey}
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  className={`cuaderno-step-btn ${isDone ? "is-done" : ""}`}
                  onClick={() =>
                    onUpdateCuaderno((prev) => ({
                      ...prev,
                      completedSteps: prev.completedSteps.includes(stepKey)
                        ? prev.completedSteps.filter((k) => k !== stepKey)
                        : [...prev.completedSteps, stepKey],
                    }))
                  }
                >
                  <span className="cuaderno-check" aria-hidden="true">
                    {isDone ? "✓" : idx + 1}
                  </span>
                  <span>{step}</span>
                </button>
              );
            })}
          </div>

          {fieldTask && (
            <div className="cuaderno-block">
              <p className="cuaderno-label">Prueba de Esquina Viva</p>
              <button
                type="button"
                role="checkbox"
                aria-checked={fieldTask === "done"}
                className={`cuaderno-step-btn${fieldTask === "done" ? " is-done" : ""}`}
                onClick={() => onUpdateCuaderno((prev) => ({
                  ...prev,
                  esquinaFieldTask: prev.esquinaFieldTask === "done" ? "pending" : "done",
                }))}
              >
                <span className="cuaderno-check" aria-hidden="true">{fieldTask === "done" ? "✓" : "○"}</span>
                <span>{ESQUINA_FIELD_TASK}</span>
              </button>
            </div>
          )}

          <div className="cuaderno-guides-mini">
            <p className="cuaderno-label">Saberes de esta ruta en tu lectura:</p>
            <div className="cuaderno-guide-pills">
              {activeRouteGuides.map((g) => {
                const isRead = cuaderno.readGuides.includes(g.slug);
                return (
                  <button
                    key={g.slug}
                    type="button"
                    role="checkbox"
                    aria-checked={isRead}
                    className={`cuaderno-chip ${isRead ? "is-selected" : ""}`}
                    onClick={() =>
                      onUpdateCuaderno((prev) => ({
                        ...prev,
                        readGuides: prev.readGuides.includes(g.slug)
                          ? prev.readGuides.filter((s) => s !== g.slug)
                          : [...prev.readGuides, g.slug],
                      }))
                    }
                  >
                    {isRead ? "✓ " : ""}{g.title}
                  </button>
                );
              })}
            </div>
          </div>

          <details className="cuaderno-export">
            <summary>Ver texto listo para copiar a tu libreta o celular</summary>
            <pre ref={summaryRef} className="cuaderno-pre">
              {plainTextPlan}
            </pre>
          </details>

          <div className="cuaderno-actions">
            <button type="button" className="taller-btn taller-btn--primary" onClick={handleCopySummary}>
              Copiar mi plan de 7 días
            </button>
            <button type="button" className="taller-btn taller-btn--ghost" onClick={onResetCuaderno}>
              Reiniciar cuaderno
            </button>
          </div>
          {copyMessage && (
            <p className="cuaderno-copy-status" role="status" aria-live="polite">
              {copyMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
