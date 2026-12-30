import { useEffect, useRef, useState } from "react";
import { INITIAL_SKILLS } from "./lab-zero-capital.ts";
import { downloadAprendeText } from "./AprendeNotebook.tsx";
import { advanceZeroJourney, chooseZeroJourney, getZeroEnding, getZeroHistory, getZeroLedger, getZeroScene, getZeroSelectedChoice, replayZeroJourney, type ZeroJourneyState } from "./aprende-zero-journey.ts";

function agreementText(state: ZeroJourneyState) {
  const ledger = getZeroLedger(state);
  const ending = getZeroEnding(state);
  const history = getZeroHistory(state);
  return [
    "MI ACUERDO DE PRUEBA · CÍDIKS",
    "Recorrido ficticio. Los importes y las respuestas pertenecen al caso; no son ingresos ni acuerdos reales.",
    `Habilidad: ${INITIAL_SKILLS.find((item) => item.id === state.skill)?.label || "Sin elegir"}`,
    "",
    ...history.map((step) => `${step.turn}. ${step.label}\n   ${step.consequence}`),
    "",
    `Cierre: ${ending.title}. ${ending.summary}`,
    `Efectivo del caso: $${ledger.cash} MXN. Tiempo disponible: ${ledger.hours} h.`,
    `Horas usadas: ${ledger.hoursSpent}. Horas reservadas: ${ledger.hoursReserved}.`,
    `${ledger.needLabel}: ${ledger.needCovered ? "cubiertas mediante el intercambio del caso" : "pendientes"}.`,
    `Compromisos: ${ledger.commitments.length ? ledger.commitments.map((item) => `${item.label} (${item.hours} h; anticipo de $${item.advance} MXN)`).join("; ") : "ninguno pendiente"}.`,
    "",
    "MI ACUERDO PARA PROBAR (real o imaginado)",
    state.reflection.trim(),
    "",
    "Antes de aplicarlo, confirma las condiciones con la otra persona. Este ejercicio no crea un acuerdo por sí solo.",
  ].join("\n");
}

export function AprendeZeroJourney({ state, onChange, onSave }: {
  state: ZeroJourneyState;
  onChange: (next: ZeroJourneyState) => void;
  onSave: (title: string, text: string) => boolean | void;
}) {
  const ledger = getZeroLedger(state);
  const scene = getZeroScene(state);
  const selected = getZeroSelectedChoice(state);
  const ending = getZeroEnding(state);
  const history = getZeroHistory(state);
  const [notice, setNotice] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const phaseKey = `${state.skill}:${state.choices.join(",")}:${state.revealed}:${state.finished}`;
  const previousPhase = useRef(phaseKey);
  useEffect(() => {
    if (previousPhase.current === phaseKey) return;
    previousPhase.current = phaseKey;
    const frame = window.requestAnimationFrame(() => {
      const target = stepHeading.current;
      if (!target || target.closest("[hidden]")) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [phaseKey]);

  const save = () => {
    if (!state.finished || !state.reflection.trim()) return;
    const result = onSave("Mi acuerdo de prueba · Empezar desde cero", agreementText(state));
    setNotice(result === false ? "Tu acuerdo sigue en esta sesión, pero no se pudo guardar. Descárgalo para conservarlo." : "Acuerdo añadido a Mi espacio.");
  };
  const currentTurn = state.finished ? 3 : scene?.turn || 1;

  return <article className="aprende-game cero-journey" aria-labelledby="cero-juego-title">
    <header className="cero-journey-header">
      <div><p className="aprende-kicker">Una semana · Tres decisiones</p><h2 id="cero-juego-title">Empezar desde cero</h2><p>Tienes una habilidad, $0 y diez horas. Tu proyecto necesita impresiones. ¿Qué acuerdo te sirve y puedes cumplir?</p></div>
      <div className="cero-cidi" aria-hidden="true"><img src="/aprende/cidi-aero-hero-v2.webp" alt="" width="96" height="96" loading="lazy" /><span>Probemos otra forma.</span></div>
    </header>
    <p className="aprende-case-label">Historia ficticia: las respuestas están preparadas para explorar decisiones. Aquí no se gasta dinero real.</p>

    <dl className="aprende-meters cero-ledger" aria-label="Recursos de tu recorrido">
      <div><dt>Efectivo del caso</dt><dd>${ledger.cash} <small>MXN</small></dd></div>
      <div><dt>Tiempo disponible</dt><dd>{ledger.hours} <small>h</small></dd></div>
      <div><dt>Impresiones</dt><dd className="cero-ledger-word">{ledger.needCovered ? "Cubiertas" : "Pendientes"}</dd></div>
      <div><dt>Compromisos</dt><dd className="cero-ledger-word">{ledger.commitments.length ? `${ledger.commitments.length} pendiente${ledger.commitments.length === 1 ? "" : "s"}` : "Ninguno"}</dd></div>
    </dl>
    {ledger.commitments.length > 0 && <aside className="cero-commitments" aria-label="Lo que todavía debes entregar"><strong>Recibiste un anticipo y queda una entrega pendiente.</strong>{ledger.commitments.map((item, index) => <p key={index}>{item.label} · {item.hours} h reservadas · anticipo de ${item.advance} MXN.</p>)}<p>Las horas reservadas ya están descontadas del tiempo disponible.</p></aside>}
    <details className="cero-rules"><summary>Cómo se cuentan mis recursos</summary><p>El efectivo, las impresiones y las horas son recursos distintos. Un intercambio puede cubrir las impresiones sin darte dinero. Enviar una propuesta no genera un cobro.</p><p>De las diez horas del caso, has usado {ledger.hoursSpent} y reservado {ledger.hoursReserved} para compromisos pendientes. Quedan {ledger.hours} disponibles. Las cantidades son reglas de esta historia.</p></details>

    {!state.skill ? <section className="cero-stage">
      <h3 id="cero-juego-paso" tabIndex={-1} ref={stepHeading}>¿Con qué habilidad quieres practicar?</h3>
      <p>Elige una que ya uses o que quieras explorar. La historia adapta lo que puedes ofrecer.</p>
      <div className="aprende-options cero-skill-options">{INITIAL_SKILLS.map((skill) => <button type="button" key={skill.id} className="aprende-option" onClick={() => onChange({ ...state, skill: skill.id })}><strong>{skill.label}</strong><span>{skill.asset}</span></button>)}</div>
    </section> : <>
      <ol className="cero-route" aria-label="Tu recorrido">{["Explora", "Abre una posibilidad", "Decide cómo cerrar"].map((label, index) => <li key={label} data-state={state.finished || index + 1 < currentTurn ? "done" : index + 1 === currentTurn ? "current" : "next"} aria-current={!state.finished && index + 1 === currentTurn ? "step" : undefined}><span aria-hidden="true">{index + 1}</span>{label}</li>)}</ol>
      {state.finished ? <section className="cero-stage cero-ending">
        <p className="aprende-kicker">Tu semana en perspectiva</p>
        <h3 id="cero-juego-paso" tabIndex={-1} ref={stepHeading}>{ending.title}</h3>
        <p>{ending.summary}</p>
        <div className="cero-coach"><strong>Cidi te pregunta</strong><p>{ending.question}</p></div>
        <details className="cero-history"><summary>Ver las decisiones que me trajeron aquí</summary><ol>{history.map((step) => <li key={step.turn}><strong>{step.label}</strong><p>{step.consequence}</p></li>)}</ol></details>
        <div className="cero-transfer">
          <h4>Llévate un acuerdo que puedas explicar</h4>
          <p>Puede ser real o imaginado. Escribe qué aportas, qué necesitas a cambio, cuántas horas aceptas y qué queda fuera.</p>
          <p className="aprende-fine">{ending.nextStep}</p>

          <details className="cero-rules cero-agreement-guide">
            <summary>Necesito ayuda para escribir mi acuerdo</summary>
            <p>Una propuesta clara no obliga a nadie hasta que ambas personas confirmen sus condiciones. Puedes usar esta guía y cambiarla con tus palabras.</p>
            <ol>
              <li>¿Qué aportarás y cómo sabrán que está terminado?</li>
              <li>¿Qué recibirás a cambio y quién lo confirmará?</li>
              <li>¿Cuánto tiempo necesitas y cuándo revisarían la entrega?</li>
              <li>¿Qué no incluye y qué harás si cambian las condiciones?</li>
            </ol>
            <button type="button" className="aprende-btn aprende-btn--secondary" disabled={Boolean(state.reflection.trim())} onClick={() => {
              if (state.reflection.trim()) return;
              onChange({ ...state, reflection: ["Yo aportaría: ", "Recibiría a cambio: ", "Tiempo y fecha de revisión: ", "Límites y cambios por confirmar: "].join(String.fromCharCode(10)) });
              setNotice("");
            }}>Usar guía de acuerdo</button>
            {state.reflection.trim() && <p className="aprende-fine">Tu borrador ya tiene contenido; la guía no lo reemplazará. Puedes copiar las preguntas que te sirvan.</p>}
          </details>
          <div className="aprende-field"><label htmlFor="cero-juego-acuerdo">Mi acuerdo de prueba</label><textarea id="cero-juego-acuerdo" value={state.reflection} maxLength={10000} onChange={(event) => { onChange({ ...state, reflection: event.target.value }); setNotice(""); }} placeholder="Puedo aportar… A cambio necesito… Dedicaré hasta… horas. Este acuerdo no incluye… Lo revisaríamos…" /></div>
          <div className="aprende-actions"><button type="button" className="aprende-btn" disabled={!state.reflection.trim()} onClick={save}>Guardar mi acuerdo</button><button type="button" className="aprende-btn aprende-btn--secondary" disabled={!state.reflection.trim()} onClick={() => downloadAprendeText("cidiks-mi-acuerdo.txt", agreementText(state))}>Descargar mi acuerdo</button></div>
          <p role="status">{notice}</p>
          {notice === "Acuerdo añadido a Mi espacio." && <a href="#mi-espacio" className="aprende-back-link">Ver mis trabajos</a>}
        </div>
        <div className="cero-replay"><p>¿Qué cambiaría con otra estrategia? Tu recorrido y lo que escribiste quedarán disponibles para comparar.</p><button type="button" className="aprende-btn aprende-btn--secondary" onClick={() => { onChange(replayZeroJourney(state)); setNotice(""); }}>Jugar otra estrategia</button></div>
      </section> : scene && <section className="cero-stage">
        <div className="aprende-game-status"><span>Turno {scene.turn} de 3</span><span>{INITIAL_SKILLS.find((skill) => skill.id === state.skill)?.label}</span></div>
        {!state.revealed ? <>
          <h3 id="cero-juego-paso" tabIndex={-1} ref={stepHeading}>{scene.title}</h3>
          <p>{scene.situation}</p>
          <div className="cero-coach"><strong>Cidi te pregunta</strong><p>{scene.question}</p></div>
          <div className="aprende-options" role="group" aria-label={`Decisiones del turno ${scene.turn}`}>{scene.choices.map((choice) => <button type="button" className="aprende-option cero-choice" key={choice.id} disabled={choice.hours > ledger.hours} onClick={() => onChange(chooseZeroJourney(state, choice.id))}><span className="cero-choice-top"><strong>{choice.label}</strong><span className="cero-hours">{choice.hours === 0 ? "Sin usar horas" : `${choice.hours} h`}</span></span><span>{choice.detail}</span>{choice.hours > ledger.hours && <em>Necesitas {choice.hours} h y te quedan {ledger.hours} h.</em>}</button>)}</div>
        </> : selected && <>
          <h3 id="cero-juego-paso" tabIndex={-1} ref={stepHeading}>Así cambia tu recorrido</h3>
          <p className="cero-picked"><strong>Elegiste:</strong> {selected.label}</p>
          <div className="aprende-result"><p>{selected.consequence}</p><p>{selected.feedback}</p></div>
          <button type="button" className="aprende-btn" onClick={() => onChange(advanceZeroJourney(state))}>{state.choices.length === 3 ? "Revisar mi recorrido" : "Continuar la historia"}</button>
        </>}
      </section>}
    </>}

    {state.attempts.length > 0 && <details className="aprende-attempts cero-comparison"><summary>Comparar mis recorridos</summary><p>Compara lo que cubriste, el tiempo y lo que todavía debes. Un saldo mayor no convierte un acuerdo en el mejor para tu situación.</p><div className="cero-comparison-grid">{state.attempts.map((attempt, index) => {
      const oldLedger = getZeroLedger(attempt);
      const oldEnding = getZeroEnding(attempt);
      return <article key={index}><p className="aprende-kicker">Recorrido {index + 1}</p><h4>{oldEnding.title}</h4><p>${oldLedger.cash} MXN en el caso · {oldLedger.hours} h disponibles · impresiones {oldLedger.needCovered ? "cubiertas" : "pendientes"} · {oldLedger.commitments.length} compromisos pendientes.</p><details><summary>Ver mis decisiones y mi acuerdo</summary><ol>{getZeroHistory(attempt).map((step) => <li key={step.turn}>{step.label}</li>)}</ol><p className="aprende-preline">{attempt.reflection || "No escribiste un acuerdo en este recorrido."}</p></details></article>;
    })}</div><p><strong>Para ti:</strong> ¿qué cambió al probar otra estrategia y qué mantendrías en tu situación?</p></details>}
  </article>;
}
