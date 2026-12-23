import { useState } from "react";
import { ARRIVALS, ENERGY, GOAL, MAX_LOST, PATIENCE, STATIONS, TIDES, UPGRADE_COST, bottleneck, canPlay, costs, createMarea, hasWon, isOver, normalizeMarea, planEnergy, playTide, type MareaState, type Order, type Station, type TidePlan, type Upgrade } from "./marea.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

const EMPTY: TidePlan = { work: [0, 0, 0], pause: false, buy: null };
const UPGRADES: { id: Upgrade; title: string; text: string }[] = [
  { id: "plantilla", title: "Respuestas listas", text: "Responder cuesta la mitad: ½ gota." },
  { id: "lotes", title: "Preparar por lotes", text: "Preparar cuesta la mitad: 1 gota." },
];
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Fish({ order, tide, chosen }: { order: Order; tide: number; chosen: boolean }) {
  const left = PATIENCE - (tide - order.born);
  return <li className="pez" data-left={left} data-chosen={chosen}>
    <svg viewBox="0 0 54 34" aria-hidden="true"><path d="M39 17 52 6v22Z" /><ellipse cx="23" cy="17" rx="20" ry="13" /><circle cx="13" cy="14" r="3" fill="#fff" /><circle cx="12.5" cy="14" r="1.6" fill="#0b3550" /></svg>
    <span aria-hidden="true">{left <= 0 ? "!" : left}</span><span className="visually-hidden">{left <= 0 ? "Se va en esta marea" : `Espera ${plural(left, "marea", "mareas")} más`}</span>
  </li>;
}

export default function MareaGame({ value, onChange, onSave }: { value: unknown; onChange: (next: MareaState) => void; onSave: SaveWork }) {
  const state = normalizeMarea(value);
  const [plan, setPlan] = useState<TidePlan>(EMPTY);
  const { play, toggle } = useSound();
  const cost = costs(state.upgrade);
  const spent = planEnergy(state, plan);
  const free = ENERGY - spent;
  const over = isOver(state), won = hasWon(state);
  const last = state.notes.at(-1);
  const narrow = bottleneck(state);
  const set = (station: Station, amount: number) => { const work = [...plan.work] as TidePlan["work"]; work[station] = amount; setPlan({ ...plan, work }); play("toca"); };
  const pass = () => {
    const next = playTide(state, plan);
    if (next === state) return;
    onChange(next); setPlan(EMPTY);
    play(isOver(next) ? (hasWon(next) ? "gana" : "mal") : next.lost > state.lost ? "mal" : "bien");
  };
  const restart = () => { onChange(createMarea(state.plays, state.best, state.won)); setPlan(EMPTY); };
  const nextArrivals = ARRIVALS[state.tide + 1] ?? 0;
  const report = last && [last.moved[2] > 0 && `Entregaste ${last.moved[2]}.`, last.lost > 0 && `${plural(last.lost, "pedido se fue", "pedidos se fueron")} de tanto esperar.`, last.paused && "Avisaste a los nuevos que hoy no podías recibirlos.", !over && state.queues[narrow].length >= 4 && `Se está juntando agua en ${STATIONS[narrow].toLowerCase()}.`].filter(Boolean).join(" ");

  return <GameFrame id="marea" kicker="Organizar el trabajo · 8 mareas" title="Marea alta" promise="Cada pez es un pedido. Tu energía no alcanza para todo: decide qué mover antes de que se cansen de esperar." sound={toggle}
    how={["Cada marea tienes 6 gotas de energía. Repártelas entre responder, preparar y entregar.", "Un pedido avanza una poza por marea. El número dice cuántas mareas más puede esperar.", `Una sola vez puedes gastar ${UPGRADE_COST} gotas en una mejora permanente. Elige bien cuál.`, `Entrega ${GOAL} pedidos y pierde ${MAX_LOST} como máximo.`]}>
    <dl className="juego-cuentas marea-cuentas"><div><dt>Marea</dt><dd>{Math.min(state.tide + 1, TIDES)} de {TIDES}</dd></div><div><dt>Entregados</dt><dd>{state.delivered} de {GOAL}</dd></div><div><dt>Perdidos</dt><dd>{state.lost}</dd></div></dl>
    {!over && <>
      <div className="juego-mision"><Gota mood={state.lost > MAX_LOST || state.queues[narrow].length >= 5 ? "preocupada" : "atenta"} size={64} /><div><h3>{state.tide === 0 ? "Llegaron los primeros pedidos" : "¿Qué mueves en esta marea?"}</h3><p role="status">{report || "Empieza por responderles. Todavía no hay nada que preparar."}</p></div></div>
      <div className="marea-energia"><span aria-hidden="true">{Array.from({ length: ENERGY }, (_, i) => <i key={i} data-fill={free >= i + 1 ? "si" : free > i ? "medio" : "no"} />)}</span><strong role="status">{plural(free, "gota libre", "gotas libres")}</strong></div>
    </>}
    <ol className="marea-pozas">{STATIONS.map((name, index) => {
      const i = index as Station, queue = state.queues[i], amount = plan.work[i];
      const more: TidePlan = { ...plan, work: plan.work.map((n, k) => k === i ? n + 1 : n) as TidePlan["work"] };
      return <li key={name} data-narrow={!over && queue.length >= 4 && narrow === i}>
        <div className="marea-poza-head"><h3>{name}</h3><span>{plural(queue.length, "pedido", "pedidos")} · {cost[i] === 0.5 ? "½" : cost[i]} {cost[i] > 1 ? "gotas" : "gota"} c/u</span></div>
        <ul className="marea-peces" aria-label={`Pedidos por ${name.toLowerCase()}`}>{queue.map((order, n) => <Fish key={order.id} order={order} tide={state.tide} chosen={n < amount} />)}{!queue.length && <li className="marea-vacia">Agua tranquila</li>}</ul>
        {!over && <div className="marea-control" role="group" aria-label={name}><button type="button" aria-label={`${name}: uno menos`} disabled={amount === 0} onClick={() => set(i, amount - 1)}>−</button><output>{amount}</output><button type="button" aria-label={`${name}: uno más`} disabled={!canPlay(state, more)} onClick={() => set(i, amount + 1)}>+</button></div>}
      </li>;
    })}</ol>
    {!over && <>
      <div className="marea-extras">
        <section aria-labelledby="marea-llegan"><h4 id="marea-llegan">Próxima marea</h4><p>{nextArrivals ? `Llegan ${nextArrivals} pedidos nuevos.` : "No llegan pedidos nuevos."}</p>{nextArrivals > 0 && <button type="button" className="marea-opcion" aria-pressed={plan.pause} onClick={() => { setPlan({ ...plan, pause: !plan.pause }); play("toca"); }}><strong>{plan.pause ? "✓ Compuerta cerrada" : "Cerrar la compuerta"}</strong><span>Les avisas que hoy no puedes. No cuentan como perdidos.</span></button>}</section>
        <section aria-labelledby="marea-mejora"><h4 id="marea-mejora">{state.upgrade ? "Tu mejora" : `Una mejora · ${UPGRADE_COST} gotas`}</h4>{state.upgrade ? <p>{UPGRADES.find((u) => u.id === state.upgrade)!.title}. {UPGRADES.find((u) => u.id === state.upgrade)!.text}</p> : UPGRADES.map((u) => { const chosen = plan.buy === u.id; return <button type="button" className="marea-opcion" key={u.id} aria-pressed={chosen} disabled={!chosen && !canPlay(state, { ...plan, buy: u.id })} onClick={() => { setPlan({ ...plan, buy: chosen ? null : u.id }); play("toca"); }}><strong>{chosen ? "✓ " : ""}{u.title}</strong><span>{u.text} Sirve desde la próxima marea.</span></button>; })}</section>
      </div>
      <button type="button" className="aprende-btn marea-pasar" onClick={pass}>Dejar pasar la marea</button>
    </>}
    {over && <GameResult tone={won ? "gana" : "sigue"} mood={won ? "feliz" : "preocupada"} title={won ? "Bajó la marea y todo fluyó" : state.lost > MAX_LOST ? "Demasiados pedidos se cansaron de esperar" : `Te faltaron ${GOAL - state.delivered} para la meta`}>
      <p>{state.upgrade === "lotes" ? "Mejoraste el paso más lento, y por eso avanzó todo lo demás." : state.upgrade === "plantilla" ? "Respondiste más rápido, pero los pedidos siguieron atorados al preparar. Mejorar un paso que no frena casi no se nota." : "Jugaste sin mejora. ¿Qué paso cuesta más gotas y junta más espera?"}</p>
      <div className="marea-historia"><h4>Energía sin usar y pérdidas por marea</h4><ol>{state.notes.map((note) => <li key={note.tide} data-lost={note.lost > 0}><strong>{note.tide}</strong><span>{note.moved.join(" · ")}</span><small>{note.lost ? `${note.lost} se ${note.lost === 1 ? "fue" : "fueron"}` : note.unused ? `sobró ${note.unused}` : "completa"}</small></li>)}</ol><p>Los tres números son lo que moviste: responder · preparar · entregar.</p></div>
      <p>Tu mejor marca: {plural(state.best, "pedido entregado", "pedidos entregados")}.{!won && " Prueba terminar lo que ya empezaste antes de abrir algo nuevo."}</p>
      <button type="button" className="aprende-btn" onClick={restart}>Probar otra estrategia</button>
    </GameResult>}
    {(over || state.plays > 0) && <TakeAway id="marea-llevar" title="Mi cuello de botella · Marea alta" context={`Mejor marca en el juego: ${state.best} pedidos.`} question="En tu trabajo, escuela o casa, ¿dónde se junta la espera y qué pequeño cambio probarías ahí?" placeholder="Todo se atora cuando… Probaría…" onSave={onSave} />}
    {!over && state.tide > 0 && <button type="button" className="aprende-save" onClick={restart}>Empezar de nuevo</button>}
  </GameFrame>;
}
