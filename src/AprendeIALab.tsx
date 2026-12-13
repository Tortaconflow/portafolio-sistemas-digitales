import { useEffect, useId, useRef, useState } from "react";
import {
  advanceIA, buildIAEvidence, canAdvanceIA, canReviewIATransfer, canSaveIASheet,
  IA_CHOICES, IA_FACTS, IA_ORIGINAL, IA_SCHOOL_FACTS, IA_SCHOOL_ORIGINAL, IA_STEPS,
  replayIAChoice, revealIAChoice,
  type IAClaimDecision, type IASelfCheck, type IAState, type IAVerificationSheet,
} from "./aprende-ia.ts";

export interface AprendeIALabProps {
  state: IAState;
  onChange: (state: IAState) => void;
  onSaveEvidence: (title: string, text: string) => boolean | void;
  onDownloadEvidence?: (title: string, text: string) => void;
}

function WrittenField({ id, label, value, onChange, hint, rows = 3 }: {
  id: string; label: string; value: string; onChange: (value: string) => void; hint?: string; rows?: number;
}) {
  return <div className="ia-field">
    <label htmlFor={id}>{label}</label>
    {hint && <p id={`${id}-hint`} className="ia-help">{hint}</p>}
    <textarea id={id} value={value} rows={rows} maxLength={6000} onChange={(event) => onChange(event.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} />
  </div>;
}

function Facts({ school = false }: { school?: boolean }) {
  const facts = school ? IA_SCHOOL_FACTS : IA_FACTS;
  return <ul className="ia-facts" aria-label="Datos disponibles">
    {facts.map((fact) => <li key={fact.id}><span className="ia-fact-id">{fact.id}</span><span>{fact.text}</span></li>)}
  </ul>;
}

const titles = [
  "Suena listo. ¿Lo está?", "Una promesa necesita respaldo", "¿Qué revisarías primero?",
  "Mira el cambio. Después, recuérdalo.", "Mismo criterio, otra situación", "Tu ficha, lista para seguir trabajando",
];
const requiredHints = [
  "Escribe tu primera impresión para continuar. Puedes cambiar de idea después.", "",
  "Elige una estrategia, escribe una razón y descubre qué deja pendiente.",
  "Oculta el ejemplo y escribe tus dos preguntas. Puedes pedir una pista.",
  "Clasifica las tres frases, escribe tu versión y contrástala antes de continuar.", "",
];

export function AprendeIALab({ state, onChange, onSaveEvidence, onDownloadEvidence }: AprendeIALabProps) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(state.step);
  const [notice, setNotice] = useState("");
  const activeChoice = IA_CHOICES.find((choice) => choice.id === state.choiceId);

  useEffect(() => {
    if (previousStep.current !== state.step) {
      previousStep.current = state.step;
      heading.current?.focus();
      setNotice("");
    }
  }, [state.step]);

  const edit = (patch: Partial<IAState>) => {
    setNotice("");
    onChange({ ...state, ...patch, finished: false });
  };
  const editTransfer = (patch: Partial<IAState["transfer"]>) => edit({ transfer: { ...state.transfer, ...patch, reviewed: false } });
  const editSheet = (patch: Partial<IAVerificationSheet>) => edit({ sheet: { ...state.sheet, ...patch } });
  const saveSheet = () => {
    if (!canSaveIASheet(state)) return;
    try {
      const saved = onSaveEvidence("IA con criterio · Mi ficha de verificación", buildIAEvidence(state));
      if (saved === false) { setNotice("No se pudo confirmar el guardado. Descarga una copia antes de salir."); return; }
      onChange({ ...state, finished: true });
      setNotice("Ficha añadida a Mi espacio. Conserva tu respuesta y la razón de sus cambios.");
    } catch {
      setNotice("No se pudo confirmar el guardado. Descarga una copia antes de salir.");
    }
  };

  return <section className="ia-lab" aria-labelledby={`${id}-title`}>
    <header className="ia-lab-header">
      <div>
        <p className="ia-eyebrow">Academia IA · Primera práctica</p>
        <h2 id={`${id}-title`}>Verificar antes de enviar</h2>
        <p>Revisa un borrador, prueba una decisión y llévate una respuesta que puedas explicar.</p>
      </div>
      <span className="ia-time">8–12 min estimados · a tu ritmo</span>
    </header>

    <nav className="ia-progress" aria-label="Momentos de la práctica">
      <ol>{IA_STEPS.map((label, index) => <li key={label}>
        <button type="button" disabled={index > state.unlockedStep} aria-current={index === state.step ? "step" : undefined}
          onClick={() => onChange({ ...state, step: index })}>
          <span aria-hidden="true">{index + 1}</span><span>{label}</span>
        </button>
      </li>)}</ol>
    </nav>

    <article className="ia-stage">
      <p className="ia-stage-meta">Momento {state.step + 1} de {IA_STEPS.length} · Casos ficticios</p>
      <h3 ref={heading} tabIndex={-1}>{titles[state.step]}</h3>

      {state.step === 0 && <div className="ia-stage-body">
        <p>Te preguntan: <strong>«¿Qué incluiría la primera entrega y para cuándo?»</strong> Un asistente de IA preparó este borrador para el ejercicio.</p>
        <blockquote className="ia-message">{IA_ORIGINAL}</blockquote>
        <Facts />
        <WrittenField id={`${id}-prediction`} label="Si lo enviaras así, ¿qué podría dar por confirmado la otra persona?"
          hint="Es una práctica: no se enviará ningún mensaje. No necesitas tener un negocio."
          value={state.prediction} onChange={(prediction) => edit({ prediction })} />
      </div>}

      {state.step === 1 && <div className="ia-stage-body">
        <div className="ia-analogy">
          <div className="ia-sign" aria-hidden="true"><span>ENTREGA</span><strong>HOY</strong></div>
          <div><p>Escribir «entrega hoy» en el letrero de un puesto <strong>no pone el producto en existencia</strong>.</p><p>Antes de colgarlo, revisas lo que hay y lo que acordaste.</p></div>
        </div>
        <p>Con un borrador ocurre algo parecido: una frase convincente necesita un dato, una fuente o un acuerdo que la respalde.</p>
        <div className="ia-principle"><strong>Verificar una afirmación</strong><p>Relacionar lo que el texto asegura con información pertinente. Si falta, puedes preguntar, acotar la frase o presentarla como propuesta.</p></div>
        <details className="ia-details"><summary>Hasta dónde sirve esta analogía</summary><p>Explica cómo revisar una promesa. No explica el entrenamiento de una IA ni supone que tenga intención de engañar. Fuera de este caso también debes revisar el origen y la vigencia de la información.</p></details>
      </div>}

      {state.step === 2 && <div className="ia-stage-body">
        <p>Necesitas responder qué incluye la primera entrega y para cuándo. Tienes estos datos:</p>
        <Facts />
        <fieldset className="ia-choice-group"><legend>Elige una estrategia</legend>
          {IA_CHOICES.map((choice) => <label key={choice.id} className={`ia-choice ${state.choiceId === choice.id ? "is-selected" : ""}`}>
            <input type="radio" name={`${id}-strategy`} value={choice.id} checked={state.choiceId === choice.id}
              onChange={() => edit({ choiceId: choice.id, revealed: false })} />
            <span><strong>{choice.title}</strong><span>{choice.label}</span></span>
          </label>)}
        </fieldset>
        <WrittenField id={`${id}-reason`} label="La elijo porque…" hint="¿Qué dato o pregunta te hizo elegirla? Tu razón se conserva al probar otra estrategia."
          value={state.reason} onChange={(reason) => edit({ reason, revealed: false })} />
        {!state.revealed && <button type="button" className="ia-primary" disabled={!state.choiceId || !state.reason.trim()}
          onClick={() => onChange(revealIAChoice(state))}>Descubrir qué deja pendiente</button>}
        {state.revealed && activeChoice && <div className="ia-feedback" role="status">
          <h4>{activeChoice.result}</h4><p>{activeChoice.explanation}</p>
          <p className="ia-condition"><strong>¿Cuándo cambiaría?</strong> {activeChoice.condition}</p>
          <button type="button" className="ia-secondary" onClick={() => onChange(replayIAChoice(state))}>Probar otra estrategia</button>
        </div>}
        {state.attempts.length > 0 && <details className="ia-details"><summary>Mis decisiones ({state.attempts.length})</summary>
          <ol className="ia-attempts">{state.attempts.map((attempt, index) => <li key={index}>
            <strong>{IA_CHOICES.find((choice) => choice.id === attempt.choiceId)?.title}</strong><p>{attempt.reason}</p>
          </li>)}</ol>
        </details>}
      </div>}

      {state.step === 3 && <div className="ia-stage-body">
        {!state.exampleHidden ? <>
          <p>Esta es una respuesta posible. Puedes escribirla de otra manera si conservas la relación entre afirmación, dato y acuerdo.</p>
          <div className="ia-comparison">
            <div><h4>Antes</h4><p>{IA_ORIGINAL}</p></div>
            <div><h4>Después</h4><p>«La primera entrega propuesta es una maqueta de tres productos. Fecha y precio están por acordar. Buscamos facilitar las consultas; todavía no hemos medido ese resultado. Revisemos contenido y alcance para confirmar la propuesta».</p></div>
          </div>
          <ul className="ia-change-list">
            <li><strong>Publicado → maqueta.</strong> E1 delimita el alcance.</li>
            <li><strong>Viernes → por acordar.</strong> E2 no confirma la fecha.</li>
            <li><strong>Garantía → propósito.</strong> E3 no ofrece una medición.</li>
          </ul>
          <button type="button" className="ia-primary" onClick={() => edit({ exampleHidden: true })}>Ocultar el ejemplo y recordarlo</button>
        </> : <>
          <WrittenField id={`${id}-retrieval`} label="¿Qué dos preguntas te harías antes de enviar otro borrador?" hint="Escribe desde lo que recuerdas. Pedir ayuda también es una forma de practicar."
            value={state.retrieval} onChange={(retrieval) => edit({ retrieval })} />
          <div className="ia-actions">
            <button type="button" className="ia-secondary" onClick={() => edit({ usedHint: true })}>Comparar con una pista</button>
            <button type="button" className="ia-text-button" onClick={() => edit({ exampleHidden: false, usedHint: true })}>Volver a ver el ejemplo</button>
          </div>
          {state.usedHint && <aside className="ia-hint"><strong>Una pista</strong><p>¿Qué dato respalda esta frase? ¿Qué falta acordar o verificar? ¿Estoy respondiendo lo que me preguntaron?</p></aside>}
        </>}
      </div>}

      {state.step === 4 && <div className="ia-stage-body">
        <p>Ahora preparas un aviso para un repaso entre compañeros. Te preguntan: <strong>«¿Qué sabemos ya para organizarnos?»</strong></p>
        <Facts school />
        <blockquote className="ia-message">{IA_SCHOOL_ORIGINAL}</blockquote>
        <div className="ia-claim-list">
          {([
            ["free", "La actividad propuesta no tendrá cobro"],
            ["time", "Será el sábado a las 9"],
            ["room", "Será en el aula 20"],
          ] as const).map(([key, label]) => <div className="ia-claim" key={key}>
            <label htmlFor={`${id}-claim-${key}`}>{label}</label>
            <select id={`${id}-claim-${key}`} value={state.transfer.claims[key] ?? ""}
              onChange={(event) => editTransfer({ claims: { ...state.transfer.claims, [key]: (event.target.value || null) as IAClaimDecision | null } })}>
              <option value="">¿Cómo la tratarías?</option><option value="conservar">Conservar con su contexto</option><option value="proponer">Presentar como propuesta</option><option value="comprobar">Quitar o comprobar primero</option>
            </select>
          </div>)}
        </div>
        <WrittenField id={`${id}-transfer-revision`} label="Escribe tu aviso en dos a cuatro frases" value={state.transfer.revision} onChange={(revision) => editTransfer({ revision })} />
        <WrittenField id={`${id}-transfer-reason`} label="Explica una corrección usando P1, P2, P3 o P4" value={state.transfer.reason} onChange={(reason) => editTransfer({ reason })} rows={2} />
        <WrittenField id={`${id}-transfer-change`} label="¿Qué información haría cambiar tu versión?" value={state.transfer.changingEvidence} onChange={(changingEvidence) => editTransfer({ changingEvidence })} rows={2} />
        <div className="ia-actions">
          <button type="button" className="ia-primary" disabled={!canReviewIATransfer(state)} onClick={() => edit({ transfer: { ...state.transfer, reviewed: true } })}>Contrastar mi respuesta</button>
          <button type="button" className="ia-text-button" onClick={() => edit({ transfer: { ...state.transfer, usedHelp: true } })}>Necesito una pista</button>
        </div>
        {state.transfer.usedHelp && <aside className="ia-hint"><strong>Conserva lo conocido; aclara lo pendiente</strong><p>P3 permite comunicar la actividad sin cobro y el ejercicio. P1 deja el horario como propuesta y P2 no autoriza un aula. La intención de practicar no garantiza aprobar.</p></aside>}
        {state.transfer.reviewed && <div className="ia-feedback">
          <h4>Contraste con los datos</h4>
          <ul className="ia-change-list">
            <li>{state.transfer.claims.free === "conservar" ? "P3 respalda conservar la actividad propuesta sin cobro." : "P3 sí permite comunicar que se propone una actividad sin cobro. No necesitas borrar todo por no tener aula."}</li>
            <li>{state.transfer.claims.time === "proponer" ? "P1 respalda tratar el sábado a las 9 como una propuesta." : "P1 aún no confirma el horario: expresarlo como propuesta deja visible el acuerdo que falta."}</li>
            <li>{state.transfer.claims.room === "comprobar" ? "P2 justifica quitar el aula 20 o verificarla antes de anunciarla." : "P2 no autoriza ningún aula; el borrador no basta para sostener aula 20."}</li>
          </ul>
          <p><strong>Tu texto lo revisas tú.</strong> Compara su respaldo, si responde a la pregunta y si explicaste una corrección concreta. Aquí no hay calificación automática.</p>
          <div className="ia-selfcheck">
            {([
              ["support", "¿Distingue lo respaldado de lo pendiente?"],
              ["relevance", "¿Responde qué sabemos para organizarnos?"],
              ["reasoning", "¿Conecta una corrección con un dato?"],
            ] as const).map(([key, label]) => <div className="ia-field" key={key}>
              <label htmlFor={`${id}-check-${key}`}>{label}</label>
              <select id={`${id}-check-${key}`} value={state.selfCheck[key]} onChange={(event) => edit({ selfCheck: { ...state.selfCheck, [key]: event.target.value as IASelfCheck } })}>
                <option value="pendiente">Aún no lo revisé</option><option value="revisar">Necesito revisarlo</option><option value="en-proceso">Está en proceso</option><option value="sustentado">Puedo explicarlo con un dato</option>
              </select>
            </div>)}
          </div>
          <details className="ia-details" onToggle={(event) => { if (event.currentTarget.open && !state.transfer.usedHelp) edit({ transfer: { ...state.transfer, usedHelp: true } }); }}>
            <summary>Comparar con una versión posible</summary><p>«Estamos proponiendo un repaso sin cobro para practicar un ejercicio. Falta acordar el horario y confirmar el lugar. La idea es llegar con menos dudas; no garantiza un resultado en el examen. Primero confirmemos quiénes pueden participar y después el espacio».</p>
          </details>
        </div>}
      </div>}

      {state.step === 5 && <div className="ia-stage-body">
        <p>Tu ficha recoge el caso que acabas de practicar. Puedes conservarlo o adaptar el texto a una situación tuya. Revisarlo no obliga a enviarlo.</p>
        <div className="ia-field"><label htmlFor={`${id}-sheet-context`}>¿Dónde usarás la ficha?</label>
          <select id={`${id}-sheet-context`} value={state.sheet.context} onChange={(event) => editSheet({ context: event.target.value as IAVerificationSheet["context"] })}>
            <option value="ficticio">Continuar con el caso ficticio</option><option value="escolar">Un aviso o trabajo escolar</option><option value="propio">Una propuesta o publicación propia</option>
          </select>
        </div>
        <WrittenField id={`${id}-sheet-question`} label="Pregunta que necesito responder" value={state.sheet.question} onChange={(question) => editSheet({ question })} rows={2} />
        <WrittenField id={`${id}-sheet-original`} label="Frase inicial" value={state.sheet.original} onChange={(original) => editSheet({ original })} />
        <WrittenField id={`${id}-sheet-source`} label="Dato o fuente disponible" hint="En un caso real, anota el origen y la fecha. Si falta, escribe «pendiente». Puedes quitar nombres y datos privados."
          value={state.sheet.source} onChange={(source) => editSheet({ source })} />
        <div className="ia-field"><label htmlFor={`${id}-sheet-decision`}>Decisión sobre la frase</label>
          <select id={`${id}-sheet-decision`} value={state.sheet.decision} onChange={(event) => editSheet({ decision: event.target.value as IAVerificationSheet["decision"] })}>
            <option value="conservar">Conservar</option><option value="acotar">Acotar</option><option value="proponer">Presentar como propuesta</option><option value="preguntar">Preguntar</option><option value="quitar">Quitar</option>
          </select>
        </div>
        <WrittenField id={`${id}-sheet-revision`} label="Redacción revisada" value={state.sheet.revision} onChange={(revision) => editSheet({ revision })} rows={4} />
        <div className="ia-sheet-pair">
          <WrittenField id={`${id}-sheet-reason`} label="Por qué hice ese cambio" value={state.sheet.reason} onChange={(reason) => editSheet({ reason })} />
          <WrittenField id={`${id}-sheet-changing`} label="Qué dato podría cambiar mi decisión" value={state.sheet.changingEvidence} onChange={(changingEvidence) => editSheet({ changingEvidence })} />
        </div>
        <div className="ia-field"><label htmlFor={`${id}-sheet-status`}>Estado que declaras</label>
          <select id={`${id}-sheet-status`} value={state.sheet.status} onChange={(event) => editSheet({ status: event.target.value as IAVerificationSheet["status"] })}>
            <option value="borrador-revisado">Borrador revisado</option><option value="pendiente-comprobar">Pendiente de comprobar</option><option value="aplicado-con-evidencia">Ya lo apliqué y conservo evidencia</option>
          </select>
          <p className="ia-help">Terminar esta práctica no marca una aplicación real ni acredita dominio.</p>
        </div>
        <div className="ia-actions">
          <button type="button" className="ia-primary" disabled={!canSaveIASheet(state)} onClick={saveSheet}>Guardar ficha en Mi espacio</button>
          {onDownloadEvidence && <button type="button" className="ia-secondary" disabled={!canSaveIASheet(state)} onClick={() => onDownloadEvidence("cidiks-ficha-verificacion", buildIAEvidence(state))}>Descargar ficha de texto</button>}
        </div>
        {!canSaveIASheet(state) && <p className="ia-help">Completa los campos de la ficha. Puedes anotar «pendiente» cuando falte una fuente.</p>}
        {notice && <p className="ia-save-notice" role="status">{notice}</p>}
        {state.finished && <div className="ia-finish"><strong>Recorrido terminado. Tu criterio sigue creciendo.</strong><p>Conservas una respuesta y la razón de sus cambios. Puedes volver a practicar o comprobar la ficha en otra situación.</p>
          <button type="button" className="ia-secondary" onClick={() => onChange(replayIAChoice(state))}>Comparar otra estrategia sin borrar mi trabajo</button>
        </div>}
      </div>}

      <footer className="ia-stage-footer">
        {state.step > 0 && <button type="button" className="ia-text-button" onClick={() => onChange({ ...state, step: state.step - 1 })}>Volver</button>}
        {state.step < 5 && <div>
          <button type="button" className="ia-primary" disabled={!canAdvanceIA(state)} onClick={() => onChange(advanceIA(state))}>{state.step === 4 ? "Crear mi ficha" : "Continuar"}</button>
          {!canAdvanceIA(state) && requiredHints[state.step] && <p className="ia-help">{requiredHints[state.step]}</p>}
        </div>}
      </footer>
    </article>
    <p className="ia-local-note">Tu borrador continúa en este navegador. Usa el respaldo de Mi espacio para llevarlo contigo. Los ejemplos no son mensajes de clientes ni predicciones de ventas.</p>
  </section>;
}
