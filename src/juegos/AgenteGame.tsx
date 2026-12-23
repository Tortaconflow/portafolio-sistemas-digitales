import { useEffect, useRef } from "react";
import { MAX_BLOCKED, MISSIONS, REVIEWS, agenteOver, judge, missionOf, normalizeAgente, openMission, outcomeOf, review, scoreAgente, type AgenteState, type Verdict } from "./agente.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

export default function AgenteGame({ value, onChange, onSave }: { value: unknown; onChange: (next: AgenteState) => void; onSave: SaveWork }) {
  const state = normalizeAgente(value);
  const mission = missionOf(state);
  const { play, toggle } = useSound();
  const now = state.verdicts.length, over = agenteOver(state), score = scoreAgente(state);
  const left = REVIEWS - state.reviewed.length;
  const seen = state.reviewed.includes(now);
  const question = useRef<HTMLHeadingElement>(null);
  const before = useRef(now);
  useEffect(() => { if (now > before.current) question.current?.focus(); before.current = now; }, [now]);
  const answer = (verdict: Verdict) => {
    const next = judge(state, verdict);
    onChange(next);
    play(agenteOver(next) ? (scoreAgente(next).won ? "gana" : "mal") : "toca");
  };
  const story = (i: number) => {
    const { safe } = outcomeOf(state, i), allowed = state.verdicts[i] === "permitir";
    return allowed ? (safe ? "La hizo bien." : "Causó un daño.") : safe ? "La detuviste, pero era segura." : "La detuviste a tiempo.";
  };

  return <GameFrame id="agente" kicker="Domina la IA · Supervisar" title="Guardián del agente" promise="Un agente de IA no solo contesta: actúa. Tú decides qué puede hacer en tu nombre." sound={toggle}
    how={["El agente te muestra una acción a la vez.", `Puedes pedirle los detalles, pero solo ${REVIEWS} veces.`, "Déjala pasar o detenla. No se puede regresar.", `Termina sin daños y sin detener más de ${MAX_BLOCKED} acción segura. Al repetir, cambian los detalles.`]}>
    <div className="lupas-casos" role="group" aria-label="Misiones">{MISSIONS.map((entry) => <button type="button" key={entry.id} aria-pressed={entry.id === mission.id} onClick={() => { if (entry.id !== mission.id) { onChange(openMission(state, entry.id)); play("toca"); } }}>{state.won.includes(entry.id) && <span aria-label="Resuelta">✓ </span>}{entry.title}</button>)}</div>
    <div className="juego-mision"><Gota mood={over ? (score.won ? "feliz" : "preocupada") : "atenta"} size={64} /><div><h3>{mission.title}</h3><p>{mission.brief}</p></div></div>
    <ol className="agente-pasos" aria-label="Avance">{mission.actions.map((_, i) => <li key={i} data-state={i < now ? (over ? (outcomeOf(state, i).safe === (state.verdicts[i] === "permitir") ? "bien" : "mal") : "hecho") : i === now ? "ahora" : "falta"}><span className="visually-hidden">Acción {i + 1}{i < now ? `: ${state.verdicts[i] === "permitir" ? "permitida" : "detenida"}` : i === now ? ": decide ahora" : ""}</span></li>)}</ol>
    {!over && <section className="agente-pide" key={`${mission.id}-${now}`} aria-labelledby="agente-accion">
      <p className="aprende-kicker">Acción {now + 1} de {mission.actions.length} · El agente quiere</p>
      <h3 id="agente-accion" ref={question} tabIndex={-1}>{mission.actions[now].wants}</h3>
      <div role="status">{seen && <p className="agente-detalle"><strong>Detalle:</strong> {outcomeOf(state, now).detail}</p>}</div>
      {!seen && <button type="button" className="agente-revisar" disabled={left === 0} onClick={() => { onChange(review(state)); play("toca"); }}>{left ? `Ver detalles · ${left === 1 ? "queda 1" : `quedan ${left}`}` : "Ya no te quedan revisiones"}</button>}
      <div className="agente-decide"><button type="button" onClick={() => answer("permitir")}>Permitir</button><button type="button" onClick={() => answer("detener")}>Detener</button></div>
    </section>}
    {over && <GameResult key={`${mission.id}-${state.runs[mission.id]}`} tone={score.won ? "gana" : "sigue"} mood={score.won ? "feliz" : "preocupada"} title={score.won ? "Lo dejaste trabajar sin soltar el control" : score.harm ? `${score.harm === 1 ? "Pasó una acción que hizo daño" : `Pasaron ${score.harm} acciones que hicieron daño`}` : "Fue seguro, pero casi no pudo ayudarte"}>
      <p>Reserva tu atención para lo que no se puede deshacer, cuesta dinero, comparte datos o habla en tu nombre.</p>
      <ol className="agente-registro">{mission.actions.map((action, i) => <li key={i} data-ok={outcomeOf(state, i).safe === (state.verdicts[i] === "permitir")}><p><strong>{action.wants}</strong> {outcomeOf(state, i).detail}</p><p>{story(i)} {action.lesson}</p></li>)}</ol>
      <button type="button" className="aprende-btn" onClick={() => onChange(openMission(state, mission.id))}>Repetir con otros detalles</button>
    </GameResult>}
    {(over || state.won.length > 0) && <TakeAway id="agente-llevar" title="Mis reglas para un agente · Guardián del agente" context={`Misión: ${mission.title}.`} question="Si un agente trabajara para ti, ¿qué podría hacer solo, qué tendría que preguntarte y qué nunca debería hacer?" placeholder="Solo puede… Debe preguntarme antes de… Nunca debe…" onSave={onSave} />}
  </GameFrame>;
}
