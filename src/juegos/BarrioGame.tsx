import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DAYS, EVENTS, GOAL_PLACES, GOAL_TRUST, MAX_TRUST, PLACES, SKILLS, TONOS, WISE, HELP, answerCaso, barrioWon, casoDe, enSemana, endDay, expiring, missing, normalizeBarrio, resolve, restartBarrio, setTono, swapCard, type BarrioState, type Effects, type Skill } from "./barrio.ts";
import { ANCHOR, BarrioScene, Portrait, type PersonId } from "./BarrioWorld.tsx";
import { CASOS } from "./barrio-repaso.ts";
import { BarrioPostal } from "./BarrioPostal.tsx";
import { GameFrame, GameResult, TakeAway, useSound, type SaveWork } from "./shared.tsx";

const ICON: Record<Skill, string> = {
  contexto: "M4 5h16v11H11l-5 4v-4H4Z M8 9h8M8 12h5", ejemplo: "M12 21V11M12 11c0-5-3-7-8-7 0 5 3 7 8 7ZM12 14c0-4 3-6 8-6 0 4-3 6-8 6Z",
  limite: "M12 3l8 3c0 7-2 12-8 15-6-3-8-8-8-15Z M8 12h8", verificar: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21M8 10.5l2 2 3.5-4",
  automatizar: "M5 9a8 8 0 0 1 14-2M19 3v4h-4M19 15a8 8 0 0 1-14 2M5 21v-4h4", persona: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21c0-5 3-7 8-7s8 2 8 7",
};
const Icon = ({ skill }: { skill: Skill }) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[skill]} /></svg>;
const LABELS: [keyof Effects, string][] = [["confianza", "Confianza"], ["monedas", "Monedas"], ["saber", "Saber"]];
const eventOf = (id: string) => EVENTS.find((event) => event.id === id)!;
const Deltas = ({ effects, place }: { effects: Effects; place?: string }) => <ul className="barrio-cambios">{LABELS.map(([key, name]) => effects[key] ? <li key={key} data-up={effects[key]! > 0}>{effects[key]! > 0 ? "+" : "−"}{Math.abs(effects[key]!)} {name}</li> : null)}{place && <li data-up="true">{place} mejoró</li>}</ul>;

/** Un caso que no sale en la semana: sirve para comparar antes y después, sin puntos. */
const CasoNuevo = ({ numero, titulo, onPick }: { numero: number; titulo: string; onPick: (option: number) => void }) => { const caso = CASOS[numero]; return <section className="barrio-caso" aria-label={titulo}><h3>{titulo}</h3><p>{caso.says}</p><div>{(numero ? [1, 0] : [0, 1]).map((i) => <button type="button" key={i} data-caso={i} onClick={() => onPick(i)}>{caso.options[i]}</button>)}</div></section>; };

/** Cidi celebra los aciertos y saca la lupa cuando algo salió mal. */
const Reaccion = ({ grew, bien }: { grew: boolean; bien: boolean }) => <p className="barrio-cidi" data-bien={bien}><img src={`/barrio/cidi-${bien ? "festeja" : "lupa"}.webp`} width={84} height={84} alt="" /><strong>{grew ? "¡El barrio creció!" : bien ? "¡Bien pensado!" : "Ojo, miremos qué pasó."}</strong></p>;

type Outcome = { id: string; option: number; grew: boolean } | null;

export default function BarrioGame({ value, onChange, onSave }: { value: unknown; onChange: (next: BarrioState) => void; onSave: SaveWork }) {
  const state = normalizeBarrio(value);
  const { play, toggle } = useSound();
  const [openId, setOpenId] = useState<string | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [news, setNews] = useState("Toca el globo de Doña Meche para escucharla.");
  const panel = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shownId = outcome ? outcome.id : openId && state.open.some((event) => event.id === openId) ? openId : null;
  const shown = shownId ? enSemana(state, shownId) : null;
  const cards = picked.map((i) => state.hand[i]);
  const urgent = expiring(state).map((event) => event.id);
  const won = barrioWon(state);
  const anchor = shown && !state.ended ? ANCHOR[shown.place] : null;
  useEffect(() => {
    if (!shown) return;
    panel.current?.focus({ preventScroll: true });
    // En celular el menú fijo tapaba la pregunta. Al abrir, sube lo justo; al decidir, deja ver también cómo cambia el lugar.
    panel.current?.closest("section")?.scrollIntoView({ block: outcome && window.innerWidth <= 820 ? "end" : "nearest" });
  }, [shown?.id, outcome]);

  const pick = (i: number) => { setPicked(picked.includes(i) ? picked.filter((n) => n !== i) : [...picked, i]); play("toca"); };
  const covers = (needs: Skill[]) => { const left = [...cards]; return needs.every((skill) => { const at = left.indexOf(skill); if (at < 0) return false; left.splice(at, 1); return true; }); };
  const decide = (index: number) => {
    if (!shown) return;
    const next = resolve(state, shown.id, index);
    if (next === state) return;
    const grew = next.grown.length > state.grown.length;
    setOutcome({ id: shown.id, option: index, grew }); setPicked([]);
    onChange(next); play(grew ? "gana" : (shown.options[index].effects.confianza ?? 0) < 0 ? "mal" : "bien");
  };
  const close = () => { setOpenId(null); setOutcome(null); setPicked([]); };
  const sleep = () => {
    const late = expiring(state), next = endDay(state), arrived = next.open.filter((event) => event.since === next.day);
    close(); onChange(next); play(late.length ? "mal" : "bien");
    setNews([late.length ? `${late.map(({ id }) => eventOf(id).who).join(" y ")} se quedó sin ayuda. Confianza −${late.length}.` : "", arrived.length ? `Hoy te buscan: ${arrived.map(({ id }) => eventOf(id).who).join(" y ")}.` : ""].filter(Boolean).join(" "));
  };
  const change = () => { const next = swapCard(state, picked[0]); if (next !== state) { onChange(next); setPicked([]); play("toca"); } };
  const again = () => { close(); onChange(restartBarrio(state)); setNews("Una semana nueva. Toca el primer globo."); };

  return <GameFrame id="barrio" kicker="Domina la IA · El juego grande" title="Barrio Raíz" promise="Siete días en una cuadra junto al mar. Los vecinos descubren la IA y tú tienes una mano de cartas para ayudarles a usarla bien." sound={toggle}
    how={["Toca un globo para escuchar a un vecino.", "Elige una salida y pon las cartas que pide, desde tu mano o tocando sus fichas. La salida más rápida no siempre conviene, aunque tengas sus cartas. Lo que no resuelvas vuelve otra semana con otra cara.", "Lo que no atiendes hoy espera hasta mañana. Las cartas que no uses se quedan contigo.", `Termina la semana con ${GOAL_TRUST} de confianza y ${GOAL_PLACES} lugares mejorados. Con ${WISE} de saber, tu mano crece.`]}>
    {state.plays === 0 && state.day === 1 && !state.log.length && state.reto?.antes === undefined && <CasoNuevo numero={casoDe(0, "antes")} titulo="Antes de empezar: ¿tú qué harías?" onPick={(i) => { onChange(answerCaso(state, "antes", i)); play("toca"); stage.current?.focus({ preventScroll: true }); }} />}
    <div className="barrio" ref={stage} tabIndex={-1} data-tono={state.tono ?? 0} data-open={!!shown && !state.ended}>
      <dl className="barrio-hud"><div><dt>Confianza</dt><dd>{state.confianza}<small>/{MAX_TRUST}</small></dd></div><div><dt>Monedas</dt><dd>{state.monedas}</dd></div><div><dt>Saber</dt><dd>{state.saber}</dd></div><div><dt>Lugares</dt><dd>{state.grown.length}<small>/5</small></dd></div></dl>
      <div className="barrio-dia"><span>Día</span><strong>{state.day}</strong><span>de {DAYS}</span></div>
      <div className="barrio-ventana"><div className="barrio-mundo" style={anchor ? { "--px": anchor.left, "--py": anchor.top, transformOrigin: `${anchor.left}% ${anchor.top}%` } as CSSProperties : undefined}>
        <BarrioScene grown={state.grown} tono={state.tono ?? 0} />
        {!state.ended && state.open.map(({ id }) => { const event = eventOf(id), same = state.open.filter((other) => eventOf(other.id).place === event.place), n = same.findIndex((other) => other.id === id), spot = ANCHOR[event.place]; return <button type="button" key={id} className="barrio-globo" data-urgent={urgent.includes(id)} data-active={shown?.id === id} style={{ left: `${spot.left}%`, top: `${spot.top}%`, "--n": n - (same.length - 1) / 2 } as CSSProperties} aria-label={`${event.who}, ${PLACES[event.place]}${urgent.includes(id) ? ". Se puede ayudar solo hoy" : ""}`} onClick={() => { setOutcome(null); setPicked([]); setOpenId(id); play("toca"); }}><Portrait id={event.who as PersonId} /><span aria-hidden="true">{urgent.includes(id) ? "hoy" : "!"}</span></button>; })}
      </div></div>
      {!state.ended && !shown && <p className="barrio-noticia" role="status">{state.open.length ? (state.log.some((entry) => entry.day === state.day && entry.option >= 0) ? `Falta escuchar a ${state.open.map(({ id }) => eventOf(id).who).join(" y ")}.` : news) : "Por hoy todos están atendidos. Puedes terminar el día."}</p>}

      {shown && !state.ended && <section className="barrio-suceso" key={`${shown.id}-${!!outcome}`} aria-labelledby="barrio-suceso-title" onDragOver={(event) => { if (!outcome) event.preventDefault(); }} onDrop={(event) => { const i = Number(event.dataTransfer.getData("text/plain")); if (Number.isInteger(i) && state.hand[i] && !picked.includes(i)) pick(i); }}>
        <button type="button" className="barrio-cerrar" aria-label="Volver al barrio" onClick={close}>×</button>
        <header><Portrait id={shown.who as PersonId} /><div><h3 id="barrio-suceso-title" ref={panel} tabIndex={-1}>{shown.who}</h3><p>{PLACES[shown.place]}{state.repaso?.includes(shown.id) ? " · vuelve con otra cara" : ""}</p></div></header>
        {!outcome ? <><blockquote>{shown.says}</blockquote>
          <div className="barrio-salidas">{((state.seed + EVENTS.findIndex((event) => event.id === shown.id)) % 2 ? [0, 1] : [1, 0]).map((i) => { const option = shown.options[i], lack = missing(state, option), ready = covers(option.needs); return <div key={option.label} className="barrio-salida" data-ready={ready} data-opcion={i}>
            <p>{option.label}</p>
            <div className="barrio-ranuras">{option.needs.length ? option.needs.map((skill) => <button type="button" className="barrio-ranura" key={skill} data-skill={skill} aria-pressed={cards.includes(skill)} disabled={!state.hand.includes(skill)} onClick={() => pick(cards.includes(skill) ? picked.find((n) => state.hand[n] === skill)! : state.hand.indexOf(skill))}><Icon skill={skill} />{SKILLS[skill].name}</button>) : null}</div>
            <button type="button" className="barrio-hacer" disabled={!ready} onClick={() => decide(i)}>{ready ? "Hacer esto" : lack.length ? `No tienes: ${lack.map((skill) => SKILLS[skill].name).join(", ")}` : "Pon las cartas que pide"}</button>
          </div>; })}</div></>
          : <div className="barrio-resultado"><Reaccion grew={outcome.grew} bien={(shown.options[outcome.option].effects.confianza ?? 0) >= 0} /><p>{shown.options[outcome.option].result}</p><p className="barrio-porque"><strong>La señal:</strong> {shown.porque}</p><Deltas effects={shown.options[outcome.option].effects} place={outcome.grew ? PLACES[shown.place] : undefined} /><button type="button" className="aprende-btn" onClick={close}>Seguir en el barrio</button></div>}
      </section>}

      {!state.ended && <div className="barrio-mano"><h3 className="visually-hidden">Tu mano</h3><ul>{state.hand.map((skill, i) => { const on = picked.includes(i); return <li key={`${i}-${skill}-${state.day}`} style={{ "--i": i - (state.hand.length - 1) / 2 } as CSSProperties}><button type="button" className="barrio-carta" data-skill={skill} aria-pressed={on} draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", String(i))} onClick={() => pick(i)}><Icon skill={skill} /><strong>{SKILLS[skill].name}</strong><span>{SKILLS[skill].use}</span></button></li>; })}</ul>
        <div className="barrio-acciones"><button type="button" className="barrio-cambiar" disabled={picked.length !== 1 || state.monedas < 1} onClick={change}>Cambiar carta · 1 moneda</button><button type="button" className="aprende-btn" onClick={sleep}>Terminar el día{urgent.length > 0 && <small>{urgent.length === 1 ? "1 vecino se queda sin ayuda" : `${urgent.length} vecinos se quedan sin ayuda`}</small>}</button></div></div>}
    </div>
    <div className="barrio-tonos" role="group" aria-labelledby="barrio-tonos-title"><p id="barrio-tonos-title">Ponle tu ambiente</p>{TONOS.map((name, i) => <button type="button" key={name} data-tono={i} aria-pressed={(state.tono ?? 0) === i} onClick={() => { onChange(setTono(state, i)); play("toca"); }}><i aria-hidden="true" />{name}</button>)}</div>
    <BarrioPostal stage={stage} datos={`Día ${state.day} de ${DAYS} · ${state.grown.length} de 5 lugares · Confianza ${state.confianza}/${MAX_TRUST}`} />
    {state.ended && <GameResult key={state.plays} tone={won ? "gana" : "sigue"} mood={won ? "feliz" : "preocupada"} title={won ? "El barrio echó raíces" : state.confianza === 0 ? "El barrio dejó de confiar" : "La semana terminó y falta por hacer"}>
      <p>{won ? "Usaste la IA donde ayudaba y pusiste a una persona donde hacía falta." : `Lograste ${state.confianza} de confianza y ${state.grown.length} ${state.grown.length === 1 ? "lugar mejorado" : "lugares mejorados"}. La meta es ${GOAL_TRUST} y ${GOAL_PLACES}. Prueba cambiar las cartas que no te sirven y atender primero lo que vence hoy. Para la próxima, tus vecinos juntaron ${HELP} monedas extra.`}</p>
      {state.ended && state.plays === 1 && state.reto?.antes !== undefined && state.reto.despues === undefined && <CasoNuevo numero={casoDe(0, "despues")} titulo="Un último caso: este no salió en la semana" onPick={(i) => { onChange(answerCaso(state, "despues", i)); play("toca"); }} />}
      {state.ended && state.plays === 1 && state.reto?.antes !== undefined && state.reto.despues !== undefined && <section className="barrio-caso" aria-label="Antes y después" role="status"><h3>Antes y después</h3><ul>{(["antes", "despues"] as const).map((momento) => { const caso = CASOS[casoDe(0, momento)], elegida = state.reto![momento]!; return <li key={momento}><strong>{momento === "antes" ? "Antes de jugar" : "Ahora"}:</strong> {elegida === 0 ? "viste la señal." : "se te pasó la señal."} {caso.porque}</li>; })}</ul></section>}
      <ol className="agente-registro">{state.log.map((entry, i) => { const event = enSemana(state, entry.id); return <li key={i} data-ok={entry.option === 0 || (entry.option === 1 && (event.options[1].effects.confianza ?? 0) >= 0)}><p><strong>Día {entry.day}. {event.who}:</strong> {event.says}</p><p>{entry.option < 0 ? "Se quedó sin ayuda." : event.options[entry.option].result}</p><p><strong>La señal:</strong> {event.porque}</p></li>; })}</ol>
      <button type="button" className="aprende-btn" onClick={again}>Vivir otra semana</button>
    </GameResult>}
    {(state.ended || state.plays > 0) && <TakeAway id="barrio-llevar" title="Mi barrio y la IA · Barrio Raíz" context={`Semanas jugadas: ${state.plays}.`} question="¿Quién cerca de ti está empezando a usar IA? ¿Qué carta le regalarías primero y por qué?" placeholder="A… le regalaría la carta de… porque…" onSave={onSave} />}
  </GameFrame>;
}
