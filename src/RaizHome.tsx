import { useId, useRef } from "react";
import { track } from "./analytics.ts";
import { content as c, isWebUrl } from "./content.ts";
import { OriginSection } from "./HomeJourney.tsx";
import { RaizPhoto } from "./RaizPhoto.tsx";
import { useSectionEvent } from "./section-events.ts";

const r = c.raiz;
const Arrow = () => <span aria-hidden="true">↗</span>;

function RaizHero() {
  return (
    <section id="inicio" className="raiz-wrap raiz-hero" aria-labelledby="raiz-headline">
      <div>
        <p className="raiz-label">{r.hero.region}</p>
        <div className="raiz-wordmark" aria-hidden="true">{r.hero.wordmark}</div>
        <h1 id="raiz-headline">{r.hero.headline}</h1>
        <p className="raiz-subtitle">{r.hero.subtitle}</p>
        <p className="raiz-intro">{c.hero.body}</p>
        <div className="hero-actions raiz-actions">
          <a
            className="raiz-button"
            href={c.links.whatsapp}
            target="_blank"
            rel="noopener"
            onClick={() => {
              track("hero_cta_click", { target: "contacto" });
              track("contact_click", { channel: "whatsapp", origin: "hero" });
            }}
          >
            {r.actions.quote} <Arrow />
          </a>
          <a className="raiz-button raiz-button-outline" href="#precios" onClick={() => track("hero_cta_click", { target: "servicios" })}>
            {r.actions.prices}
          </a>
          <a className="raiz-text-link" href="/comunidad/" onClick={() => track("hero_cta_click", { target: "comunidad" })}>
            {r.actions.learn} <Arrow />
          </a>
        </div>
      </div>

      <figure className="raiz-frame">
        <div className="raiz-frame-image">
          <RaizPhoto name="sierra" sizes="(max-width: 379px) calc(100vw - 68px), 310px" eager />
          <svg className="raiz-cloud" viewBox="0 0 320 36" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 16C38 4 69 17 108 8s75 7 115 1 67 7 97-2v21c-34 6-60-4-96 1s-77-9-117-2S41 22 0 34Z" />
          </svg>
        </div>
        <figcaption className="raiz-label">{r.photos.credit}</figcaption>
      </figure>
    </section>
  );
}

function PricingWindow() {
  return (
    <section id="precios-inicio" className="raiz-wrap raiz-section" aria-labelledby="raiz-prices">
      <h2 id="raiz-prices">{r.prices.title}</h2>
      <p>{c.pricing.body}</p>
      <figure className="raiz-prices-photo">
        <div className="raiz-panes">
          <RaizPhoto name="montealban" sizes="(max-width: 1279px) calc(100vw - 48px), 1200px" />
        </div>
        <figcaption className="raiz-label">{r.photos.credit}</figcaption>
      </figure>

      <div className="raiz-plans">
        {c.pricing.plans.map((plan) => {
          const url = new URL(c.links.whatsapp);
          url.searchParams.set("text", `${r.prices.planMessage} ${plan.name}.`);
          const price = plan.price === 0
            ? r.prices.free
            : `${c.pricing.from} $${plan.price.toLocaleString("es-MX")} ${c.pricing.currency}`;

          return (
            <article className="raiz-plan" key={plan.id}>
              <h3>{plan.name}</h3>
              <p className="raiz-price">{price}</p>
              <ul>
                {plan.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <a
                className="raiz-button raiz-button-outline"
                href={url.href}
                target="_blank"
                rel="noopener"
                onClick={() => track("contact_click", { channel: "whatsapp", origin: "direct" })}
              >
                {plan.cta} <Arrow />
              </a>
            </article>
          );
        })}
      </div>
      <div className="raiz-price-notes">
        <div><p>{c.pricing.advance}</p><p>{c.pricing.extra}</p></div>
        <a className="raiz-text-link" href="#servicios">{r.actions.allServices} <Arrow /></a>
      </div>
    </section>
  );
}

function ProjectRoll() {
  const roll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const projects = c.projects.filter(({ evidenceApproved }) => evidenceApproved);

  function move(direction: -1 | 1) {
    const first = list.current?.firstElementChild;
    const second = first?.nextElementSibling;
    if (!first || !second) return;

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    roll.current?.scrollBy({ left: step * direction });
  }

  return (
    <section className="raiz-section raiz-projects" aria-labelledby="raiz-cases">
      <div className="raiz-wrap raiz-roll-heading">
        <h2 id="raiz-cases">{r.cases.title}</h2>
        <div className="raiz-roll-actions">
          <p className="raiz-label">{r.cases.swipe} <span aria-hidden="true">→</span></p>
          <button type="button" aria-label={r.cases.back} aria-controls="raiz-roll" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label={r.cases.next} aria-controls="raiz-roll" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div
        className="raiz-roll"
        id="raiz-roll"
        ref={roll}
        role="region"
        aria-label={r.cases.region}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <ul className="raiz-roll-list" ref={list}>
          {projects.map((project) => {
            const image = r.cases.images[project.id];
            const caseLink = project.id === "paraiso-laguna" || project.id === "altitud"
              ? `#${project.id}`
              : project.url;
            const href = caseLink || c.links.whatsapp;
            const external = isWebUrl(href);

            return (
              <li className="raiz-project" key={project.id}>
                <div className="raiz-project-image">
                  <img
                    src={image?.src ?? project.image}
                    alt={project.imageAlt}
                    width={image?.width}
                    height={image?.height}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="raiz-project-copy">
                  <p className="raiz-label">{project.sector}</p>
                  <h3>{project.title}</h3>
                  <p>{project.tagline}</p>
                  <a
                    className="raiz-text-link"
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener" : undefined}
                    aria-label={`${caseLink ? r.cases.open : r.actions.quoteFallback} · ${project.title}`}
                    onClick={caseLink ? undefined : () => track("contact_click", { channel: "whatsapp", origin: "direct" })}
                  >
                    {caseLink ? r.cases.open : r.actions.quoteFallback} <Arrow />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function RaizProcess() {
  const ref = useSectionEvent("methodology_view", { location: "home" });
  return (
    <section className="raiz-wrap raiz-section" ref={ref} aria-labelledby="raiz-process">
      <p className="raiz-label">{r.process.lead}</p>
      <h2 id="raiz-process">{c.process.title}</h2>
      <ol className="raiz-steps">
        {c.process.items.map((step, index) => (
          <li key={step.title}>
            <span className="raiz-label" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function StoneBand() {
  const id = useId();
  return (
    <svg className="raiz-stone" width="100%" height="60" aria-hidden="true">
      <defs>
        <pattern id={id} width="240" height="60" patternUnits="userSpaceOnUse">
          <g className="raiz-stone-blocks" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M2 2H52L48 24H4Z M56 2H118L114 20H52Z M122 2H170L174 26H118Z M174 2H238V22H178Z" />
            <path d="M4 28H40L44 58H2Z M48 28H96L92 58H46Z M100 24H170L166 40H98Z M98 44H160L162 58H96Z M174 30H210L206 58H168Z M214 26H238V58H210Z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function RaizHome() {
  return (
    <div className="raiz">
      <RaizHero />
      <PricingWindow />

      <section id="necesidades" className="raiz-wrap raiz-section" aria-labelledby="raiz-needs">
        <h2 id="raiz-needs">{r.needs.title}</h2>
        <ul className="raiz-needs">
          {c.services.items.map(({ title, subtitle }) => (
            <li key={title}>
              <h3><a className="raiz-text-link" href="#servicios">{title} <Arrow /></a></h3>
              <p>{subtitle}</p>
            </li>
          ))}
        </ul>
      </section>

      <ProjectRoll />
      <RaizProcess />
      <StoneBand />

      <section id="aprende" className="raiz-wrap raiz-section raiz-learn" aria-labelledby="raiz-learn">
        <div>
          <h2 id="raiz-learn">{r.learn.title}</h2>
          <p>{r.learn.text}</p>
        </div>
        <a className="raiz-button raiz-button-outline" href="/comunidad/">{r.learn.action} <Arrow /></a>
      </section>

      <OriginSection />

      <section className="final-invitation raiz-close" aria-labelledby="final-title">
        <div className="raiz-wrap raiz-section">
          <h2 id="final-title">{r.close.title}</h2>
          <div className="raiz-actions">
            <a
              className="raiz-button"
              href={c.links.whatsapp}
              target="_blank"
              rel="noopener"
              onClick={() => track("contact_click", { channel: "whatsapp", origin: "direct" })}
            >
              {r.actions.quote} <Arrow />
            </a>
            <a className="raiz-button raiz-button-outline" href="#precios">{r.actions.prices}</a>
          </div>
        </div>
      </section>
      <StoneBand />
    </div>
  );
}
