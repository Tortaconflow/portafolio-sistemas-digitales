import { useEffect, useRef, useState } from "react";
import { TURNO_MODES, TURNO_ROUNDS, TURNO_SPOTS, type TurnoMode, type TurnoOption } from "./calle-viva-turnos.ts";

const RECORD_KEY = "cidiks_calle_viva_records_v1";
const WALK_AWAY: TurnoOption = {
  label: "Dejar pasar",
  cost: 0,
  trust: 0,
  result: "El cliente se queda con la duda. Conservas tus fichas para el resto del turno.",
};

type Records = Partial<Record<TurnoMode, number>>;
type Game = { mode: TurnoMode; answers: TurnoOption[]; showingResult: boolean };

function readRecords(): Records {
  try {
    const data = JSON.parse(localStorage.getItem(RECORD_KEY) ?? "{}");
    const entries = (Object.keys(TURNO_MODES) as TurnoMode[])
      .map((mode) => [mode, data[mode]] as const)
      .filter(([, score]) => Number.isInteger(score) && score >= 0 && score <= 18);
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export function CalleVivaTurno() {
  const [game, setGame] = useState<Game>();
  const [records, setRecords] = useState<Records>({});
  const [showClue, setShowClue] = useState(false);
  const heading = useRef<HTMLElement | null>(null);
  const focusHeading = useRef(false);

  useEffect(() => setRecords(readRecords()), []);
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    heading.current?.focus();
  }, [game]);

  const mode = game && TURNO_MODES[game.mode];
  const answers = game?.answers ?? [];
  const spent = answers.reduce((total, option) => total + option.cost, 0);
  const trust = answers.reduce((total, option) => total + option.trust, 0);
  const ended = Boolean(mode && answers.length === mode.rounds && !game?.showingResult);
  const roundIndex = answers.length - Number(game?.showingResult ?? false);
  const round = TURNO_ROUNDS[roundIndex];
  const spot = round ? TURNO_SPOTS[round.spot] : undefined;
  const result = game?.showingResult ? answers[roundIndex] : undefined;
  const remaining = (mode?.budget ?? 0) - spent;

  function start(mode: TurnoMode) {
    focusHeading.current = true;
    setShowClue(false);
    setGame({ mode, answers: [], showingResult: false });
  }

  function choose(option: TurnoOption) {
    focusHeading.current = true;
    setGame((previous) => {
      if (!previous || previous.showingResult) return previous;
      const budget = TURNO_MODES[previous.mode].budget;
      const spent = previous.answers.reduce((total, answer) => total + answer.cost, 0);
      if (previous.answers.length >= TURNO_MODES[previous.mode].rounds || option.cost > budget - spent) return previous;
      return { ...previous, answers: [...previous.answers, option], showingResult: true };
    });
  }

  function advance() {
    if (!game || !mode || !game.showingResult) return;
    if (answers.length === mode.rounds) {
      const saved = readRecords();
      const best = Math.max(saved[game.mode] ?? 0, records[game.mode] ?? 0, trust);
      const next = { ...records, ...saved, [game.mode]: best };
      setRecords(next);
      try {
        localStorage.setItem(RECORD_KEY, JSON.stringify(next));
      } catch {
        // The current run still works if browser storage is blocked.
      }
    }
    setShowClue(false);
    focusHeading.current = true;
    setGame({ ...game, showingResult: false });
  }

  function backToModes() {
    focusHeading.current = true;
    setGame(undefined);
  }

  const trackHeading = (element: HTMLElement | null) => { heading.current = element; };
  const showTitle = !game || !mode;

  return (
    <section className="calle-turno" id="turno-del-barrio" aria-labelledby="turno-del-barrio-title" tabIndex={-1}>
      <header className="calle-turno-header">
        <div>
          <h3 id="turno-del-barrio-title" tabIndex={showTitle ? -1 : undefined} ref={showTitle ? trackHeading : undefined}>Turno del barrio</h3>
          <p>Atiende a tus vecinos y gana su confianza antes de quedarte sin fichas de tiempo.</p>
        </div>
        {mode && !ended && <span className="calle-turno-mode">{mode.label}</span>}
      </header>

      {showTitle ? (
        <div className="calle-turno-modes">
          {(Object.entries(TURNO_MODES) as [TurnoMode, typeof TURNO_MODES[TurnoMode]][]).map(([id, detail]) => (
            <article className="calle-turno-mode-card" key={id}>
              <h4>{detail.label}</h4>
              <p>{detail.rounds} clientes · {detail.budget} fichas · Meta de {detail.target} puntos de confianza.</p>
              {records[id] !== undefined && <p className="calle-turno-record">Mejor marca: {records[id]} puntos</p>}
              <button className="taller-btn taller-btn--primary" type="button" onClick={() => start(id)}>Jugar {detail.label.toLowerCase()}</button>
            </article>
          ))}
        </div>
      ) : ended ? (
        <div className="calle-turno-content">
          <h4 tabIndex={-1} ref={trackHeading}>{trust >= mode.target ? "¡El barrio confía en ti!" : "Cerraste el turno"}</h4>
          <p>Confianza conseguida: <strong>{trust} de {mode.target} puntos</strong>. Te quedan <strong>{remaining} fichas</strong>.</p>
          <p className="calle-turno-record">Mejor marca en {mode.label.toLowerCase()}: {records[game.mode]} puntos</p>
          <p>{trust >= mode.target ? "Completaste la meta. Prueba otra combinación y compárala con tu mejor marca." : "Prueba reservar las respuestas más completas para las dudas donde de verdad cambien el resultado."}</p>
          <details className="calle-turno-log">
            <summary>Revisar las decisiones del turno</summary>
            <ol>
              {answers.map((option, index) => (
                <li key={index}><strong>{TURNO_ROUNDS[index].customer}:</strong> {option.result}</li>
              ))}
            </ol>
          </details>
          <div className="calle-turno-actions">
            <button className="taller-btn taller-btn--primary" type="button" onClick={() => start(game.mode)}>Repetir turno</button>
            {game.mode === "rapido" && <button className="taller-btn taller-btn--outline" type="button" onClick={() => start("pico")}>Probar hora pico</button>}
            <button className="taller-btn taller-btn--ghost" type="button" onClick={backToModes}>Elegir modo</button>
          </div>
        </div>
      ) : round && spot && (
        <div className="calle-turno-content">
          <dl className="calle-turno-hud" aria-label="Marcador del turno">
            <div><dt>Fichas de tiempo</dt><dd>{remaining} / {mode.budget}</dd></div>
            <div><dt>Confianza</dt><dd>{trust} / {mode.target}</dd></div>
            <div><dt>Cliente</dt><dd>{roundIndex + 1} / {mode.rounds}</dd></div>
          </dl>
          <ol className="calle-turno-track" aria-label="Paradas del turno">
            {TURNO_ROUNDS.slice(0, mode.rounds).map((stop, number) => (
              <li key={number} aria-current={number === roundIndex ? "step" : undefined} className={number < roundIndex ? "is-visited" : ""}>
                <span aria-hidden="true">{number < roundIndex ? "✓" : TURNO_SPOTS[stop.spot].symbol}</span>
                <span>{TURNO_SPOTS[stop.spot].name}</span>
              </li>
            ))}
          </ol>
          {result ? (
            <div className={`calle-turno-result${result.trust > 0 ? " is-positive" : ""}`}>
              <h4 tabIndex={-1} ref={trackHeading}>Lo que pasó con {round.customer}</h4>
              <p>{result.result}</p>
              <p><strong>+{result.trust} confianza</strong> · {result.cost} {result.cost === 1 ? "ficha usada" : "fichas usadas"}</p>
              <button className="taller-btn taller-btn--primary" type="button" onClick={advance}>
                {answers.length === mode.rounds ? "Cerrar el turno" : "Atender al siguiente cliente"}
              </button>
            </div>
          ) : (
            <>
              <div className="calle-turno-ticket">
                <div className="calle-turno-ticket-copy">
                  <p>{spot.name}</p>
                  <h4 tabIndex={-1} ref={trackHeading}>{round.customer} necesita ayuda</h4>
                  <blockquote>{round.request}</blockquote>
                </div>
                <img src={spot.art} alt="" width="120" height="100" />
              </div>
              <div className="calle-turno-options" role="group" aria-label="Decisiones para atender al cliente">
                {round.options.map((option) => (
                  <button className="calle-turno-option" type="button" key={option.label} disabled={option.cost > remaining} onClick={() => choose(option)}>
                    <span>{option.label}</span>
                    <small>{option.cost} {option.cost === 1 ? "ficha" : "fichas"}</small>
                  </button>
                ))}
              </div>
              {remaining === 0 && <p>Te quedaste sin fichas. Puedes dejar pasar al cliente y ver tu balance final.</p>}
              {showClue && <p className="calle-turno-clue" id="calle-turno-clue">{round.clue}</p>}
              <div className="calle-turno-actions">
                <button className="taller-btn taller-btn--outline" type="button" aria-expanded={showClue} aria-controls={showClue ? "calle-turno-clue" : undefined} onClick={() => setShowClue(!showClue)}>
                  {showClue ? "Ocultar pista" : "Pedir una pista"}
                </button>
                <button className="taller-btn taller-btn--ghost" type="button" onClick={() => choose(WALK_AWAY)}>Dejar pasar al cliente</button>
                <button className="taller-btn taller-btn--ghost" type="button" onClick={backToModes}>Salir del turno</button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
