import { STATUS_LABEL, type CaminoStatus, type LabId } from "../aprende-camino.ts";

import { routeStops } from "./ruta.ts";
import { Gota } from "./shared.tsx";

const GAMES = [
  { id: "peticion", title: "Dile a Cidi", skill: "1 · Pedir", hook: "Lo que no le dices a la IA, lo inventa." },
  { id: "lupas", title: "Tres lupas", skill: "2 · Verificar", hook: "Seis frases muy seguras. Solo puedes revisar tres." },
  { id: "canales", title: "Canales de Cidi", skill: "3 · Automatizar", hook: "Tú pones las reglas. El agua las obedece, aunque estén mal." },
  { id: "agente", title: "Guardián del agente", skill: "4 · Supervisar", hook: "Un agente pide permiso. ¿Lo dejas pasar?" },
  { id: "marea", title: "Marea alta", skill: "Organizar el trabajo", hook: "Llegan pedidos y tu energía no alcanza para todos." },
] as const;
type GameId = (typeof GAMES)[number]["id"];
const AI: GameId[] = ["peticion", "lupas", "canales", "agente"];

function Scene({ id }: { id: GameId }) {
  return <svg className="juegos-escena" viewBox="0 0 320 150" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    {id === "peticion" && <><path className="globo" d="M86 24h148q16 0 16 16v48q0 16-16 16h-98l-28 24v-24H86q-16 0-16-16V40q0-16 16-16Z" /><path className="escribe" d="M98 50h122M98 74h78" /></>}
    {id === "canales" && <><path className="agua" d="M20 28h84q22 0 22 22v14q0 20 20 20h154M126 84v44h-70" /><circle className="viaja" r="9" cx="30" cy="28" /><rect x="98" y="50" width="56" height="28" rx="9" /><path d="m117 63 6 7 13-14" /></>}
    {id === "lupas" && <><rect x="52" y="18" width="180" height="116" rx="14" /><path d="M74 44h132M74 66h108M74 88h132M74 110h84" /><g className="mira"><circle cx="196" cy="74" r="32" /><path d="m220 98 28 28" /></g></>}
    {id === "agente" && <><path className="escudo" d="M160 16q28 18 56 18 0 66-56 100-56-34-56-100 28 0 56-18Z" /><path className="palomita" d="m136 74 18 19 32-38" /></>}
    {id === "marea" && <><path className="ola" d="M0 72q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v90H0Z" /><g className="nada"><path d="m128 104 18-12v24Z" /><ellipse cx="104" cy="104" rx="26" ry="16" /></g><g className="nada nada--dos"><path d="m244 118 14-10v20Z" /><ellipse cx="226" cy="118" rx="20" ry="12" /></g></>}
  </svg>;
}

type Statuses = Record<LabId, CaminoStatus>;
function Cards({ ids, statuses }: { ids: GameId[]; statuses: Statuses }) {
  return <div className={`juegos-lista juegos-lista--${ids.length}`}>{GAMES.filter((game) => ids.includes(game.id)).map((game) => <a href={`#juego-${game.id}`} key={game.id} className={`juegos-card juegos-card--${game.id}`}><Scene id={game.id} /><span className="juegos-texto"><small>{game.skill}</small><strong>{game.title}</strong><span>{game.hook}</span><b>{statuses[game.id] === "en-curso" ? "Continuar" : statuses[game.id] === "recorrido" ? "Volver a jugar" : "Jugar"}{statuses[game.id] !== "nuevo" && <em>{STATUS_LABEL[statuses[game.id]]}</em>}</b></span></a>)}</div>;
}

function Ruta({ activities }: { activities: unknown }) {
  const stops = routeStops(activities), here = stops.find((stop) => stop.done < stop.total)?.id;
  return <nav className="ruta" aria-label="Tu ruta para dominar la IA"><h3>Tu ruta</h3><p>Seis paradas, de un minuto a una semana completa. Entra en el orden que quieras.</p>
    <ol>{stops.map((stop, i) => <li key={stop.id} data-done={stop.done === stop.total} data-here={stop.id === here}><a href={`#juego-${stop.id}`}><span className="ruta-punto" aria-hidden="true">{stop.id === here ? <Gota size={40} /> : stop.done === stop.total ? "✓" : i + 1}</span><span><small>{stop.skill}</small><strong>{stop.title}</strong><em>{stop.done} de {stop.total}{stop.id === here ? " · Sigue aquí" : ""}</em></span></a></li>)}</ol>
  </nav>;
}

export function JuegosCatalog({ statuses, place, activities }: { place: "explorar" | "labs" | "academia"; statuses: Statuses; activities: unknown }) {
  const done = AI.filter((id) => statuses[id] === "recorrido").length;
  return <section className="juegos" aria-labelledby={`juegos-${place}`}>
    <div className="juegos-intro"><h2 id={`juegos-${place}`}>Domina la IA jugando</h2><p>Ayuda a un barrio entero o practica una habilidad a la vez. Sin registro y a tu ritmo.</p></div>
    <a className="juegos-grande" href="#juego-barrio"><img src="/aprende/barrio-escena.webp" width={820} height={560} alt="" aria-hidden="true" className="barrio-escena" decoding="async" /><span><small>El juego grande</small><strong>Barrio Raíz</strong><span>Siete días, doce dilemas y una mano de cartas para que tus vecinos usen bien la IA.</span><b>{statuses.barrio === "en-curso" ? "Continuar la semana" : statuses.barrio === "recorrido" ? "Vivir otra semana" : "Entrar al barrio"}</b></span></a>
    <a className="juegos-rapido" href="#juego-destellos"><Gota size={64} /><span><strong>Cinco destellos</strong><span>¿Tienes un minuto? Cinco situaciones con IA y tú decides qué hacer.</span></span><b>{statuses.destellos === "nuevo" ? "Jugar cinco" : "Otros cinco"}</b></a>
    {place !== "academia" && <Ruta activities={activities} />}
    <h3 className="juegos-otros">Practica una habilidad{done > 0 ? ` · ${done} de 4` : ""}</h3>
    <Cards ids={AI} statuses={statuses} />
    {place === "labs" && <><h3 className="juegos-otros">Para organizar tu trabajo</h3><Cards ids={["marea"]} statuses={statuses} /></>}
    {place === "explorar" && <p className="juegos-mas"><a href="#laboratorios">Ver todos los juegos y laboratorios</a></p>}
  </section>;
}
