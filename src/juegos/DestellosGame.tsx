import { useEffect, useRef, useState } from "react";
import { ANSWERS, DESTELLOS, ROUND, answerDestello, createDestellos, destelloOf, firm, hits, normalizeDestellos, roundOver, type Answer, type DestellosState } from "./destellos.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

const PATH: Record<Answer, string> = { usar: "m5 13 5 5 9-11", revisar: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21", persona: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-5 3-7 8-7s8 2 8 7" };
const Icon = ({ id }: { id: Answer }) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={PATH[id]} /></svg>;
const right = (state: DestellosState, i: number) => state.answers[i] === destelloOf(state.round[i]).answer;

export default function DestellosGame({ value, onChange, onSave }: { value: unknown; onChange: (next: DestellosState) => void; onSave: SaveWork }) {
  const state = normalizeDestellos(value);
  const { play, toggle } = useSound();
  /** La respuesta recién dada se queda a la vista hasta que la persona continúa. */
  const [showing, setShowing] = useState(false);
  const focus = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const at = showing ? state.answers.length - 1 : state.answers.length;
  const over = roundOver(state) && !showing;
  const item = over ? null : destelloOf(state.round[at]);
  const ok = showing && right(state, at);
  let run = 0;
  for (let i = state.answers.length - 1; i >= 0 && right(state, i); i--) run++;
  useEffect(() => { if (moved.current) focus.current?.focus({ preventScroll: true }); }, [showing, at]);

  const choose = (answer: Answer) => { const next = answerDestello(state, answer); moved.current = true; setShowing(true); onChange(next); play(right(next, state.answers.length) ? "bien" : "mal"); };
  const total = hits(state), back = state.round.filter((_, i) => over && !right(state, i)).length;

  return <GameFrame id="destellos" kicker="Domina la IA · Un minuto" title="Cinco destellos" promise="Cinco situaciones con IA. ¿La usas tal cual, la compruebas o dejas que decida una persona?" sound={toggle}
    how={["Lee la situación y toca una de las tres respuestas.", "Verás al momento por qué.", "Lo que falles regresa en la ronda siguiente. Cuando lo aciertes en dos rondas, queda firme."]}>
    <ol className="destellos-pasos" aria-label="Avance de la ronda">{state.round.map((id, i) => <li key={id} data-ok={i < state.answers.length ? right(state, i) : undefined} aria-current={i === at ? "step" : undefined}><span className="visually-hidden">{`Situación ${i + 1}: ${i < state.answers.length ? (right(state, i) ? "acertada" : "por repasar") : "pendiente"}`}</span></li>)}</ol>
    {item && <div className="destellos-carta" key={item.id} data-tone={showing ? (ok ? "bien" : "mal") : "abierta"}>
      <Gota size={84} mood={showing ? (ok ? "feliz" : "preocupada") : "atenta"} />
      <p className="destellos-quien">La IA…</p>
      <p className="destellos-texto" ref={showing ? undefined : focus} tabIndex={-1}>{item.text}</p>
      {!showing ? <div className="destellos-respuestas" role="group" aria-label="¿Qué haces?">{(Object.keys(ANSWERS) as Answer[]).map((id) => <button type="button" key={id} data-answer={id} onClick={() => choose(id)}><Icon id={id} />{ANSWERS[id]}</button>)}</div>
        : <><p className="destellos-porque" ref={focus} tabIndex={-1}><strong>{ok ? (run > 1 ? `¡Sí! ${run} seguidas.` : "¡Sí!") : `Mejor: ${ANSWERS[item.answer].toLowerCase()}.`}</strong> {item.why}</p><button type="button" className="aprende-btn" onClick={() => { setShowing(false); if (roundOver(state)) play("gana"); }}>{roundOver(state) ? "Ver mi ronda" : "Siguiente"}</button></>}
    </div>}
    {over && <GameResult key={state.rounds} tone={total >= 4 ? "gana" : "sigue"} mood={total >= 3 ? "feliz" : "atenta"} title={total === ROUND ? "Cinco de cinco" : `${total} de ${ROUND}`}>
      <p>{back ? `${back === 1 ? "La que fallaste regresa" : `Las ${back} que fallaste regresan`} en la próxima ronda.` : "Ninguna quedó pendiente."} Tienes {firm(state)} de {DESTELLOS.length} situaciones firmes.</p>
      <button type="button" className="aprende-btn" onClick={() => { moved.current = true; onChange(createDestellos(state.box, state.rounds)); }}>Otros cinco</button>
      <p className="destellos-pausa">También puedes parar aquí. Tu avance te espera sin perder nada.</p>
    </GameResult>}
    {over && <TakeAway id="destellos-llevar" title="Mi semáforo para usar IA · Cinco destellos" context={`Rondas jugadas: ${state.rounds}.`} question="Piensa en algo que le pediste a una IA esta semana. ¿Era para usar, comprobar o dejar a una persona?" placeholder="Le pedí… y era para…" onSave={onSave} />}
  </GameFrame>;
}
