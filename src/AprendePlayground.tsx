import { useState } from "react";
import { EXPLORE_CARDS, LEARNING_MODES, type LearningModeId } from "./lab-explore.ts";
import { INITIAL_SKILLS, ZERO_CAPITAL_TURNS } from "./lab-zero-capital.ts";
import type { SimulationScenario } from "./lab-simulator.ts";
import { chooseZero, replayStrategy, replayZero, zeroBalance, type StrategyState, type ZeroState } from "./aprende-games.ts";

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

export function AprendeStrategy({ scenario, state, onChange, onSave }: { scenario: SimulationScenario; state: StrategyState; onChange: (next: StrategyState) => void; onSave: (title: string, text: string) => boolean | void }) {
  const selected = scenario.decisions.find((item) => item.id === state.selectedId);
  const [notice, setNotice] = useState("");
  const save = () => {
    if (!selected || !state.reflection.trim()) return;
    const result = onSave(scenario.title, `Caso ficticio: ${scenario.context}\n\nMi estrategia: ${selected.label}\nMi razón: ${state.reason || "Sin anotar"}\n\nConsecuencia simulada: ${selected.consequenceDetail}\n\nMi siguiente paso: ${state.reflection}`);
    setNotice(result === false ? "El trabajo sigue en esta sesión, pero no se pudo guardar en el navegador. Descarga un respaldo." : "Estrategia añadida a Mi espacio. Puedes editar tus ideas y guardar otra versión.");
  };
  return <article className="aprende-game" aria-labelledby={`title-${scenario.id}`}>
    <p className="aprende-kicker">{scenario.badge}</p><h2 id={`title-${scenario.id}`}>{scenario.title}</h2>
    <p className="aprende-case-label">Caso ficticio para comparar decisiones. Los indicadores son ilustrativos.</p>
    <div className="aprende-game-status"><span>{state.explored.length} de {scenario.decisions.length} estrategias exploradas</span><span>{state.revealed ? "Observa y aplica" : "Elige con una razón"}</span></div>
    {!state.revealed ? <>
      <div className="aprende-case"><p><strong>Tu rol:</strong> {scenario.role}</p><p>{scenario.context}</p><p><strong>Tu objetivo:</strong> {scenario.goal}</p><details><summary>Recursos y límites del caso</summary><ul>{[...scenario.resources, ...scenario.constraints].map((item) => <li key={item}>{item}</li>)}</ul></details></div>
      <div className="aprende-options" role="group" aria-label="Elige una estrategia">{scenario.decisions.map((option) => <button type="button" className="aprende-option" key={option.id} aria-pressed={selected?.id === option.id} onClick={() => onChange({ ...state, selectedId: option.id })}><strong>{option.label}</strong><span>{option.hypothesis.replace(/^Hipótesis: /, "")}</span></button>)}</div>
      <label className="aprende-field">¿Por qué probarías esa estrategia?<textarea value={state.reason} onChange={(e) => onChange({ ...state, reason: e.target.value })} placeholder="Anota el dato o la restricción que pesó en tu decisión." /></label>
      <button type="button" className="aprende-btn" disabled={!selected || !state.reason.trim()} onClick={() => onChange({ ...state, revealed: true, explored: [...new Set([...state.explored, selected!.id])] })}>Ver qué sucede</button>
    </> : selected && <>
      <div className="aprende-result" role="status"><h3>{selected.consequenceTitle.replace(/^Ejemplo hipotético: /, "")}</h3><p>{selected.consequenceDetail.replace(/^Ejemplo hipotético(?: \(no empírico\))?: /, "")}</p><dl className="aprende-meters">{selected.indicators.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl><p>{selected.feedback}</p></div>
      <label className="aprende-field">{scenario.reflectionPrompt}<textarea value={state.reflection} onChange={(e) => onChange({ ...state, reflection: e.target.value })} placeholder="Deja una acción concreta que puedas revisar después." /></label>
      <p className="aprende-transfer"><strong>Llévalo a tu contexto:</strong> {scenario.realWorldTransfer}</p>
      <div className="aprende-actions"><button type="button" className="aprende-btn" disabled={!state.reflection.trim()} onClick={save}>Guardar mi estrategia</button><button type="button" className="aprende-btn aprende-btn--secondary" onClick={() => { onChange(replayStrategy(state)); setNotice(""); }}>Probar otra estrategia</button></div>
      <p role="status">{notice}</p>{notice && <a className="aprende-back-link" href="#mi-espacio">Ver mis trabajos</a>}<p className="aprende-fine">Explorar alternativas no certifica dominio. Revisa la razón y el producto que puedes aplicar.</p>
    </>}
    {state.attempts.length > 0 && <details className="aprende-attempts"><summary>Comparar mis estrategias anteriores</summary>{state.attempts.map((attempt, i) => <article key={i}><h4>{scenario.decisions.find((d) => d.id === attempt.selectedId)?.label || "Estrategia anterior"}</h4><p className="aprende-preline"><strong>Mi razón:</strong> {attempt.reason || "Sin anotar"}</p><p className="aprende-preline"><strong>Mi reflexión:</strong> {attempt.reflection || "Sin anotar"}</p></article>)}</details>}
  </article>;
}

export function AprendeZeroLab({ state, onChange, onSave }: { state: ZeroState; onChange: (next: ZeroState) => void; onSave: (title: string, text: string) => boolean | void }) {
  const balance = zeroBalance(state.choices);
  const index = state.revealed ? state.choices.length - 1 : state.choices.length;
  const turn = ZERO_CAPITAL_TURNS[index];
  const selected = turn?.choices.find((item) => item.id === state.choices[index]);
  const noTime = !!turn && !state.revealed && turn.choices.every((item) => balance.time + item.deltaTime < 0);
  const [notice, setNotice] = useState("");
  const save = () => {
    if (!state.reflection.trim()) return;
    const decisions = state.choices.map((id, i) => `${i + 1}. ${ZERO_CAPITAL_TURNS[i]?.choices.find((item) => item.id === id)?.label || id}`).join("\n");
    const result = onSave("Mi primer acuerdo · Empezar desde cero", `SIMULACIÓN, no ingresos reales.\nHabilidad: ${INITIAL_SKILLS.find((s) => s.id === state.skill)?.label || "Sin elegir"}\n${decisions}\nSaldo simulado: $${balance.capital} MXN; tiempo disponible: ${balance.time} h.\n\nMi siguiente paso: ${state.reflection}`);
    setNotice(result === false ? "El plan sigue en esta sesión, pero no se pudo guardar en el navegador. Descarga un respaldo." : "Plan añadido a Mi espacio.");
  };
  return <article className="aprende-game" aria-labelledby="cero-title">
    <p className="aprende-kicker">Emprendimiento · 3 turnos</p><h2 id="cero-title">Empezar desde cero</h2><p>Empiezas con $0 y 10 horas. Decide qué intercambias, cómo presentas tu oferta y cuánto trabajo puedes aceptar.</p>
    <p className="aprende-case-label">Simulación: el dinero y la confianza son valores del juego; no predicen ingresos ni respuestas reales.</p>
    <dl className="aprende-meters"><div><dt>Saldo simulado</dt><dd>${balance.capital} MXN</dd></div><div><dt>Tiempo disponible</dt><dd>{balance.time} h</dd></div><div><dt>Confianza del caso</dt><dd>{balance.trust}/100</dd></div></dl>
    {!state.skill ? <><h3>¿Con qué habilidad quieres practicar?</h3><div className="aprende-options">{INITIAL_SKILLS.map((skill) => <button type="button" key={skill.id} className="aprende-option" onClick={() => onChange({ ...state, skill: skill.id })}><strong>{skill.label}</strong><span>{skill.asset}</span></button>)}</div></> : state.finished ? <>
      <div className="aprende-result"><h3>Ya tienes un recorrido para revisar</h3><p>Completaste {state.choices.length} de 3 turnos. Compara lo que obtuviste con las horas que comprometiste: un acuerdo también necesita poder cumplirse.</p><ol>{state.choices.map((id, i) => <li key={id}>{ZERO_CAPITAL_TURNS[i]?.choices.find((item) => item.id === id)?.label}</li>)}</ol></div>
      <div className="aprende-field"><label htmlFor="cero-legado-acuerdo">¿Qué acuerdo pequeño propondrías y qué límite pondrías?</label><textarea id="cero-legado-acuerdo" value={state.reflection} onChange={(e) => onChange({ ...state, reflection: e.target.value })} placeholder="Puedo aportar… A cambio necesito… Entregaría… en… horas." /></div>
      <div className="aprende-actions"><button type="button" className="aprende-btn" onClick={save} disabled={!state.reflection.trim()}>Guardar mi plan</button><button type="button" className="aprende-btn aprende-btn--secondary" onClick={() => { onChange(replayZero(state)); setNotice(""); }}>Jugar otra estrategia</button></div><p role="status">{notice}</p>
    </> : turn && <>
      <div className="aprende-game-status"><span>Turno {index + 1} de 3</span><span>{INITIAL_SKILLS.find((s) => s.id === state.skill)?.label}</span></div>
      <h3>{turn.title.replace(/^Turno \d · /, "")}</h3><p>{index === 1 ? "Con lo que hiciste en el primer turno, elige cómo presentarías tu oferta. Cada acción usa parte de tu tiempo." : turn.situation}</p>
      {!state.revealed ? <><div className="aprende-options" role="group" aria-label={`Decisiones del turno ${index + 1}`}>{turn.choices.map((choice) => <button type="button" className="aprende-option" key={choice.id} disabled={balance.time + choice.deltaTime < 0} onClick={() => onChange(chooseZero(state, choice.id))}><strong>{choice.label}</strong><span>{Math.abs(choice.deltaTime)} horas de trabajo · {choice.rationale}</span>{balance.time + choice.deltaTime < 0 && <em>Necesitas {Math.abs(choice.deltaTime)} h y te quedan {balance.time} h.</em>}</button>)}</div>{noTime && <div className="aprende-result"><p>Esta semana ya no caben las opciones disponibles. También puedes aprender a reconocer el límite.</p><button className="aprende-btn" type="button" onClick={() => onChange({ ...state, finished: true })}>Revisar lo que aprendí</button></div>}</> : selected && <><div className="aprende-result" role="status"><h4>Así cambia este escenario</h4><p>{selected.consequence}</p><p>{selected.feedback}</p></div><button type="button" className="aprende-btn" onClick={() => onChange({ ...state, revealed: false, finished: state.choices.length === 3 })}>{state.choices.length === 3 ? "Revisar mi recorrido" : "Siguiente turno"}</button></>}
    </>}
    {state.attempts.length > 0 && <details className="aprende-attempts"><summary>Comparar mis {state.attempts.length} intentos anteriores</summary>{state.attempts.map((attempt, i) => { const sum = zeroBalance(attempt.choices); return <div key={i}><h4>Intento {i + 1}</h4><p>${sum.capital} MXN simulados · {sum.time} h disponibles · {attempt.choices.length} decisiones</p><p>{attempt.reflection || "Sin reflexión anotada."}</p></div>; })}</details>}
  </article>;
}
