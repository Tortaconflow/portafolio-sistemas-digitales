import { useEffect, useRef, useState } from "react";
import {
  applyEsquinaAction,
  DAY_BUDGET,
  ESQUINA_CUSTOMERS,
  ESQUINA_FIELD_TASK,
  esquinaCustomersFor,
  newEsquinaRun,
  summarizeEsquinaDay,
  type EsquinaAction,
  type EsquinaRun,
} from "./esquina-viva.ts";

function describeStrategy(run: EsquinaRun) {
  return run.hoursPublished ? "Horario corregido el día 1" : "Respuestas por mensaje";
}

function EsquinaReport({ run, title }: { run: EsquinaRun; title: string }) {
  const firstDay = summarizeEsquinaDay(run, 1);
  const secondDay = summarizeEsquinaDay(run, 2);

  return (
    <div className="esquina-report">
      <h5>{title}</h5>
      <p>{describeStrategy(run)}</p>
      <table>
        <caption className="calle-map-status">Resultados de {title.toLowerCase()}</caption>
        <thead>
          <tr><th scope="col">Resultado</th><th scope="col">Día 1</th><th scope="col">Día 2</th></tr>
        </thead>
        <tbody>
          {([
            ["Respondidas a mano", "direct"],
            ["Resueltas por el horario publicado", "selfService"],
            ["Sin atender", "unanswered"],
            ["Fichas usadas", "spent"],
          ] as const).map(([label, key]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>{firstDay[key]}</td>
              <td>{secondDay[key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EsquinaVivaDosDias({ onSaveFieldTask }: { onSaveFieldTask: () => void }) {
  const [run, setRun] = useState<EsquinaRun>();
  const [previousRun, setPreviousRun] = useState<EsquinaRun>();
  const [lastReply, setLastReply] = useState("");
  const phaseHeading = useRef<HTMLHeadingElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const nextFocus = useRef<"phase" | "queue" | null>(null);
  const day = run?.day;
  const activeDay = day === 1 || day === 2;
  const remaining = run && activeDay ? DAY_BUDGET - run.timeSpent[day] : 0;

  useEffect(() => {
    if (nextFocus.current === "phase") phaseHeading.current?.focus();
    if (nextFocus.current === "queue") {
      const queue = document.getElementById("esquina-clientes");
      (queue?.querySelector<HTMLButtonElement>("button:enabled") ?? closeButton.current)?.focus();
    }
    nextFocus.current = null;
  }, [run]);

  function start() {
    if (run?.day === "finished") setPreviousRun(run);
    nextFocus.current = "phase";
    setLastReply("");
    setRun(newEsquinaRun());
  }

  function act(action: EsquinaAction) {
    if (!run) return;
    const next = applyEsquinaAction(run, action);
    if (next === run) return;

    nextFocus.current = action.type === "close-day" ? "phase" : "queue";
    if (action.type === "reply") setLastReply(ESQUINA_CUSTOMERS[action.customer].reply);
    if (action.type === "publish-hours") setLastReply("Sofía recibe el horario correcto. Maps e Instagram ya muestran el mismo horario.");
    if (action.type === "close-day") setLastReply("");
    setRun(next);
  }

  return (
    <section id="dos-dias-en-esquina-viva" className="calle-turno esquina-dos-dias" tabIndex={-1} aria-labelledby="esquina-dos-dias-title">
      <header className="calle-turno-header esquina-header">
        <div>
          <h3 id="esquina-dos-dias-title">Dos días en Esquina Viva</h3>
          <p>Cada día tienes dos fichas de tiempo. Lo que cambies hoy puede ahorrarte trabajo mañana.</p>
        </div>
        <img src="/aprende/ruta-presencia-barrio-sm.webp" alt="" width="112" height="80" loading="lazy" />
      </header>

      {!run ? (
        <div className="calle-turno-content">
          <p>Maps e Instagram muestran horarios distintos. Atiende a los clientes o invierte el primer día en dejar el horario claro para todos.</p>
          <div className="calle-turno-actions">
            <button className="taller-btn taller-btn--primary" type="button" onClick={start}>Empezar los dos días</button>
          </div>
        </div>
      ) : run.day === "finished" ? (
        <div className="calle-turno-content">
          <h4 tabIndex={-1} ref={phaseHeading}>Balance de los dos días</h4>
          <p>{run.hoursPublished ? "Actualizar el horario ocupó las dos fichas del primer día. Al día siguiente, dos personas resolvieron su duda por su cuenta." : "Responder por mensaje resuelve la duda de quien escribe. Si los horarios siguen distintos, otras personas pueden volver a preguntar."}</p>
          {previousRun && <p className="esquina-compare-note">Las dos partidas tuvieron los mismos clientes y las mismas fichas. Compara qué resolviste en cada día.</p>}
          <div className="esquina-compare">
            {previousRun && <EsquinaReport run={previousRun} title="Partida anterior" />}
            <EsquinaReport run={run} title="Esta partida" />
          </div>
          <div className="calle-turno-clue">
            <h5>Prueba en tu negocio</h5>
            <p>{ESQUINA_FIELD_TASK}</p>
          </div>
          <div className="calle-turno-actions">
            <button className="taller-btn taller-btn--primary" type="button" onClick={start}>Repetir con los mismos clientes</button>
            <a className="taller-btn taller-btn--outline" href="#mi-cuaderno" onClick={onSaveFieldTask}>Guardar la prueba en Mi Cuaderno</a>
          </div>
        </div>
      ) : (
        <div className="calle-turno-content">
          <div className="esquina-day-heading">
            <h4 tabIndex={-1} ref={phaseHeading}>Día {run.day} de 2</h4>
            <p className="calle-turno-mode" aria-live="polite">{remaining} de {DAY_BUDGET} fichas</p>
          </div>
          <dl className="esquina-hours" aria-label="Horarios publicados en la simulación">
            <div><dt>Maps</dt><dd>09:00–{run.hoursPublished ? "19:00" : "18:00"}</dd></div>
            <div><dt>Instagram</dt><dd>09:00–19:00</dd></div>
          </dl>
          {run.day === 2 && (
            <p className="calle-turno-clue">
              {run.hoursPublished ? "Elena y Alicia encontraron el horario en línea. Tus dos fichas de hoy siguen disponibles." : "Elena y Alicia también preguntan por el horario. Cada respuesta ocupa una ficha."}
            </p>
          )}
          {run.day === 1 && (
            <button
              className="calle-turno-option esquina-improvement"
              type="button"
              disabled={remaining < DAY_BUDGET}
              onClick={() => act({ type: "publish-hours" })}
            >
              <span>Confirmar a Sofía y corregir Maps e Instagram</span>
              <small>2 fichas</small>
            </button>
          )}
          <ul id="esquina-clientes" className="esquina-customers" aria-label="Clientes de hoy">
            {esquinaCustomersFor(run.day).map((id) => {
              const customer = ESQUINA_CUSTOMERS[id];
              const outcome = run.outcomes[id];
              return (
                <li key={id} className={outcome ? "esquina-answered" : undefined}>
                  <h5>{customer.name}</h5>
                  <p>«{customer.question}»</p>
                  {outcome ? (
                    <p className="esquina-outcome">{outcome === "self-service" ? "Encontró el horario publicado · 0 fichas" : "Recibió respuesta por mensaje"}</p>
                  ) : (
                    <button className="taller-btn taller-btn--outline" type="button" disabled={remaining === 0} onClick={() => act({ type: "reply", customer: id })}>
                      Responder a {customer.name} · 1 ficha
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p role="status" className="esquina-feedback">{lastReply}</p>
          <div className="calle-turno-actions">
            <button ref={closeButton} className="taller-btn taller-btn--primary" type="button" onClick={() => act({ type: "close-day" })}>
              {run.day === 1 ? "Cerrar día 1 y pasar al día 2" : "Cerrar día 2 y ver el balance"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
