import { useRef, useState } from "react";
import { track } from "./analytics";
import { buildWhatsAppUrl } from "./contact-utils";
import { content as c } from "./content";

const p = c.pricing;
const money = (value: number) => `$${value.toLocaleString("es-MX")} ${p.currency}`;
const STEPS = [
  ["Platicamos", "15 minutos para entender tu negocio. Sin costo."],
  ["Recibes una propuesta escrita", "Alcance, entregables, fechas y condiciones del pago restante."],
  ["Apartas con el 50%", "El anticipo inicia el trabajo y reserva el tiempo de desarrollo."],
  ["Revisas y recibes", "Te explico cómo usarlo. El resto se paga como quedó acordado."],
] as const;
const QUESTIONS = c.faq.items.filter(([q]) => /anticipo|dominio|tarda/i.test(q));

export function PricingSection({ hidden, planIndex, onPlan, needs, onInterest }: {
  hidden: boolean;
  planIndex: number;
  onPlan: (index: number) => void;
  /** Necesidades que la persona ya añadió a su consulta. */
  needs: string[];
  onInterest: (topic: string) => void;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [clear, setClear] = useState<boolean | null>(null);
  const [follow, setFollow] = useState<boolean | null>(null);
  const plan = p.plans[planIndex];
  const half = plan.price / 2;
  const last = p.plans.length - 1;
  const message = [
    `Hola, Reily. Quiero ${plan.price ? "una propuesta para" : "agendar"}: ${plan.name}${plan.price ? ` (desde ${money(plan.price)})` : " (gratis)"}.`,
    ...(needs.length ? ["", "Quiero resolver:", ...needs.map((need) => `• ${need}`)] : []),
    "",
    "Mi negocio es: ",
  ].join("\n");
  const choose = (id: string) => onPlan(p.plans.findIndex((item) => item.id === id));
  const suggested = clear === false || (clear && follow !== null);

  return (
    <section id="precios" className="section container pricing-section" hidden={hidden}>
      <div className="section-heading">
        <p className="eyebrow">{p.label}</p>
        <h2>{p.title}</h2>
        <p className="section-description">{p.body}</p>
      </div>

      <div className="plan-finder" role="group" aria-labelledby="plan-finder-title">
        <h3 id="plan-finder-title">¿No sabes cuál te conviene?</h3>
        <p id="plan-q1">¿Ya tienes claro qué quieres construir?</p>
        <div className="plan-answers" role="group" aria-labelledby="plan-q1">
          <button type="button" aria-pressed={clear === false} onClick={() => { setClear(false); setFollow(null); choose("diagnostico"); }}>Todavía no</button>
          <button type="button" aria-pressed={clear === true} onClick={() => setClear(true)}>Sí</button>
        </div>
        {clear && (
          <>
            <p id="plan-q2">Además de la página, ¿quieres dar seguimiento a tus consultas?</p>
            <div className="plan-answers" role="group" aria-labelledby="plan-q2">
              <button type="button" aria-pressed={follow === false} onClick={() => { setFollow(false); choose("esencial"); }}>Solo la página</button>
              <button type="button" aria-pressed={follow === true} onClick={() => { setFollow(true); choose("completo"); }}>Página y seguimiento</button>
            </div>
          </>
        )}
        <p className="plan-suggestion" role="status">
          {suggested ? <>Puedes empezar por <strong>{plan.name}</strong>. Lo confirmamos al platicar.</> : ""}
        </p>
      </div>

      <div className="pricing-tabs" id={`plan-${plan.id}`} role="tablist" aria-label={p.tabsLabel}>
        {p.plans.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={i === planIndex}
            aria-controls="price-panel"
            tabIndex={i === planIndex ? 0 : -1}
            ref={(el) => { tabs.current[i] = el; }}
            onClick={() => onPlan(i)}
            onKeyDown={(event) => {
              const next = event.key === "ArrowRight" ? (i === last ? 0 : i + 1)
                : event.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
                : event.key === "Home" ? 0
                : event.key === "End" ? last : null;
              if (next === null) return;
              event.preventDefault();
              onPlan(next);
              tabs.current[next]?.focus();
            }}
          >
            {item.name}
            <small>{item.price ? `${p.from} $${item.price.toLocaleString("es-MX")}` : "Gratis"}</small>
          </button>
        ))}
      </div>
      <div className="price-panel surface-glass surface-glass--medium" id="price-panel" role="tabpanel" aria-labelledby={`tab-${plan.id}`} tabIndex={0}>
        <div className="price-summary" key={plan.id}>
          <span className="eyebrow">{plan.name}</span>
          <div className="price">
            {plan.price > 0 && <span className="price-from">{p.from}</span>}
            <strong>${plan.price.toLocaleString("es-MX")}</strong>
            <span>{p.currency}</span>
          </div>
          <h3>{plan.subtitle}</h3>
          <p>{plan.description}</p>
          {plan.price > 0 ? (
            <dl className="pay-split">
              <div><dt>Para empezar · 50%</dt><dd>${half.toLocaleString("es-MX")}</dd></div>
              <div><dt>Resto, según lo acordado</dt><dd>${half.toLocaleString("es-MX")}</dd></div>
            </dl>
          ) : <p className="pay-free">No pagas nada ni te comprometes a contratar.</p>}
          <a
            className="button price-send"
            href={buildWhatsAppUrl(message, c.links.whatsapp)}
            target="_blank"
            rel="noopener"
            onClick={() => track("contact_click", { channel: "whatsapp", origin: "direct" })}
          >
            {plan.price ? "Pedir mi propuesta" : plan.cta} <span aria-hidden="true">↗</span>
          </a>
          <a className="price-form" href="#contacto" onClick={() => onInterest([plan.name, ...needs].join(" · "))}>Prefiero usar el formulario</a>
          <p className="price-safe">{plan.price > 0 ? "Montos calculados sobre el precio inicial. " : ""}Este sitio no cobra ni pide datos de pago.</p>
        </div>
        <div className="price-details">
          <p className="eyebrow">{p.includes}</p>
          <ul className="checklist">{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <p className="small muted">{plan.note}</p>
          {plan.price > 0 && <><p className="eyebrow">SE COTIZA APARTE</p><p className="small muted">{p.extra}</p></>}
        </div>
      </div>

      <div className="pay-path">
        <h3>Cómo se contrata y se paga</h3>
        <ol>{STEPS.map(([title, text]) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}</ol>
      </div>
      <div className="pay-questions">
        <h3>Antes de pagar</h3>
        {QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}
      </div>
      <div className="custom-project">
        <div><h3>{c.ui.custom}</h3><p>{c.ui.customBody}</p></div>
        <a href="#contacto" className="inline-link" onClick={() => onInterest("A medida")}>{c.ui.customCta}<span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
