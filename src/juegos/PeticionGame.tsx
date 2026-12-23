import { PEDIDOS, SLOTS, answerFor, isSolved, normalizePeticion, openPedido, pedidoOf, send, toggleCard, type PeticionState } from "./peticion.ts";
import { GameFrame, GameResult, Gota, TakeAway, useSound, type SaveWork } from "./shared.tsx";

export default function PeticionGame({ value, onChange, onSave }: { value: unknown; onChange: (next: PeticionState) => void; onSave: SaveWork }) {
  const state = normalizePeticion(value);
  const item = pedidoOf(state);
  const { play, toggle } = useSound();
  const last = state.sent.at(-1);
  const lines = last ? answerFor(item, last) : [];
  const missing = lines.filter((line) => !line.ok).length;
  const solved = !!last && missing === 0;
  const same = !!last && last.length === state.picked.length && last.every((id) => state.picked.includes(id));
  const noise = (last ?? []).flatMap((id) => { const card = item.cards.find((entry) => entry.id === id); return card?.noise ? [card] : []; });
  const position = PEDIDOS.findIndex((entry) => entry.id === item.id);

  return <GameFrame id="peticion" kicker="Domina la IA · Pedir" title="Dile a Cidi" promise="Lo que no le dices, lo inventa. Elige los cuatro datos que de verdad cambian el resultado." sound={toggle}
    how={["Lee la situación. Cidi no la conoce: solo recibe lo que tú le mandes.", `Agrega a tu petición ${SLOTS} datos como máximo.`, "Envíala y mira qué entendió y qué tuvo que suponer.", "Cambia los datos y vuelve a enviar. Corregir también es parte de pedir."]}>
    <div className="lupas-casos" role="group" aria-label="Situaciones">{PEDIDOS.map((entry) => <button type="button" key={entry.id} aria-pressed={entry.id === item.id} onClick={() => { if (entry.id !== item.id) { onChange(openPedido(state, entry.id)); play("toca"); } }}>{state.solved[entry.id] && <span aria-label="Resuelto">✓ </span>}{entry.title}</button>)}</div>
    <div className="juego-mision"><Gota mood={solved ? "feliz" : last ? "preocupada" : "atenta"} size={64} /><div><h3>{item.title}</h3><p>{item.brief}</p></div></div>
    <div className="peticion-mesa">
      <section aria-labelledby="peticion-datos"><h4 id="peticion-datos">Datos que puedes agregar</h4><div className="peticion-cartas">{item.cards.map((card) => { const on = state.picked.includes(card.id); return <button type="button" key={card.id} aria-pressed={on} disabled={!on && state.picked.length >= SLOTS} onClick={() => { onChange(toggleCard(state, card.id)); play("toca"); }}><span aria-hidden="true">{on ? "✓" : "+"}</span>{card.text}</button>; })}</div></section>
      <section aria-labelledby="peticion-chat"><h4 id="peticion-chat">Tu petición · {state.picked.length} de {SLOTS} datos</h4>
        <div className="peticion-chat"><div className="peticion-tuya"><p>{item.ask}</p>{state.picked.map((id) => <p key={id}>{item.cards.find((card) => card.id === id)!.text}</p>)}</div>
          <button type="button" className="aprende-btn" disabled={same} onClick={() => { onChange(send(state)); play(isSolved(item, state.picked) ? "gana" : "mal"); }}>{last ? "Enviar otra vez" : "Enviar a Cidi"}</button>
          {last && <div className="peticion-cidi" key={state.sent.length} role="status"><p className="peticion-envio">Lo que hizo Cidi · envío {state.sent.length}</p>{lines.map((line) => <p key={line.card} data-ok={line.ok}><span>{line.ok ? line.given : line.assumed}</span><small>{line.name}: {line.ok ? "se lo dijiste" : "lo inventó"}</small></p>)}</div>}
        </div>
      </section>
    </div>
    {last && !solved && <p className="peticion-pista">{missing === 4 ? "Cidi rellenó todo con suposiciones." : `Cidi supuso ${missing} ${missing === 1 ? "cosa" : "cosas"}.`} Busca en la situación el dato que lo habría evitado.{noise[0] && ` Uno de tus datos ocupó espacio: «${noise[0].text}» ${noise[0].noise}`}</p>}
    {solved && <GameResult key={item.id} tone="gana" mood="feliz" title={state.sent.length === 1 ? "Lo entendió a la primera" : `Lo lograste en ${state.sent.length} envíos`}>
      <p>Funcionó porque le diste para quién es, qué debe incluir y qué límite respetar. Los elogios y el «hazlo increíble» no explican nada.</p>
      {position < PEDIDOS.length - 1 && <button type="button" className="aprende-btn" onClick={() => onChange(openPedido(state, PEDIDOS[position + 1].id))}>Siguiente situación</button>}
      <p className="aprende-fine">Las respuestas de Cidi están escritas para este juego. Una IA real puede variar y también equivocarse con una buena petición.</p>
    </GameResult>}
    {Object.keys(state.solved).length > 0 && <TakeAway id="peticion-llevar" title="Mi petición clara · Dile a Cidi" context={`Situaciones resueltas: ${Object.keys(state.solved).length} de ${PEDIDOS.length}.`} question="Escribe una petición que vayas a usar de verdad: para quién es, qué necesitas, qué datos tiene que respetar y cómo lo quieres." placeholder="Necesito… Es para… Debe incluir… No debe…" onSave={onSave} />}
  </GameFrame>;
}
