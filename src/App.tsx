import { flushSync } from "react-dom";
import { ServiceTray } from "./ServiceTray";
import { buildWhatsAppUrl } from "./contact-utils";
import { transition } from "./transitions";
import { Dive } from "./Dive.tsx";
import { PortfolioBrand } from "./PortfolioBrand.tsx";
import { initAdaptiveQuality } from "./quality.ts";
import { track } from "./analytics";
import { OriginSection } from "./HomeJourney";
import { RaizHome } from "./RaizHome";
import { FloatingAssistant } from "./components/FloatingAssistant";
import { useSectionEvent } from "./section-events";
import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

// Lazy load below-the-fold and secondary view modules to minimize initial hero bundle
const PricingSection = lazy(() =>
  import("./PricingSection").then((m) => ({ default: m.PricingSection })),
);
const CaseEvidence = lazy(() =>
  import("./CaseEvidence").then((m) => ({ default: m.CaseEvidence })),
);
const Contact = lazy(() =>
  import("./Contact").then((m) => ({ default: m.Contact })),
);
const EngineeringLab = lazy(() => import("./EngineeringLab"));
const ParaisoCaseStudy = lazy(() =>
  import("./ParaisoCaseStudy").then((m) => ({ default: m.ParaisoCaseStudy })),
);
const AltitudCaseStudy = lazy(() =>
  import("./AltitudCaseStudy").then((m) => ({ default: m.AltitudCaseStudy })),
);
const DiagnosticTool = lazy(() =>
  import("./DiagnosticTool").then((m) => ({ default: m.DiagnosticTool })),
);

const OpportunitySection = lazy(() =>
  import("./OpportunitySection").then((m) => ({
    default: m.OpportunitySection,
  })),
);
const AstraAgent = lazy(() =>
  import("./AstraAgent").then((m) => ({ default: m.AstraAgent })),
);
const EngineeringPhilosophy = lazy(() =>
  import("./EngineeringPhilosophy").then((m) => ({
    default: m.EngineeringPhilosophy,
  })),
);
import {
  content as c,
  isEmail,
  isWebUrl,
  releaseIssues,
  type Project,
} from "./content";

const Arrow = () => <span aria-hidden="true">↗</span>;
type View = "ingenieria" | "inicio" | "proyectos" | "servicios" | "perfil" | "diagnostico";
function viewForHash(hash: string): View {
  if (hash === "#ingenieria") return "ingenieria";
  if (["#casos", "#paraiso-laguna", "#altitud"].includes(hash))
    return "proyectos";
  if (["#servicios", "#proceso", "#precios"].includes(hash) || /^#(servicio|plan)-/.test(hash)) return "servicios";
  if (["#sobre-mi", "#contacto"].includes(hash)) return "perfil";
  if (["#diagnostico", "#oportunidad", "#agente-astra"].includes(hash))
    return "diagnostico";
  return "inicio";
}
const planFor = (hash: string) => c.pricing.plans.findIndex((plan) => hash === `#plan-${plan.id}`);
function ButtonLink({
  children,
  href = "#contacto",
  secondary = false,
  onClick,
}: {
  children: ReactNode;
  href?: string;
  secondary?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      className={`button ${secondary ? "button-light" : ""}`}
      href={href}
      onClick={onClick}
      target={isWebUrl(href) ? "_blank" : undefined}
      rel={isWebUrl(href) ? "noreferrer" : undefined}
    >
      {children}
      <Arrow />
    </a>
  );
}
function Heading({
  label,
  title,
  body,
  level = 2,
}: {
  label: string;
  title: string;
  body?: string;
  level?: 1 | 2;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      {level === 1 ? <h1>{title}</h1> : <h2>{title}</h2>}
      {body && <p className="section-description">{body}</p>}
    </div>
  );
}
function ProjectImage({
  project,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  return project.image ? (
    <div
      className={`project-image ${project.id === "altitud" ? "project-image--portrait" : ""}`}
    >
      {project.id === "altitud" ? (
        <picture>
          <source
            type="image/webp"
            srcSet="/projects/altitud/altitud-001-campaign-480.webp 480w, /projects/altitud/altitud-001-campaign-900.webp 900w, /projects/altitud/altitud-001-campaign-1122.webp 1122w"
            sizes="(max-width: 520px) 100vw, (max-width: 768px) 50vw, 33vw"
          />
          <img
            src={project.image}
            alt={project.imageAlt}
            width={1122}
            height={1402}
            loading="lazy"
            decoding="async"
          />
        </picture>
      ) : project.id === "gubidxa" ? (
        <picture>
          <source
            type="image/webp"
            srcSet="/projects/gubidxa-480.webp 480w, /projects/gubidxa-900.webp 900w"
            sizes="(max-width: 520px) 100vw, (max-width: 768px) 50vw, 33vw"
          />
          <img
            src={project.image}
            alt={project.imageAlt}
            width={960}
            height={1280}
            loading="lazy"
            decoding="async"
          />
        </picture>
      ) : project.id === "jl-tours" ? (
        <picture>
          <source
            type="image/webp"
            srcSet="/projects/jl-tours-480.webp 480w, /projects/jl-tours-744.webp 744w"
            sizes="(max-width: 520px) 100vw, (max-width: 768px) 50vw, 33vw"
          />
          <img
            src={project.image}
            alt={project.imageAlt}
            width={744}
            height={845}
            loading="lazy"
            decoding="async"
          />
        </picture>
      ) : (
        <img
          src={project.image}
          alt={project.imageAlt}
          width={1200}
          height={750}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  ) : (
    <div className={`project-art ${project.tone} ${compact ? "compact" : ""}`}>
      <span className="art-index" aria-hidden="true">
        {String(c.projects.indexOf(project) + 1).padStart(2, "0")} /{" "}
        {project.sector}
      </span>
      <span className="art-title">{project.title}</span>
      <span className="art-caption">
        <span aria-hidden="true">◌</span> {c.ui.imagePending}
      </span>
    </div>
  );
}
function ProjectGallery({ items }: { items: NonNullable<Project["gallery"]> }) {
  const [category, setCategory] = useState(c.ui.all);
  const [selected, setSelected] = useState<number | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const categories = [c.ui.all, ...new Set(items.map((item) => item.category))];
  const visible = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => category === c.ui.all || item.category === category);
  const current = selected === null ? null : items[selected];
  function move(direction: number) {
    const position = visible.findIndex(({ index }) => index === selected);
    setSelected(
      visible[(position + direction + visible.length) % visible.length].index,
    );
  }
  useEffect(() => {
    if (selected !== null && !viewer.current?.open) viewer.current?.showModal();
    if (selected === null && viewer.current?.open) viewer.current.close();
  }, [selected]);
  return (
    <section className="case-gallery" aria-labelledby="case-gallery-title">
      <div className="case-gallery-heading">
        <div>
          <h3 id="case-gallery-title">{c.ui.gallery}</h3>
          <p>{c.ui.galleryNote}</p>
        </div>
        <span className="mono" role="status">
          {visible.length} / {items.length}
        </span>
      </div>
      <div
        className="gallery-filters"
        role="group"
        aria-label={c.ui.filterGallery}
      >
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="case-gallery-grid">
        {visible.map(({ item, index }) => (
          <figure key={item.src}>
            <button
              className="gallery-thumbnail"
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`${c.ui.openImage}: ${item.alt}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                width="900"
                height="1260"
                loading="lazy"
                decoding="async"
              />
              <span className="gallery-expand" aria-hidden="true">
                ↗
              </span>
            </button>
            <figcaption>
              <span className="mono">{String(index + 1).padStart(2, "0")}</span>
              {item.category}
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={viewer}
        className="art-viewer"
        aria-label={c.ui.imageViewer}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setSelected(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === e.currentTarget) setSelected(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            e.stopPropagation();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {current && (
          <>
            <div className="viewer-toolbar">
              <span className="mono" role="status">
                {visible.findIndex(({ index }) => index === selected) + 1} /{" "}
                {visible.length} · {current.category}
              </span>
              <button type="button" onClick={() => setSelected(null)} autoFocus>
                {c.ui.closeImage} <span aria-hidden="true">×</span>
              </button>
            </div>
            <img
              className="viewer-image"
              key={current.src}
              src={current.src}
              alt={current.alt}
              width="900"
              height="1260"
            />
            <p className="viewer-caption">{current.alt}</p>
            <div className="viewer-controls">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label={c.ui.previousImage}
              >
                ←
              </button>
              <a href={current.src} target="_blank" rel="noreferrer">
                {c.ui.originalImage} ↗
              </a>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label={c.ui.nextImage}
              >
                →
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
function CaseDialog({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (project) {
      ref.current?.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
        ref.current?.close();
      };
    }
  }, [project]);
  return (
    <dialog
      ref={ref}
      aria-label={project?.title}
      className="case-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {project && (
        <>
          <div className="dialog-top">
            <span className="eyebrow">{project.sector}</span>
            <button className="text-button" onClick={onClose} autoFocus>
              {c.ui.close} <span aria-hidden="true">×</span>
            </button>
          </div>
          <h2>{project.title}</h2>
          <p className="status">
            <span />
            {project.status}
          </p>
          {isWebUrl(project.url) && (
            <ButtonLink href={project.url}>{project.url.startsWith("https://github.com/") ? "Ver código y documentación" : c.ui.visit}</ButtonLink>
          )}
          <ProjectImage project={project} compact />
          {!project.image && <p className="small muted">{c.ui.imageNote}</p>}
          <h3>{c.ui.problem}</h3>
          <p>{project.problem}</p>
          <h3>{c.ui.system}</h3>
          <p>{project.solution}</p>
          <h3>{c.ui.components}</h3>
          <ul className="checklist">
            {project.components.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <Suspense
            fallback={
              <p role="status" className="small muted">
                Cargando decisiones y evidencia…
              </p>
            }
          >
            <CaseEvidence key={project.id} id={project.id} />
          </Suspense>
          {project.gallery?.length ? (
            <ProjectGallery key={project.id} items={project.gallery} />
          ) : null}
        </>
      )}
    </dialog>
  );
}
const METHOD_EVENT_PAYLOAD = { location: "method" } as const;

const QuickContactBar = memo(function QuickContactBar({ href, suppressed }: { href: string; suppressed: boolean }) {
  const [visible, setVisible] = useState(() => typeof window !== "undefined" && window.scrollY > 300);
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 300;
      setVisible((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible || suppressed || !isWebUrl(c.links.whatsapp)) return null;
  return (
    <aside className="quick-contact">
      <span className="quick-contact-note">{c.ui.quickNote}</span>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={c.ui.quickContact}
        onClick={() =>
          track("contact_click", {
            channel: "whatsapp",
            origin: "direct",
          })
        }
      >
        <span className="quick-contact-text">{c.ui.quickContact}</span>
        <span className="quick-contact-text-mobile" aria-hidden="true">
          WhatsApp
        </span>
        <Arrow />
      </a>
    </aside>
  );
});

export function App() {
  const lastTrackedRoute = useRef<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const methodRef = useSectionEvent("methodology_view", METHOD_EVENT_PAYLOAD);
  const [view, setView] = useState<View>(() =>
    viewForHash(window.location.hash),
  );
  const [caseOpen, setCaseOpen] = useState(
    () => window.location.hash === "#paraiso-laguna",
  );
  const [altitudOpen, setAltitudOpen] = useState(
    () => window.location.hash === "#altitud",
  );
  const [servicePanel, setServicePanel] = useState(() =>
    window.location.hash === "#precios" || planFor(window.location.hash) >= 0
      ? "precios"
      : window.location.hash === "#proceso"
        ? "proceso"
        : "servicios",
  );
  const [profilePanel, setProfilePanel] = useState(() =>
    window.location.hash === "#contacto" ? "contacto" : "perfil",
  );
  const [menu, setMenu] = useState(false),
    [project, setProject] = useState<Project | null>(null),
    [planIndex, setPlanIndex] = useState(() => Math.max(0, planFor(window.location.hash))),
    [interest, setInterest] = useState("");
  const [sector, setSector] = useState(c.ui.all);
  const [serviceHash, setServiceHash] = useState(() => window.location.hash);
  const [wanted, setWanted] = useState<string[]>([]);
  const toggleWanted = useCallback((slug: string) => setWanted((now) => now.includes(slug) ? now.filter((item) => item !== slug) : [...now, slug]), []);
  const [showScenarios, setShowScenarios] = useState(
    window.location.hash === "#oportunidad",
  );
  const [showContext, setShowContext] = useState(
    window.location.hash === "#agente-astra",
  );
  const secondaryProjects = c.projects.slice(1);
  const projectSectors = [
    c.ui.all,
    ...new Set(secondaryProjects.map((p) => p.sector)),
  ];
  const visibleProjects = secondaryProjects.filter(
    (p) => sector === c.ui.all || p.sector === sector,
  );
  useEffect(() => {
    function mapHashToAnalyticsView(
      hash: string,
    ):
      | "inicio"
      | "proyectos"
      | "servicios"
      | "sobre-mi"
      | "contacto"
      | "diagnostico" {
      if (hash === "#ingenieria") return "proyectos";
      if (hash === "#contacto") return "contacto";
      if (hash === "#sobre-mi") return "sobre-mi";
      if (["#casos", "#paraiso-laguna", "#altitud"].includes(hash))
        return "proyectos";
      if (viewForHash(hash) === "servicios")
        return "servicios";
      if (["#diagnostico", "#oportunidad", "#agente-astra"].includes(hash))
        return "diagnostico";
      return "inicio";
    }

    const trackPage = (hash: string) => {
      if (lastTrackedRoute.current === hash) return;
      lastTrackedRoute.current = hash;
      track("page_view", { view: mapHashToAnalyticsView(hash) });
    };
    const syncRoute = () => {
      setProject(null);
      const hash = window.location.hash;
      const nextView = viewForHash(hash);
      setView(nextView);
      setServiceHash(hash);
      setCaseOpen(hash === "#paraiso-laguna");
      setAltitudOpen(hash === "#altitud");
      setServicePanel(
        hash === "#precios" || planFor(hash) >= 0
          ? "precios"
          : hash === "#proceso"
            ? "proceso"
            : "servicios",
      );
      if (planFor(hash) >= 0) setPlanIndex(planFor(hash));
      setProfilePanel(hash === "#contacto" ? "contacto" : "perfil");
      setMenu(false);
      if (hash === "#oportunidad") setShowScenarios(true);
      if (hash === "#agente-astra") setShowContext(true);
      trackPage(hash);
      window.requestAnimationFrame(() => {
        if (hash === "#sobre-mi" || hash === "#contacto") window.scrollTo(0, 0);
        else if (hash && hash !== "#main")
          document.getElementById(hash.slice(1))?.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    };
    // Track initial page view
    trackPage(window.location.hash);
    const followInternalLink = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href") || "#inicio";
      if (hash === "#main") return;
      event.preventDefault();
      if ((hash === "#inicio" || hash === "#") && window.scrollY > window.innerHeight * 0.8) {
        document.dispatchEvent(new Event("cidiks:surface-reset"));
      }
      const before = window.location.hash;
      const changesView = viewForHash(before) !== viewForHash(hash) ||
        ["#paraiso-laguna", "#altitud", "#precios", "#proceso", "#contacto"].some((id) => id === hash || id === before);
      if (before !== hash) window.history.pushState(null, "", hash);
      if (before === hash || !changesView) return syncRoute();
      transition("cambio-vista", () => {
        flushSync(syncRoute);
        const destination = document.getElementById(hash.slice(1));
        if (/^#(servicio|plan)-/.test(hash) && destination) destination.scrollIntoView({ behavior: "instant" });
        else window.scrollTo({ top: 0, behavior: "instant" });
      });
    };
    document.addEventListener("click", followInternalLink);
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      document.removeEventListener("click", followInternalLink);
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);
  useEffect(() => {
    const updateHeaderScroll = () => {
      headerRef.current?.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    updateHeaderScroll();
    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateHeaderScroll);
  }, []);
  useEffect(() => initAdaptiveQuality(), []);
  useEffect(() => {
    const titles: Record<string, string> = {
      "#casos": "Proyectos y evidencia",
      "#ingenieria": "Ingeniería aplicada",
      "#paraiso-laguna": "Paraíso Laguna · Caso de estudio",
      "#altitud": "ALTITUD · Caso conceptual",
      "#servicios": "Soluciones digitales",
      "#proceso": "Método CÍDIKS",
      "#precios": "Alcances e inversión",
      "#sobre-mi": "Sobre CÍDIKS y Reily Castro",
      "#contacto": "Diagnóstico y contacto",
      "#diagnostico": "Orientación inicial",
    };
    const service = c.services.items.find((s) => window.location.hash === `#servicio-${s.slug}`);
    const title = service?.title ?? c.pricing.plans[planFor(window.location.hash)]?.name ?? titles[window.location.hash];
    document.title = title
      ? title + " | CÍDIKS"
      : c.seo.title;
    window.requestAnimationFrame(() => {
      const id = window.location.hash.slice(1);
      if (id === "sobre-mi" || id === "contacto") window.scrollTo(0, 0);
      else if (id && id !== "main") document.getElementById(id)?.scrollIntoView();
    });
  }, [view, caseOpen, altitudOpen, servicePanel, profilePanel, serviceHash]);
  const portfolio = view !== "proyectos" || (!caseOpen && !altitudOpen);
  const plan = c.pricing.plans[planIndex];
  const pending = releaseIssues();
  // El mensaje llega con contexto: qué sección estaba viendo la persona.
  const topic = view === "ingenieria" ? "Ingeniería aplicada"
    : altitudOpen ? "el caso ALTITUD"
    : caseOpen ? "el caso Paraíso Laguna"
    : view === "proyectos" ? "tus proyectos"
    : view === "servicios" ? (servicePanel === "precios" ? `los precios (${plan.name})` : servicePanel === "proceso" ? "tu forma de trabajo" : "tus servicios")
    : view === "diagnostico" ? "la orientación inicial" : "";
  const quickHref = topic
    ? buildWhatsAppUrl(`Hola, Reily. Estoy viendo ${topic} en tu sitio y quiero hacerte una consulta.`, c.links.whatsapp) || c.links.whatsapp
    : c.links.whatsapp;
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu(false);
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);
  return (
    <>
      <a className="skip-link" href="#main">
        {c.ui.skip}
      </a>
      <header
        ref={headerRef}
        className="site-header surface-glass surface-glass--subtle"
      >
        <div className="container nav-row">
          <a
            className="brand"
            href="#inicio"
            aria-label={`${c.brand.fullName} · ${c.brand.descriptor} · ${c.ui.backTop}`}
          >
            {portfolio ? <PortfolioBrand /> : <>
            <img
              className="cidiks-symbol"
              src={c.brand.symbol}
              width="40"
              height="40"
              alt=""
              aria-hidden="true"
            />
            <span>
              <img
                className="cidiks-wordmark"
                src={c.brand.wordmark}
                width="96"
                height="40"
                alt=""
                aria-hidden="true"
              />
              <small>{c.brand.creator}</small>
            </span>
            </>}
          </a>
          <button
            className="menu-toggle text-button"
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-controls="navigation"
          >
            {menu ? c.ui.closeMenu : c.ui.menu}
            <span aria-hidden="true">{menu ? "×" : "+"}</span>
          </button>
          <nav
            id="navigation"
            className={menu ? "open" : ""}
            aria-label="Principal"
          >
            {c.nav.map((n) => (
              <a
                key={n.id}
                href={n.href || `#${n.id}`}
                aria-current={
                  (window.location.hash || "#inicio") === `#${n.id}`
                    ? "page"
                    : undefined
                }
                onClick={() => {
                  setMenu(false);
                }}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <a
            className="nav-cta"
            href="#contacto"
            onClick={() => {
              setInterest(c.ui.diagnosis);
              setMenu(false);
            }}
          >
            {c.ui.diagnosis}
            <Arrow />
          </a>
        </div>
      </header>
      {portfolio && <Dive home={view === "inicio"} />}
      <main id="main" data-portfolio={portfolio ? view : undefined}>
        {view === "inicio" && <RaizHome wanted={wanted} onToggle={toggleWanted} />}
        {view === "ingenieria" && <div id="ingenieria">
          <Suspense fallback={
            <div
              className="container lazy-placeholder placeholder-case surface-glass surface-glass--strong"
              role="status"
            >
              <div className="lazy-placeholder-indicator" aria-hidden="true" />
              <span>Cargando laboratorio 3D de ingeniería aplicada…</span>
            </div>
          }><EngineeringLab /></Suspense>
        </div>}
        {view === "diagnostico" && (
          <>
            <section
              id="diagnostico"
              className="section container diagnostic-section"
            >
              <div className="diagnostic-intro">
                <p className="eyebrow">ORIENTACIÓN INICIAL · 3 PREGUNTAS</p>
                <h1>¿Por dónde conviene empezar?</h1>
                <p className="section-description">
                  Esta herramienta usa reglas sencillas para sugerir qué
                  revisar. No audita tu negocio ni sustituye una conversación
                  sobre su contexto.
                </p>
              </div>
              <Suspense fallback={<p role="status">Preparando orientación…</p>}>
                <DiagnosticTool
                  onSelectCta={(areaTitle) => {
                    setInterest("Orientación inicial: " + areaTitle);
                    window.location.hash = "#contacto";
                  }}
                />
              </Suspense>
            </section>
            <details
              className="container diagnosis-extra"
              open={showScenarios}
              onToggle={(event) => setShowScenarios(event.currentTarget.open)}
            >
              <summary>Explorar situaciones habituales</summary>
              {showScenarios && (
                <Suspense fallback={<p role="status">Cargando escenarios…</p>}>
                  <OpportunitySection
                    onSelectOpportunity={(scenario, solution) => {
                      setInterest(
                        scenario + " · Propuesta por revisar: " + solution,
                      );
                      window.location.hash = "#contacto";
                    }}
                    onOpenFullDiagnostic={() => {
                      window.location.hash = "#diagnostico";
                    }}
                  />
                </Suspense>
              )}
            </details>
            <details
              className="container diagnosis-extra"
              open={showContext}
              onToggle={(event) => setShowContext(event.currentTarget.open)}
            >
              <summary>Añadir contexto con preguntas guiadas</summary>
              {showContext && (
                <Suspense fallback={<p role="status">Preparando preguntas…</p>}>
                  <AstraAgent
                    onSelectCta={(summary) => {
                      setInterest(summary);
                      window.location.hash = "#contacto";
                    }}
                  />
                </Suspense>
              )}
            </details>
          </>
        )}
        {view === "servicios" && (
          <div className="container view-title">
            <p className="eyebrow">SERVICIOS Y FORMA DE TRABAJO</p>
            <h1>
              {servicePanel === "proceso"
                ? "Un proceso claro."
                : servicePanel === "precios"
                  ? "Opciones de inversión."
                  : "Soluciones según tu necesidad."}
            </h1>
            <nav
              id="servicios"
              className="view-switcher"
              aria-label="Explorar servicios"
            >
              <a
                href="#servicios"
                aria-current={servicePanel === "servicios" ? "page" : undefined}
              >
                Servicios
              </a>
              <a
                href="#proceso"
                aria-current={servicePanel === "proceso" ? "page" : undefined}
              >
                Proceso
              </a>
              <a
                href="#precios"
                aria-current={servicePanel === "precios" ? "page" : undefined}
              >
                Precios
              </a>
            </nav>
          </div>
        )}
        {view === "servicios" && servicePanel === "servicios" && (
          <details className="approach-details">
            <summary className="container">
              Ver el enfoque: del descubrimiento al contacto{" "}
              <span aria-hidden="true">+</span>
            </summary>
            <section
              className="section container problem-section"
              hidden={view !== "servicios" || servicePanel !== "servicios"}
            >
              <p className="eyebrow">{c.problem.label}</p>
              <div className="two-col">
                <h2>
                  {c.problem.title}
                  <span className="muted"> {c.problem.emphasis}</span>
                </h2>
                <div>
                  <p>{c.problem.body}</p>
                  <p>{c.problem.end}</p>
                  <ul className="plain-list">
                    {c.problem.pieces.map((x, i) => (
                      <li key={x}>
                        <span className="mono">0{i + 1}</span>
                        {x}
                        <Arrow />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
            <section
              className="ecosystem-section container"
              aria-labelledby="ecosystem-title"
              hidden={view !== "servicios" || servicePanel !== "servicios"}
            >
              <p className="eyebrow">{c.ecosystem.label}</p>
              <h2 id="ecosystem-title">
                Del primer encuentro a la siguiente conversación.
              </h2>
              <ol className="ecosystem-list">
                {c.ecosystem.items.map((item, index) => (
                  <li
                    className="surface-glass surface-glass--subtle"
                    key={item.title}
                  >
                    <span className="mono">0{index + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          </details>
        )}
        {view === "proyectos" && caseOpen && (
          <>
            <nav
              className="container view-return"
              aria-label="Volver al índice"
            >
              <a href="#casos">← Todos los proyectos</a>
            </nav>
            <Suspense
              fallback={
                <div
                  className="container lazy-placeholder placeholder-case surface-glass surface-glass--strong"
                  aria-hidden="true"
                >
                  <div className="lazy-placeholder-indicator" />
                  <span>Cargando caso de estudio y evidencia...</span>
                </div>
              }
            >
              <ParaisoCaseStudy
                onOpenGallery={() => setProject(c.projects[0])}
              />
            </Suspense>
          </>
        )}
        {view === "proyectos" && altitudOpen && (
          <>
            <nav
              className="container view-return"
              aria-label="Volver al índice"
            >
              <a href="#casos">← Todos los proyectos</a>
            </nav>
            <Suspense
              fallback={
                <div
                  className="container lazy-placeholder placeholder-case surface-glass surface-glass--strong"
                  aria-hidden="true"
                >
                  <div className="lazy-placeholder-indicator" />
                  <span>Cargando caso conceptual ALTITUD...</span>
                </div>
              }
            >
              <AltitudCaseStudy />
            </Suspense>
          </>
        )}
        {view === "proyectos" && !caseOpen && !altitudOpen && (
        <section
          id="casos"
          className="section cases-section"
        >
          <div className="container">
            <Heading
              label={c.cases.label}
              title={c.cases.title}
              body={c.cases.body}
              level={1}
            />
            <p><a className="raiz-text-link" href="#ingenieria">Explorar seis casos de ingeniería aplicada ↗</a></p>
            <article className="featured-project-card surface-glass surface-glass--medium">
              <div className="featured-project-visuals">
                <img
                  src="/projects/paraiso-laguna/sitio-real-desktop.webp"
                  alt="Referencia visual del sitio público de Paraíso Laguna"
                  width="1600"
                  height="1000"
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="featured-project-designs"
                  aria-label="Muestra de diseños creados para Paraíso Laguna"
                >
                  {[0, 9, 13].map((index) => {
                    const item = c.projects[0].gallery![index];
                    return (
                      <img
                        key={item.src}
                        src={item.preview || item.src}
                        alt={item.alt}
                        width="900"
                        height="1125"
                        loading="lazy"
                        decoding="async"
                      />
                    );
                  })}
                </div>
                <p className="featured-project-visual-note">
                  Diseños creados · publicación en redes no verificada
                </p>
              </div>
              <div>
                <p className="eyebrow">CASO DESTACADO · TURISMO</p>
                <h2>Paraíso Laguna</h2>
                <p className="featured-project-summary">
                  <strong>Operador ecoturístico en la Costa de Oaxaca:</strong>{" "}
                  sitio web ágil para consultar experiencias en móvil, dirección
                  de contenido visual y canal directo a WhatsApp para resolver
                  dudas y agendar.
                </p>
                <p className="small muted">
                  Trabajo construido: sitio público, dirección visual y ruta de
                  contacto.
                </p>
                <a className="button" href="#paraiso-laguna">
                  Explorar caso y evidencia <Arrow />
                </a>
              </div>
            </article>
            <div className="project-explorer">
              <div
                className="gallery-filters"
                role="group"
                aria-label={c.ui.filterProjects}
              >
                {projectSectors.map((name) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={sector === name}
                    onClick={() => transition("filtrando", () => flushSync(() => setSector(name)))}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <p role="status" className="mono">
                {visibleProjects.length} {c.ui.projectCount}
              </p>
            </div>
            <div
              className={`project-grid ${sector !== c.ui.all ? "project-grid-filtered" : ""}`}
            >
              {visibleProjects.map((p) => (
                <article
                  className="project-card surface-glass surface-glass--medium"
                  key={p.id}
                  style={{ "--vt": `proyecto-${p.id}` } as CSSProperties}
                >
                  <ProjectImage project={p} />
                  <div className="project-info">
                    <div className="project-meta">
                      <span className="eyebrow">{p.sector}</span>
                      <span className="mono">
                        {String(c.projects.indexOf(p) + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>{p.title}</h3>
                    {p.summary ? (
                      <p className="project-summary">{p.summary}</p>
                    ) : (
                      <p>{p.tagline}</p>
                    )}
                    <div className="project-bottom">
                      <span className="status">
                        <span />
                        {p.status}
                      </span>
                      <button
                        className="text-button"
                        onClick={() =>
                          p.id === "altitud"
                            ? (window.location.hash = "#altitud")
                            : setProject(p)
                        }
                        aria-label={`${c.ui.case}: ${p.title}`}
                      >
                        {c.ui.case}
                        <Arrow />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="small muted case-footnote">{c.cases.footnote}</p>
          </div>
        </section>
        )}
        {view === "servicios" && servicePanel === "servicios" && (
        <>
        <section
          className="section container method-section"
          aria-label={c.method.title}
        >
          <Heading
            label={c.method.label}
            title={c.method.title}
            body={c.method.body}
          />
          <div className="method-grid">
            {c.method.items.map((item, index) => (
              <article
                className="surface-glass surface-glass--medium"
                key={item.title}
              >
                <span className="mono">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section
          id="capacidades"
          className="section container"
        >
          <Heading label={c.services.label} title={c.services.title} />
          <div className="service-grid">
            {c.services.items.map((s, i) => (
              <article
                className={`service-card surface-glass surface-glass--medium ${serviceHash === `#servicio-${s.slug}` ? "is-destination" : ""} ${wanted.includes(s.slug) ? "is-wanted" : ""}`}
                id={`servicio-${s.slug}`}
                key={s.title}
              >
                <div className="service-top">
                  <span className="aero-service-icon" aria-hidden="true" />
                  <span className="mono">0{i + 1}</span>
                </div>
                <h3>{s.title}</h3>
                {s.subtitle && <p className="service-subtitle">{s.subtitle}</p>}
                <p>{s.text}</p>
                <span className="eyebrow">{s.tags}</span>
                <details className="service-scope" open={serviceHash === `#servicio-${s.slug}` || undefined} key={serviceHash === `#servicio-${s.slug}` ? "abierto" : "cerrado"}>
                  <summary>
                    {c.ui.serviceDetails}
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>{c.ui.serviceIncludes}</p>
                  <ul>
                    {s.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </details>
                <button
                  type="button"
                  className="service-add"
                  aria-pressed={wanted.includes(s.slug)}
                  aria-label={`${wanted.includes(s.slug) ? "En mi consulta" : "Añadir a mi consulta"}: ${s.title}`}
                  onClick={() => toggleWanted(s.slug)}
                >
                  <span aria-hidden="true">{wanted.includes(s.slug) ? "✓" : "+"}</span>
                  {wanted.includes(s.slug) ? "En mi consulta" : "Añadir a mi consulta"}
                </button>
                <a
                  className="service-cta"
                  href="#contacto"
                  onClick={() => setInterest(s.title)}
                  aria-label={`${c.ui.serviceCta}: ${s.title}`}
                >
                  {c.ui.serviceCta}
                  <Arrow />
                </a>
              </article>
            ))}
          </div>
        </section>
        </>
        )}
        {view === "servicios" && servicePanel === "proceso" && (
        <section
          ref={methodRef}
          id="proceso"
          className="section process-section"
        >
          <div className="container">
            <div className="process-header">
              <Heading label={c.process.label} title={c.process.title} />
              <p>{c.process.body}</p>
            </div>
            <div className="process-grid">
              {c.process.items.map((s, i) => (
                <article key={s.title}>
                  <div className="process-number">
                    <span className="mono">0{i + 1}</span>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        )}
        {view === "servicios" && servicePanel === "precios" && (
          <Suspense
            fallback={
              <div
                className="container lazy-placeholder placeholder-diagnostic"
                role="status"
              >
                <div className="lazy-placeholder-indicator" aria-hidden="true" />
                <span>Cargando opciones de inversión…</span>
              </div>
            }
          >
            <PricingSection
              hidden={false}
              planIndex={planIndex}
              onPlan={setPlanIndex}
              needs={c.services.items.filter((item) => wanted.includes(item.slug)).map((item) => item.title)}
              onInterest={setInterest}
            />
          </Suspense>
        )}
        {view === "servicios" && servicePanel === "proceso" && (
          <Suspense fallback={<p role="status">Cargando prácticas…</p>}>
            <EngineeringPhilosophy />
          </Suspense>
        )}
        {view === "perfil" && (
          <div className={`container view-title ${profilePanel === "perfil" ? "reily-cover" : ""}`}>
            <p className="eyebrow">PERFIL Y CONTACTO</p>
            <h1>
              {profilePanel === "contacto"
                ? "Analicemos tu negocio."
                : "Reily Castro."}
            </h1>
            <nav className="view-switcher" aria-label="Perfil y contacto">
              <a
                href="#sobre-mi"
                aria-current={profilePanel === "perfil" ? "page" : undefined}
              >
                Perfil
              </a>
              <a
                href="#contacto"
                aria-current={profilePanel === "contacto" ? "page" : undefined}
              >
                Contacto
              </a>
            </nav>
          </div>
        )}
        {view === "perfil" && profilePanel === "perfil" && (
        <section
          id="sobre-mi"
          className="section about-section"
        >
          <div className="container about-grid">
            <div className="about-art surface-glass surface-glass--medium">
              <span className="eyebrow">{c.owner.location}</span>
              <div className="editorial-symbol" aria-hidden="true">
                <img src={c.brand.signature} alt="" width="528" height="478" decoding="async" loading="lazy" />
              </div>
              <p>{c.about.stamp}</p>
              <span className="mono">{c.brand.tagline}</span>
            </div>
            <div>
              <Heading label={c.about.label} title={c.about.title} />
              <h3>{c.about.emphasis}</h3>
              <p>{c.about.body}</p>
              <ul className="plain-list">
                {c.about.principles.map((x) => (
                  <li key={x}>
                    <span aria-hidden="true">↗</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
        )}
        {view === "perfil" && profilePanel === "perfil" && (
          <OriginSection detailed />
        )}
        {view === "perfil" && profilePanel === "perfil" && (
        <section
          className="section container faq-section"
        >
          <Heading label={c.faq.label} title={c.faq.title} />
          <div>
            {c.faq.items.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        )}
        {view === "perfil" && profilePanel === "contacto" && (
          <Suspense
            fallback={
              <div
                className="container lazy-placeholder placeholder-diagnostic"
                role="status"
              >
                <div className="lazy-placeholder-indicator" aria-hidden="true" />
                <span>Cargando formulario de contacto…</span>
              </div>
            }
          >
            <Contact interest={interest} />
          </Suspense>
        )}
        {view !== "inicio" && <aside className="container aero-next-path" aria-label="Continúa tu recorrido en CÍDIKS">
          <p className="eyebrow">Un mismo ecosistema · CÍDIKS</p>
          <h2>¿Qué quieres hacer después?</h2>
          <p>Aprender por tu cuenta, explorar una solución digital o conversar sobre tu proyecto. Elige tu siguiente paso.</p>
          <div className="aero-next-links">
            <a href="/comunidad/"><strong>Aprender jugando</strong><span>Laboratorios, Academia IA y trabajos propios.</span></a>
            <a href="/conocimiento/"><strong>Consultar las guías</strong><span>Explicaciones gratuitas para tomar mejores decisiones.</span></a>
            <a href="#servicios"><strong>Explorar soluciones</strong><span>Diseño web, identidad y herramientas para negocios.</span></a>
          </div>
        </aside>}
        {view === "perfil" && pending.length > 0 && (
          <aside className="container pending-section">
            <details>
              <summary>
                {c.ui.draft}
                <span aria-hidden="true">+</span>
              </summary>
              <h2>{c.ui.pending}</h2>
              <p>{c.ui.pendingNote}</p>
              <ul>
                {pending.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="pending-markers">
                <code>{c.owner.name}</code>
                <code>{c.links.email}</code>
                <code>{c.links.messenger}</code>
                <code>{c.links.whatsapp}</code>
                <code>{c.links.domain}</code>
              </div>
            </details>
          </aside>
        )}
      </main>
      <footer className="container">
        <nav className="aero-footer-journeys" aria-label="Explorar el ecosistema CÍDIKS">
          <a href="/comunidad/">Comunidad</a>
          <a href="/conocimiento/">Conocimiento</a>
          <a href="/asesor-ia/">Asesor CÍDIKS</a>
          <a href="/origins/">CÍDIKS Origins V45</a>
        </nav>
        <div>
          <a href="#inicio" className="footer-name">
            {portfolio ? <PortfolioBrand /> : <>
              <img className="cidiks-footer-symbol" src={c.brand.symbol} width="40" height="40" alt="" />
              {c.brand.fullName}
            </>}
          </a>
          <p>
            {c.brand.descriptor} · {c.brand.tagline}
          </p>
        </div>
        <div className="footer-links">
          {(["facebook", "linkedin", "instagram", "github"] as const)
            .filter((k) => isWebUrl(c.links[k]))
            .map((k) => (
              <a key={k} href={c.links[k]} target="_blank" rel="noreferrer">
                {k === "github"
                  ? "GitHub"
                  : k === "linkedin"
                    ? "LinkedIn"
                    : k[0].toUpperCase() + k.slice(1)}
                <Arrow />
              </a>
            ))}
          <a
            href="#contacto"
            onClick={() =>
              track("contact_click", {
                channel: "formulario",
                origin: "footer",
              })
            }
          >
            Contacto
            <Arrow />
          </a>
          <a href="/privacidad/">Privacidad</a>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} · {c.footer.rights}
          </span>
          <span>{c.footer.note}</span>
          <a href="#inicio" aria-label={c.ui.backTop}>
            ↑
          </a>
        </div>
      </footer>
      {(view === "servicios" || view === "inicio") && !project && !menu && (
        <ServiceTray
          slugs={wanted}
          onClear={() => setWanted([])}
          onForm={(titles) => setInterest(titles)}
        />
      )}
      <QuickContactBar
        href={quickHref}
        suppressed={
          Boolean(project || menu) ||
          (view === "servicios" && servicePanel === "precios") ||
          ((view === "servicios" || view === "inicio") && wanted.length > 0)
        }
      />
      <CaseDialog project={project} onClose={() => setProject(null)} />
      {!project && !menu && (
        <FloatingAssistant
          whatsappUrl={isWebUrl(c.links.whatsapp) ? c.links.whatsapp : undefined}
        />
      )}
    </>
  );
}
