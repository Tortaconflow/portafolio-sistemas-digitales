import { useEffect, useRef, useState } from "react";
import { CONDITION_LABEL, DESTINATION_LABEL, LEVELS, defaultProgram, normalizeCanales, passes, route, type CanalesState, type Condition, type Destination, type Message, type Program } from "./canales.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

const ICON: Record<Destination, string> = { plantilla: "✉", registro: "✎", persona: "☺" };
const STEP_MS = 520;
const quiet = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
type Run = { message: number; gate: number } | null;

export default function CanalesGame({ value, onChange, onSave }: { value: unknown; onChange: (next: CanalesState) => void; onSave: SaveWork }) {
  const state = normalizeCanales(value);
  const level = LEVELS[state.level];
  const program = state.programs[level.id] ?? defaultProgram(level);
  const { play, toggle } = useSound();
  const [run, setRun] = useState<Run>(null);
  const [done, setDone] = useState(0);
  const [surprise, setSurprise] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const finish = () => {
    setRun(null); setDone(level.messages.length);
    const won = passes(level, program);
    play(won ? "gana" : "mal");
    if (won && !stateRef.current.solved.includes(level.id)) onChange({ ...stateRef.current, solved: [...stateRef.current.solved, level.id] });
  };
  useEffect(() => {
    if (!run) return;
    const target = route(program, level.messages[run.message]);
    const last = target.rule < 0 ? program.rules.length : target.rule;
    const timer = window.setTimeout(() => {
      if (run.gate < last) return setRun({ ...run, gate: run.gate + 1 });
      play(target.ok ? "bien" : "mal");
      if (run.message + 1 >= level.messages.length) return finish();
      setDone(run.message + 1); setRun({ message: run.message + 1, gate: 0 });
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  });

  const reset = () => { setRun(null); setDone(0); setSurprise(false); };
  const edit = (next: Program) => { reset(); onChange({ ...state, programs: { ...state.programs, [level.id]: next } }); };
  const open = (index: number) => { reset(); onChange({ ...state, level: index }); };
  const move = (from: number, to: number) => { const rules = [...program.rules]; [rules[from], rules[to]] = [rules[to], rules[from]]; edit({ ...program, rules }); play("toca"); };
  const free = level.conditions.filter((when) => !program.rules.some((rule) => rule.when === when));
  const release = () => { setSurprise(false); setDone(0); if (quiet()) finish(); else setRun({ message: 0, gate: 0 }); };
  const testSurprise = () => {
    setSurprise(true);
    const ok = route(program, level.surprise).ok;
    play(ok ? "gana" : "mal");
    if (ok && !state.surprises.includes(level.id)) onChange({ ...state, surprises: [...state.surprises, level.id] });
  };
  const complete = !run && done === level.messages.length;
  const won = complete && passes(level, program);
  const wrong = level.messages.filter((message) => !route(program, message).ok).length;
  const current = run ? level.messages[run.message] : null;
  const active = run ? run.gate : -1;
  const surpriseRoute = route(program, level.surprise);

  const arrival = (message: Message, index: number) => {
    const result = route(program, message);
    return <li key={index} data-ok={result.ok}><p>“{message.text}”</p><p><strong>{result.ok ? "✓ Bien:" : "✗ Se equivocó:"}</strong> llegó a {DESTINATION_LABEL[result.to].toLowerCase()}. {message.why}</p></li>;
  };

  return <GameFrame id="canales" kicker="Domina la IA · Automatizar" title="Canales de Cidi" promise="Construye los canales y suelta los mensajes. El agua hace exactamente lo que le dices." sound={toggle}
    how={["Lee los mensajes que van a llegar.", "Arma reglas. Se revisan de arriba hacia abajo y gana la primera que coincide.", "Elige a dónde va lo que ninguna regla atrapa.", "Suelta los mensajes, observa dónde fallan y ajusta."]}>
    <div className="juego-niveles" role="group" aria-label="Niveles">{LEVELS.map((item, i) => <button type="button" key={item.id} aria-current={i === state.level ? "step" : undefined} aria-label={`Nivel ${i + 1}: ${item.title}${state.solved.includes(item.id) ? ", resuelto" : ""}`} data-solved={state.solved.includes(item.id)} disabled={!!run} onClick={() => open(i)}>{state.solved.includes(item.id) ? "✓" : i + 1}</button>)}</div>
    <div className="juego-mision"><Gota mood={won ? "feliz" : "atenta"} size={64} /><div><h3>{state.level + 1}. {level.title}</h3><p>{level.goal}</p></div></div>

    <div className="canales-mesa">
      <section aria-labelledby="canales-cola"><h4 id="canales-cola">Van a llegar</h4><ul className="canales-cola">{level.messages.map((message, i) => <li key={i} data-now={run?.message === i} data-done={i < done}>{message.text}</li>)}</ul></section>
      <section aria-labelledby="canales-reglas"><h4 id="canales-reglas">Tus reglas · {program.rules.length} de {level.slots}</h4>
        <div className="canales-flujo" data-running={!!run}>
          {current && <p className="canales-gota" aria-hidden="true" key={run!.message}>{current.text}</p>}
          <ol>{program.rules.map((rule, i) => <li key={`${rule.when}-${i}`} data-active={active === i}>
            <span className="canales-numero" aria-hidden="true">{i + 1}</span>
            <label><span>Si</span><select aria-label={`Regla ${i + 1}: condición`} disabled={!!run} value={rule.when} onChange={(event) => edit({ ...program, rules: program.rules.map((item, n) => n === i ? { ...item, when: event.target.value as Condition } : item) })}>{[rule.when, ...free].sort((a, b) => level.conditions.indexOf(a) - level.conditions.indexOf(b)).map((when) => <option key={when} value={when}>{CONDITION_LABEL[when]}</option>)}</select></label>
            <label><span>va a</span><select aria-label={`Regla ${i + 1}: destino`} disabled={!!run} value={rule.to} onChange={(event) => edit({ ...program, rules: program.rules.map((item, n) => n === i ? { ...item, to: event.target.value as Destination } : item) })}>{level.destinations.map((to) => <option key={to} value={to}>{DESTINATION_LABEL[to]}</option>)}</select></label>
            <span className="canales-orden"><button type="button" aria-label={`Subir regla ${i + 1}`} disabled={!!run || i === 0} onClick={() => move(i, i - 1)}>↑</button><button type="button" aria-label={`Bajar regla ${i + 1}`} disabled={!!run || i === program.rules.length - 1} onClick={() => move(i, i + 1)}>↓</button><button type="button" aria-label={`Quitar regla ${i + 1}`} disabled={!!run} onClick={() => edit({ ...program, rules: program.rules.filter((_, n) => n !== i) })}>×</button></span>
          </li>)}</ol>
          {program.rules.length < level.slots && free.length > 0 && <button type="button" className="canales-agregar" disabled={!!run} onClick={() => { edit({ ...program, rules: [...program.rules, { when: free[0], to: level.destinations[0] }] }); play("toca"); }}>+ Agregar regla</button>}
          <div className="canales-salida" data-active={active === program.rules.length}><label><span>Todo lo demás va a</span><select aria-label="Destino de todo lo demás" disabled={!!run} value={program.fallback} onChange={(event) => edit({ ...program, fallback: event.target.value as Destination })}>{level.destinations.map((to) => <option key={to} value={to}>{DESTINATION_LABEL[to]}</option>)}</select></label></div>
          <ul className="canales-pozas" aria-label="Mensajes en cada destino">{level.destinations.map((to) => { const inside = level.messages.slice(0, done).filter((message) => route(program, message).to === to); return <li key={to} data-lit={inside.length > 0}><span aria-hidden="true">{ICON[to]}</span><strong>{DESTINATION_LABEL[to]}</strong><span>{inside.length}</span></li>; })}</ul>
        </div>
        <div className="aprende-actions"><button type="button" className="aprende-btn" disabled={!!run} onClick={release}>{complete ? "Soltar otra vez" : "Soltar los mensajes"}</button>{run && <button type="button" className="aprende-btn aprende-btn--secondary" onClick={finish}>Ver el resultado</button>}</div>
      </section>
    </div>

    {complete && <GameResult key={`${level.id}-${won}`} tone={won ? "gana" : "sigue"} mood={won ? "feliz" : "preocupada"} title={won ? "Todos llegaron a buen lugar" : `${wrong} ${wrong === 1 ? "mensaje se desvió" : "mensajes se desviaron"}`}>
      <p>{won ? level.lesson : "Busca qué regla lo atrapó y si otra debía revisarse antes."}</p>
      <ul className="canales-llegadas">{level.messages.map(arrival)}</ul>
      {won && !surprise && <button type="button" className="aprende-btn" onClick={testSurprise}>Probar con un mensaje inesperado</button>}
      {surprise && <div className="canales-sorpresa" role="status"><h4>{surpriseRoute.ok ? "Tus reglas también sirvieron para lo que no conocían" : "Tus reglas pasaron la prueba, pero no esta sorpresa"}</h4><ul className="canales-llegadas">{arrival(level.surprise, 99)}</ul>{!surpriseRoute.ok && <p>El nivel está resuelto. ¿Encuentras una versión que también cuide este caso?</p>}</div>}
      {won && state.level < LEVELS.length - 1 && <button type="button" className="aprende-btn aprende-btn--secondary" onClick={() => open(state.level + 1)}>Siguiente nivel</button>}
    </GameResult>}
    {state.solved.length > 0 && <TakeAway id="canales-llevar" title="Mi primera automatización · Canales de Cidi" context={`Niveles resueltos en el juego: ${state.solved.length} de ${LEVELS.length}.`} question="¿Qué mensaje repetido de tu vida o negocio automatizarías, y cuál dejarías siempre a una persona?" placeholder="Automatizaría… Dejaría con una persona…" onSave={onSave} />}
  </GameFrame>;
}
