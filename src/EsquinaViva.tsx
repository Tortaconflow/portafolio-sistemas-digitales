import { useEffect, useRef, useState } from "react";
import {
  applyEsquinaAction,
  canPublishFairNotice,
  DAY_BUDGET,
  ESQUINA_CUSTOMERS,
  ESQUINA_DAYS,
  ESQUINA_FIELD_TASK,
  esquinaCustomersFor,
  fairNoticeCost,
  newEsquinaRun,
  summarizeEsquinaDay,
  type EsquinaAction,
  type EsquinaCustomerId,
  type EsquinaRun,
} from "./esquina-viva.ts";

function describeStrategy(run: EsquinaRun) {
  return run.hoursPublished ? "Horario corregido el día 1" : "Horario inicial sin corregir";
}

function EsquinaReport({ run, title }: { run: EsquinaRun; title: string }) {
  const days = ESQUINA_DAYS.map((day) => summarizeEsquinaDay(run, day));

  return (
    <div className="esquina-report">
      <h5>{title}</h5>
      <p>{describeStrategy(run)}</p>
      <table>
        <caption className="calle-map-status">Resultados de {title.toLowerCase()}</caption>
        <thead>
          <tr>
            <th scope="col">Resultado</th>
            {ESQUINA_DAYS.map((day) => <th scope="col" key={day}>Día {day}</th>)}
          </tr>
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
              {days.map((day, index) => <td key={ESQUINA_DAYS[index]}>{day[key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EsquinaViva({ onSaveFieldTask }: { onSaveFieldTask: () => void }) {
  const [run, setRun] = useState<EsquinaRun>();
  const [previousRun, setPreviousRun] = useState<EsquinaRun>();
  const [lastReply, setLastReply] = useState("");
  const [selected, setSelected] = useState<EsquinaCustomerId>();
  const phaseHeading = useRef<HTMLHeadingElement>(null);
  const nextFocus = useRef<"phase" | EsquinaCustomerId | null>(null);
  const day = run?.day;
  const customers = day && day !== "finished" ? esquinaCustomersFor(day) : [];
  const remaining = run && day && day !== "finished" ? DAY_BUDGET - run.timeSpent[day] : 0;

  useEffect(() => {
    if (nextFocus.current === "phase") phaseHeading.current?.focus();
    else if (nextFocus.current) focusCustomer(nextFocus.current);
    nextFocus.current = null;
  }, [run]);

  function focusCustomer(id: EsquinaCustomerId) {
    document.getElementById(`esquina-cliente-${id}`)?.focus();
  }

  function selectCustomer(id: EsquinaCustomerId) {
    setSelected(id);
    focusCustomer(id);
  }

  function start() {
    if (run?.day === "finished") setPreviousRun(run);
    nextFocus.current = "phase";
    setLastReply("");
    setSelected(undefined);
    setRun(newEsquinaRun());
  }

  function act(action: EsquinaAction) {
    if (!run) return;
    const next = applyEsquinaAction(run, action);
    if (next === run) return;

    nextFocus.current = action.type === "reply" ? action.customer : "phase";
    if (action.type === "reply") {
      setSelected(action.customer);
      setLastReply(ESQUINA_CUSTOMERS[action.customer].reply);
    }
    if (action.type === "publish-hours") {
      setSelected("sofia");
      setLastReply("Sofía recibe el horario correcto. Maps e Instagram ya muestran el mismo horario.");
    }
    if (action.type === "publish-fair-notice") {
      setLastReply("El aviso ya se ve en los dos canales. Quienes todavía tenían dudas sobre la hora de cierre pueden consultarlo sin escribirte.");
    }
    if (action.type === "close-day") {
      setSelected(undefined);
      setLastReply("");
    }
    setRun(next);
  }

  return (
    <section id="tres-dias-en-esquina-viva" className="calle-turno esquina-simulacion" tabIndex={-1} aria-labelledby="esquina-simulacion-title">
      <span id="dos-dias-en-esquina-viva" aria-hidden="true" />
      <header className="calle-turno-header esquina-header">
        <div>
          <h3 id="esquina-simulacion-title">Tres días en Esquina Viva</h3>
          <p>Cada día tienes dos fichas de tiempo. Lo que cambies hoy puede ahorrarte trabajo mañana.</p>
        </div>
        <img src="/aprende/ruta-presencia-barrio-sm.webp" alt="" width="112" height="80" loading="lazy" />
      </header>

      {!run ? (
        <div className="calle-turno-content">
          <p>Maps e Instagram muestran horarios distintos. Atiende a los clientes o invierte el primer día en dejar el horario claro para todos.</p>
          <div className="calle-turno-actions">
            <button className="taller-btn taller-btn--primary" type="button" onClick={start}>Empezar los tres días</button>
          </div>
        </div>
      ) : run.day === "finished" ? (
        <div className="calle-turno-content">
          <h4 tabIndex={-1} ref={phaseHeading}>Balance de los tres días</h4>
          <p>{run.hoursPublished ? "Actualizar el horario ocupó las dos fichas del primer día. Al día siguiente, dos personas resolvieron su duda por su cuenta." : "Responder por mensaje resuelve la duda de quien escribe. Si los horarios siguen distintos, otras personas pueden volver a preguntar."}</p>
          <p><strong>En la feria:</strong> {run.outcomes.diego ? "La Raíz recibió la confirmación a tiempo y sirvió agua de fruta en su puesto." : "La Raíz no recibió confirmación a tiempo y tuvo que abrir el puesto sin agua de fruta."}</p>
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
            <h4 tabIndex={-1} ref={phaseHeading}>Día {run.day} de {ESQUINA_DAYS.length}</h4>
            <p className="calle-turno-mode" aria-live="polite">{remaining} de {DAY_BUDGET} fichas</p>
          </div>
          <dl className="esquina-hours" aria-label="Horarios publicados en la simulación">
            <div><dt>Maps</dt><dd>09:00–{run.fairNoticePublished ? "17:00" : run.hoursPublished ? "19:00" : "18:00"}</dd></div>
            <div><dt>Instagram</dt><dd>09:00–{run.fairNoticePublished ? "17:00" : "19:00"}</dd></div>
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
          {run.day === 3 && (
            <>
              <p className="calle-turno-clue">Hoy hay feria. La calle principal está bloqueada y la tienda cerrará a las 17:00. Actualizar un horario que ya coincide en ambos canales te cuesta una ficha menos.</p>
              <button
                className="calle-turno-option esquina-improvement"
                type="button"
                disabled={!canPublishFairNotice(run)}
                onClick={() => act({ type: "publish-fair-notice" })}
              >
                <span>{run.fairNoticePublished ? "Aviso de feria publicado" : "Publicar que hoy cerramos a las 17:00"}</span>
                <small>{fairNoticeCost(run)} {fairNoticeCost(run) === 1 ? "ficha" : "fichas"}</small>
              </button>
            </>
          )}
          <div className="esquina-visitor-map">
            <img src="/aprende/calle-viva-mapa-sm.webp" alt="" width="600" height="400" />
            <div className="esquina-visitor-pins" role="group" aria-label="Clientes en el mapa">
              {customers.map((id) => {
                const customer = ESQUINA_CUSTOMERS[id];
                const outcome = run.outcomes[id];
                const status = outcome === "self-service" ? "encontró respuesta" : outcome === "direct" ? "atendido" : "en espera";
                return (
                  <button
                    className={`esquina-visitor-pin${outcome ? " is-served" : ""}`}
                    key={id}
                    type="button"
                    aria-pressed={selected === id}
                    aria-controls={`esquina-cliente-${id}`}
                    onClick={() => selectCustomer(id)}
                  >
                    <span className="esquina-visitor-token" aria-hidden="true">{outcome ? "✓" : customer.name[0]}</span>
                    <span className="esquina-visitor-name">{customer.name}</span>
                    <span className="calle-map-status">{status}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="esquina-map-hint">{selected ? `En el mapa: ${ESQUINA_CUSTOMERS[selected].name}.` : "Toca a un cliente en el mapa para leer su consulta."}</p>
          <ul className="esquina-customers" aria-label="Clientes de hoy">
            {customers.map((id) => {
              const customer = ESQUINA_CUSTOMERS[id];
              const outcome = run.outcomes[id];
              return (
                <li
                  key={id}
                  id={`esquina-cliente-${id}`}
                  tabIndex={-1}
                  className={`${outcome ? "esquina-answered" : ""}${selected === id ? " esquina-selected" : ""}`}
                >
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
            <button className="taller-btn taller-btn--primary" type="button" onClick={() => act({ type: "close-day" })}>
              {run.day === 3 ? "Cerrar día 3 y ver el balance" : `Cerrar día ${run.day} y pasar al día ${run.day + 1}`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
