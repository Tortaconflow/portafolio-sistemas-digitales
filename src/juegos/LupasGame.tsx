import { CASES, LENSES, MAX_PENDING, USEFUL_GOAL, caseOf, checkOf, decide, normalizeLupas, openCase, scoreLupas, submitLupas, useLens as spendLens, type Choice, type LupasState } from "./lupas.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

const LABEL: Record<Choice, string> = { dejar: "Dejar", confirmar: "Por confirmar", quitar: "Quitar", corregir: "Corregir" };

export default function LupasGame({ value, onChange, onSave }: { value: unknown; onChange: (next: LupasState) => void; onSave: SaveWork }) {
  const state = normalizeLupas(value);
  const item = caseOf(state);
  const { play, toggle } = useSound();
  const left = LENSES - state.lenses.length;
  const pending = state.choices.filter((choice) => choice === "confirmar").length;
  const score = scoreLupas(state);
  const best = item.claims.flatMap((claim, i) => (claim.grave ? [i + 1] : []));
  const consequence = (i: number) => {
    const claim = item.claims[i], { ok } = checkOf(state, i), choice = state.choices[i];
    if (choice === "corregir") return { tone: "bien", text: "Corregida con la fuente." };
    if (choice === "dejar" && ok) return { tone: "bien", text: "Era correcta y ayuda a decidir." };
    if (choice === "dejar") return { tone: claim.grave ? "grave" : "leve", text: `Salió con un error. ${claim.stake}` };
    if (choice === "confirmar") return { tone: "neutral", text: ok ? "Era correcta. Avisaste que faltaba revisarla." : "Tenía un error, y tu aviso evitó que se tomara como cierta." };
    return { tone: "neutral", text: ok ? "Era correcta y se perdió esa información." : "Tenía un error y ya no salió." };
  };

  return <GameFrame id="lupas" kicker="Domina la IA · Verificar" title="Tres lupas" promise="La IA escribió seis frases. Suenan igual de seguras, pero no todas son ciertas. Solo puedes revisar tres." sound={toggle}
    how={["Lee el mensaje y piensa qué pasaría si cada frase fuera falsa.", "Usa una lupa para ver la fuente de una frase. Tienes tres.", `Decide: dejarla, quitarla, corregirla con la fuente o marcarla por confirmar (máximo ${MAX_PENDING}).`, `Publica sin errores graves y con al menos ${USEFUL_GOAL} frases útiles. Al repetir, cambian las fuentes.`]}>
    <div className="lupas-casos" role="group" aria-label="Casos">{CASES.map((entry) => <button type="button" key={entry.id} aria-pressed={entry.id === item.id} onClick={() => { if (entry.id !== item.id) { onChange(openCase(state, entry.id)); play("toca"); } }}>{state.won.includes(entry.id) && <span aria-label="Resuelto">✓ </span>}{entry.title}</button>)}</div>
    <div className="juego-mision"><Gota mood={state.submitted ? (score.won ? "feliz" : "preocupada") : "atenta"} size={64} /><div><h3>{item.title}</h3><p>{item.brief}</p></div></div>
    {!state.submitted && <p className="lupas-contador" role="status"><span aria-hidden="true">{Array.from({ length: LENSES }, (_, i) => <i key={i} data-used={i >= left} />)}</span>{left === 0 ? "Usaste tus tres lupas" : `Te ${left === 1 ? "queda 1 lupa" : `quedan ${left} lupas`}`}</p>}
    <ol className="lupas-hoja">{item.claims.map((claim, i) => {
      const seen = state.lenses.includes(i), check = checkOf(state, i), choice = state.choices[i], end = state.submitted ? consequence(i) : null;
      const options: Choice[] = seen && !check.ok ? ["dejar", "corregir", "quitar"] : ["dejar", "confirmar", "quitar"];
      return <li key={`${item.id}-${i}`} data-choice={choice} data-seen={seen} data-tone={end?.tone}>
        <p className="lupas-frase">{choice === "corregir" ? check.fix : claim.text}</p>
        {seen && <p className="lupas-fuente" data-ok={check.ok}><strong>{check.ok ? "La fuente coincide." : "La fuente dice otra cosa."}</strong> {check.source}</p>}
        {end ? <><p className="lupas-efecto"><strong>{LABEL[choice]}.</strong> {end.text}</p>{!seen && <p className="lupas-fuente" data-ok={check.ok}>{check.source}</p>}</>
          : <div className="lupas-acciones">
            <div role="group" aria-label={`Frase ${i + 1}: qué hacer`}>{options.map((option) => <button type="button" key={option} aria-pressed={choice === option} disabled={option === "confirmar" && choice !== option && pending >= MAX_PENDING} onClick={() => { onChange(decide(state, i, option)); play("toca"); }}>{LABEL[option]}</button>)}</div>
            {!seen && <button type="button" className="lupas-usar" aria-label={`Usar lupa en la frase ${i + 1}`} disabled={left === 0} onClick={() => { onChange(spendLens(state, i)); play(check.ok ? "bien" : "mal"); }}>Usar lupa</button>}
          </div>}
      </li>;
    })}</ol>
    {!state.submitted ? <button type="button" className="aprende-btn" onClick={() => { onChange(submitLupas(state)); play(score.won ? "gana" : "mal"); }}>Publicar el mensaje</button>
      : <GameResult key={`${item.id}-${state.runs[item.id]}`} tone={score.won ? "gana" : "sigue"} mood={score.won ? "feliz" : "preocupada"} title={score.won ? "Un mensaje en el que se puede confiar" : score.graves > 0 ? "Salió un error que puede afectar a alguien" : "Es seguro, pero ya casi no informa"}>
        <dl className="juego-cuentas"><div><dt>Errores graves</dt><dd>{score.graves}</dd></div><div><dt>Errores leves</dt><dd>{score.leves}</dd></div><div><dt>Frases útiles</dt><dd>{score.useful} de 6</dd></div></dl>
        <p>Si una frase falsa puede lastimar, costar dinero o dejar fuera a alguien, revísala primero. Aquí eran la {best[0]}, la {best[1]} y la {best[2]}. Sonar segura no la hace cierta.</p>
        <button type="button" className="aprende-btn" onClick={() => onChange(openCase(state, item.id))}>Jugar otra vez con fuentes nuevas</button>
      </GameResult>}
    {(state.submitted || state.won.length > 0) && <TakeAway id="lupas-llevar" title="Qué verifico primero · Tres lupas" context={`Caso: ${item.title}.`} question="La próxima vez que uses IA, ¿qué tres cosas revisarías antes de compartir el resultado?" placeholder="Primero revisaría… porque si está mal…" onSave={onSave} />}
  </GameFrame>;
}
