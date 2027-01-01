import {memo} from "react";
import {CidiGuide} from "./CidiGuide.tsx";
import {Shoal} from "./Shoal.tsx";
import { Waterline } from "./Dive.tsx";
import { AeroLake, LakeSources } from "./AeroLake.tsx";
import { useEffect, useRef, useState } from "react";
import { readCamino, type CaminoNext } from "./aprende-camino.ts";
import { track } from "./analytics.ts";
import { content as c, isWebUrl } from "./content.ts";
import { OriginSection } from "./HomeJourney.tsx";
import { useSectionEvent } from "./section-events.ts";

const r = c.raiz;
const Arrow = () => <span aria-hidden="true">↗</span>;

function RaizHero() {
  return (
    <section id="inicio" className="raiz-wrap raiz-hero" aria-labelledby="raiz-headline">
      <div className="reily-copy">
        <p className="reily-byline">{c.owner.name} <span>{r.hero.region}</span></p>
        <h1 id="raiz-headline">{r.hero.headline}</h1>
        <p className="raiz-subtitle">{r.hero.subtitle}</p>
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
          <a className="raiz-text-link" href="#precios-inicio" onClick={() => track("hero_cta_click", { target: "servicios" })}>
            {r.actions.homePrices} <span aria-hidden="true">↓</span>
          </a>
          <a className="raiz-text-link" href="/comunidad/" onClick={() => track("hero_cta_click", { target: "comunidad" })}>
            {r.actions.learn} <Arrow />
          </a>
        </div>
        <a className="raiz-contact-prompt" href="#necesidades">{r.hero.contactPrompt} <span aria-hidden="true">↓</span></a>
      </div>

      <AeroLake alt={r.hero.imageAlt} />
      <div className="aero-light" aria-hidden="true"><i /><i /><i /></div>
    </section>
  );
}

function PricingWindow() {
  return (
    <section id="precios-inicio" className="raiz-wrap raiz-pricing" aria-labelledby="raiz-prices">
      <h2 id="raiz-prices">{r.prices.title}</h2>
      <div className="raiz-plans">
        {c.pricing.plans.map((plan) => (
          <article className="raiz-plan" key={plan.id}>
            <span className="aero-plan-icon" aria-hidden="true" />
            <h3>{plan.name}</h3>
            <p className="raiz-price">
              {plan.price === 0 ? r.prices.free : `${c.pricing.from} $${plan.price.toLocaleString("es-MX")} ${c.pricing.currency}`}
            </p>
            <a className="raiz-plan-link" href={`#plan-${plan.id}`} aria-label={`Ver plan: ${plan.name}`}>Ver plan</a>
          </article>
        ))}
      </div>
      <p className="raiz-price-note">{c.pricing.body}</p>
      <details className="raiz-plan-details">
        <summary>{r.prices.details} <span aria-hidden="true">⌄</span></summary>
        <div className="raiz-plan-catalog">
          {c.pricing.plans.map((plan) => {
            const url = new URL(c.links.whatsapp);
            url.searchParams.set("text", `${r.prices.planMessage} ${plan.name}.`);
            return (
              <article className="raiz-plan-detail" key={plan.id}>
                <h3>{plan.name}</h3>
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
      </details>
    </section>
  );
}

function FeaturedProject() {
  const project = c.projects.find(({ id, evidenceApproved }) => id === "paraiso-laguna" && evidenceApproved);
  if (!project) return null;

  const featured = r.cases.featured;
  return (
    <section className="raiz-featured" aria-labelledby="raiz-featured-title">
      <div className="raiz-wrap raiz-featured-body">
        <div>
          <p className="raiz-label">{featured.label}</p>
          <h2 id="raiz-featured-title">{project.title}</h2>
          <p>{featured.description}</p>
          <a className="raiz-text-link" href={`#${project.id}`}>{r.cases.open} <Arrow /></a>
        </div>
        <div className="raiz-featured-flow" role="group" aria-label={featured.pathLabel}>
          <strong>{featured.steps[0]}</strong>
          <span aria-hidden="true">→</span>
          <strong>{featured.steps[1]}</strong>
        </div>
      </div>
    </section>
  );
}

const previews: Record<string,string> = {
  "paraiso-laguna":"portada-direccion-de-arte", gubidxa:"gubidxa-01",
  altitud:"altitud-001-campaign-900", "jl-tours":"jl-tours-744",
};

function ProjectRoll() {
  const roll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // Keep all project text and links in the static page. Fetch covers near the gallery.
  const projects = c.projects.filter(({ evidenceApproved }) => evidenceApproved);

  const bar = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState(1);
  useEffect(() => {
    const node = roll.current;
    if (!node) return;
    const update = () => {
      const room = node.scrollWidth - node.clientWidth;
      const done = room > 0 ? Math.min(1, Math.max(0, node.scrollLeft / room)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${(1 + done * (projects.length - 1)) / projects.length})`;
      setPosition(1 + Math.round(done * (projects.length - 1)));
    };
    update();
    node.addEventListener("scroll", update, { passive: true });
    return () => node.removeEventListener("scroll", update);
  }, [projects.length]);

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
          <p className="raiz-roll-count" aria-hidden="true">{position} / {projects.length}</p>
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
                  <picture>
                  {previews[project.id] && <source type="image/avif" srcSet={`/brand/agua/${previews[project.id]}.avif`} />}
                  <img
                    src={image?.src ?? project.image}
                    alt={project.imageAlt}
                    width={image?.width}
                    height={image?.height}
                    loading="lazy"
                    decoding="async"
                  />
                  </picture>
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
      <div className="raiz-roll-progress" aria-hidden="true"><span ref={bar} /></div>
    </section>
  );
}

function RaizProcess() {
  const ref = useSectionEvent("methodology_view", { location: "home" });
  return (
    <section className="raiz-wrap raiz-section raiz-process" ref={ref} aria-labelledby="raiz-process">
      <h2 id="raiz-process">{r.process.title}</h2>
      <div>
        <ol className="raiz-steps">
          {r.process.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <a className="raiz-text-link" href="#proceso">{r.process.detail} <Arrow /></a>
      </div>
    </section>
  );
}


/** Solo aparece si en este navegador hay una práctica empezada. */
function ResumeLearning() {
  const [next, setNext] = useState<CaminoNext | null>(null);
  useEffect(() => {
    try {
      const camino = readCamino(JSON.parse(localStorage.getItem("cidiks_aprende_integrado_v1") || "null"));
      if (camino.started) setNext(camino.next);
    } catch { /* Sin acceso al guardado: la sección funciona igual. */ }
  }, []);
  return next && (
    <a className="raiz-resume" href={`/comunidad/${next.hash}`}>
      <span><small>Tu siguiente paso en Comunidad</small><strong>{next.title}</strong></span>
      <b>{next.action} <span aria-hidden="true">→</span></b>
    </a>
  );
}

function RaizHomeView({ wanted = [], onToggle }: { wanted?: string[]; onToggle?: (slug: string) => void }) {
  return (
    <div className="raiz">
      <RaizHero />
      <CidiGuide />
      <Waterline />
      <Shoal level={0} />
      <PricingWindow />
      <Shoal level={1} />
      <FeaturedProject />
      <Shoal level={2} />
      <RaizProcess />

      <Shoal level={3} />
      <section id="necesidades" className="raiz-wrap raiz-section" aria-labelledby="raiz-needs">
        <h2 id="raiz-needs">{r.needs.title}</h2>
        <p className="raiz-needs-help">Marca lo que te pasa y mándamelo en un solo mensaje, o abre cada tema para ver cómo lo resolvemos.</p>
        <ul className="raiz-needs">
          {c.services.items.map(({ title, subtitle, slug }) => (
            <li key={title} className={wanted.includes(slug) ? "is-wanted" : undefined}>
              <h3><a className="raiz-text-link" href={`#servicio-${slug}`}>{title} <Arrow /></a></h3>
              <p>{subtitle}</p>
              <button type="button" className="need-add" aria-pressed={wanted.includes(slug)} aria-label={`${wanted.includes(slug) ? "En mi consulta" : "Esto me pasa"}: ${title}`} onClick={() => onToggle?.(slug)}>
                <span aria-hidden="true">{wanted.includes(slug) ? "✓" : "+"}</span> {wanted.includes(slug) ? "En mi consulta" : "Esto me pasa"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Shoal level={4} />
      <ProjectRoll />
      <div className="raiz-wrap"><a className="raiz-text-link" href="#ingenieria">Explorar seis casos de ingeniería aplicada <Arrow /></a></div>

      <Shoal level={5} />
      <section className="raiz-origins-spotlight" aria-labelledby="raiz-origins-title">
        <div className="raiz-wrap raiz-origins-card">
          <div className="raiz-origins-copy">
            <p className="raiz-label raiz-origins-kicker">Caso de estudio · Ingeniería en la nube</p>
            <h2 id="raiz-origins-title">CÍDIKS Origins V45 PBR</h2>
            <p className="raiz-origins-desc">
              Generamos materiales PBR 4K (albedo, normal, roughness y oclusión) desde terminal con una
              <strong> Tesla T4 en Google Colab</strong> y optimizamos la experiencia web para que cargue veloz en celular.
            </p>
            <ul className="raiz-origins-stats" aria-label="Métricas reales verificadas">
              <li><strong>45.7×</strong><span>GPU vs CPU en 2K</span></li>
              <li><strong>0.32 s</strong><span>4K completo en T4</span></li>
              <li><strong>−92%</strong><span>peso de CSS inicial</span></li>
              <li><strong>297 KB</strong><span>pack WebP ligero</span></li>
            </ul>
            <div className="raiz-origins-actions">
              <a className="raiz-button raiz-origins-cta" href="/origins/">
                Explorar templo 3D <span aria-hidden="true">→</span>
              </a>
              <a className="raiz-origins-secondary" href="/origins/showcase/metrics_v45_pbr.json" target="_blank" rel="noopener noreferrer">
                Ver métricas reales <Arrow />
              </a>
            </div>
          </div>
          <div className="raiz-origins-media">
            <img
              src="/origins/showcase/cidiks_v45_pbr_ocaso_v2.jpg"
              alt="Textura procedural de piedra caliza y musgo V45 PBR iluminada con luz de ocaso rasante"
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
            />
            <span className="raiz-origins-badge">Seed 45 · ACES Filmic</span>
          </div>
        </div>
      </section>

      <section id="aprende" className="raiz-community" aria-labelledby="raiz-learn">
        <div className="raiz-wrap raiz-community-layout">
          <div className="raiz-community-lead">
            <ResumeLearning />
            <p className="raiz-label">CÍDIKS · Aprender también es construir</p>
            <h2 id="raiz-learn">Las grandes ideas empiezan jugando.</h2>
            <p>{r.learn.text} En la comunidad puedes practicar decisiones, explorar IA con criterio y guardar tu propio trabajo. No necesitas tener un negocio para empezar.</p>
            <div className="raiz-community-actions">
              <a className="raiz-button" href="/comunidad/">{r.learn.action} <Arrow /></a>
              <a className="raiz-text-link" href="/comunidad/#lab-empezar-cero">Probar un reto sin costo <Arrow /></a>
            </div>
            <p className="raiz-community-footnote">La educación abierta es parte de CÍDIKS. Las soluciones para negocios se consultan por separado.</p>
          </div>
          <div className="raiz-community-world">
            <picture><LakeSources /><img src="/aprende/cidi-aero-hero-v2.webp" alt="Cidi en el mundo azul de CÍDIKS Aprende, con cielo, agua y vegetación." width="1672" height="941" loading="lazy" decoding="async" /></picture>
            <div className="raiz-community-paths" aria-label="Tres maneras de comenzar">
              <a href="/comunidad/#explorar"><strong>01 · Explorar</strong><span>Encuentra una idea y llévala a una práctica.</span></a>
              <a href="/comunidad/#laboratorios"><strong>02 · Laboratorios</strong><span>Decide, observa consecuencias y vuelve a intentar.</span></a>
              <a href="/comunidad/#academia"><strong>03 · Academia IA</strong><span>Verifica información y crea una ficha propia.</span></a>
            </div>
          </div>
        </div>
      </section>

      <Shoal level={6} />
      <OriginSection />

      <Shoal level={7} />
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
      <Shoal level={8} />
    </div>
  );
}

export const RaizHome = memo(RaizHomeView);
