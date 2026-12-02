import { content as c } from "./content.ts";
import { EDUCATION_ARTICLES, type EducationArticle } from "./education.ts";
import { RaizHome } from "./RaizHome.tsx";

export function StaticHome() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <RaizHome />
      </main>
      <SiteFooter />
    </>
  );
}

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main">
        Ir al contenido
      </a>
      <header className="editorial-header">
        <div className="container">
          <a
            className="brand"
            href="/#inicio"
            aria-label="Cídiks · Reily Castro · Inicio"
          >
            <img src={c.brand.symbol} width="40" height="40" alt="" />
            <span>
              <img
                className="cidiks-wordmark"
                src={c.brand.wordmark}
                width="96"
                height="40"
                alt="Cídiks"
              />
              <small>Reily Castro</small>
            </span>
          </a>
          <nav aria-label="Principal">
            <a href="/comunidad/">Comunidad</a>
            <a href="/conocimiento/">Conocimiento</a>
            <a href="/asesor-ia/">Diagnóstico</a>
            <a href="/#casos">Proyectos</a>
            <a href="/#contacto">
              Quiero un diagnóstico <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
export function SiteFooter() {
  return (
    <footer className="editorial-footer container">
      <a href="/#inicio">Cídiks · Reily Castro</a>
      <p>Comprender la raíz. Construir con sentido. · Oaxaca, México</p>
      <a href="/#contacto">Cuéntame qué quieres resolver ↗</a>
    </footer>
  );
}
/** Primera oración de un texto, para el resumen visual de la guía. */
function firstSentence(text: string): string {
  const match = text.match(/^.+?[.!?](?=\s|$)/);
  return (match ? match[0] : text).trim();
}

/** Conexión de una guía con su misión práctica (la calcula el build; no importa datos de Comunidad). */
export interface GuidePractice {
  missionHref: string;
  missionLabel: string;
  minutes: number;
  labHref?: string;
}

const GUIDE_SECTIONS = [
  ["de-que-se-trata", "De qué se trata"],
  ["por-que-importa", "Por qué importa"],
  ["ejemplo", "Un ejemplo"],
  ["que-revisar", "Qué revisar hoy"],
  ["errores", "Errores comunes"],
  ["recurso", "Un recurso"],
] as const;

export function KnowledgePage({ article, practice }: { article?: EducationArticle; practice?: GuidePractice }) {
  const categories = [...new Set(EDUCATION_ARTICLES.map((a) => a.category))];
  const related = EDUCATION_ARTICLES.filter((a) => a.id !== article?.id).slice(
    0,
    3,
  );
  return (
    <>
      <SiteHeader />
      <main id="main" className="container editorial-main">
        <nav aria-label="Ruta de navegación" className="editorial-breadcrumb">
          <a href="/">Inicio</a>
          <span aria-hidden="true">/</span>
          {article ? (
            <>
              <a href="/conocimiento/">Conocimiento</a>
              <span aria-hidden="true">/</span>
              <span>{article.category}</span>
            </>
          ) : (
            <span>Conocimiento</span>
          )}
        </nav>
        {article ? (
          <article
            data-article-id={article.slug}
            data-category={article.category}
            className="editorial-article"
          >
            <header>
              <p className="eyebrow">
                {article.category} / {article.readTime}
              </p>
              <h1>{article.title}</h1>
              <p className="editorial-deck">{article.tagline}</p>
              <p className="small muted">Por Reily Castro · CÍDIKS</p>
            </header>
            <aside className="guide-summary" aria-labelledby="guide-summary-title">
              <h2 id="guide-summary-title">En 30 segundos</h2>
              <dl>
                <div>
                  <dt>La idea</dt>
                  <dd>{firstSentence(article.concept)}</dd>
                </div>
                <div>
                  <dt>Por qué importa</dt>
                  <dd>{firstSentence(article.whyItMatters)}</dd>
                </div>
                <div>
                  <dt>Tu primer paso</dt>
                  <dd>{firstSentence(article.suggestedStep)}</dd>
                </div>
              </dl>
              {practice && (
                <p className="guide-practice">
                  <a href={practice.labHref ?? practice.missionHref} data-guide-practice>
                    Practícalo antes de leer: {practice.missionLabel} ({practice.minutes} min)
                  </a>
                </p>
              )}
            </aside>
            <nav className="guide-toc" aria-label="En esta guía">
              <p>En esta guía</p>
              <ol>
                {GUIDE_SECTIONS.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
                {article.mobileGuide && (
                  <li>
                    <a href="#mobile-guide-title">Desde tu celular</a>
                  </li>
                )}
                <li>
                  <a href="#fuentes">Fuentes</a>
                </li>
              </ol>
            </nav>
            <div className="editorial-body">
              <section id="de-que-se-trata">
                <h2>De qué se trata</h2>
                <p>{article.concept}</p>
              </section>
              <section id="por-que-importa">
                <h2>Por qué importa</h2>
                <p>{article.whyItMatters}</p>
              </section>
              <section id="ejemplo" className="editorial-example">
                <h2>Un ejemplo para entenderlo</h2>
                <p>{article.practicalExample}</p>
              </section>
              <section id="que-revisar">
                <h2>Qué puedes revisar hoy</h2>
                <ul className="checklist">
                  {article.whatToCheck.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section id="errores">
                <h2>Errores que conviene evitar</h2>
                <ul>
                  {article.frequentMistakes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section id="recurso">
                <h2>Un recurso para empezar</h2>
                <h3>{article.toolOrResource.name}</h3>
                <p>{article.toolOrResource.description}</p>
                {article.toolOrResource.officialUrl && (
                  <a
                    href={article.toolOrResource.officialUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Consultar {article.toolOrResource.name} ↗
                  </a>
                )}
              </section>
              {article.mobileGuide && (
                <section aria-labelledby="mobile-guide-title">
                  <h2 id="mobile-guide-title">Empieza hoy desde tu celular</h2>
                  {article.mobileGuide.eligibility && (
                    <>
                      <h3>Antes de empezar: ¿aplica para tu negocio?</h3>
                      <ul>
                        {article.mobileGuide.eligibility.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <ol>
                    {article.mobileGuide.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  {article.mobileGuide.note && <p>{article.mobileGuide.note}</p>}
                  {article.mobileGuide.templates && (
                    <>
                      <h3>Plantillas listas para copiar y adaptar</h3>
                      {article.mobileGuide.templates.map((tpl) => (
                        <div key={tpl.label} data-copy-template="">
                          <p><strong>{tpl.label}</strong></p>
                          <pre data-copy-source="" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{tpl.text}</pre>
                          <button
                            type="button"
                            className="button button-light"
                            data-copy-button=""
                            hidden
                            aria-label={`Copiar plantilla (${tpl.label})`}
                          >
                            Copiar
                          </button>
                          <p role="status" aria-live="polite" data-copy-status=""></p>
                        </div>
                      ))}
                    </>
                  )}
                </section>
              )}
              <section className="editorial-next">
                <h2>Tu siguiente paso</h2>
                <p>{article.suggestedStep}</p>
                <a
                  className="button"
                  href="/#contacto"
                  data-contact-origin="education"
                >
                  Revisar este tema con Reily <span aria-hidden="true">↗</span>
                </a>
              </section>
              <section id="fuentes" className="editorial-sources">
                <h2>Fuentes y alcance</h2>
                {article.sources.length ? (
                  <>
                    <ul>
                      {article.sources
                        .filter((s) => s.url)
                        .map((s) => (
                          <li key={s.url}>
                            <a href={s.url} target="_blank" rel="noreferrer">
                              {s.title}
                            </a>{" "}
                            · {s.organization}
                          </li>
                        ))}
                    </ul>
                    <p>
                      Las fuentes respaldan los conceptos señalados. Los
                      ejemplos y pasos sugeridos son criterios editoriales de
                      CÍDIKS, no resultados de clientes ni garantías de
                      rendimiento.
                    </p>
                  </>
                ) : (
                  <p>
                    Esta guía presenta criterios editoriales propios de CÍDIKS.
                    Los ejemplos se usan para explicar decisiones; no
                    constituyen resultados comerciales comprobados ni una
                    validación externa.
                  </p>
                )}
              </section>
            </div>
          </article>
        ) : (
          <>
            <header className="editorial-index-heading">
              <p className="eyebrow">CONOCIMIENTO CÍDIKS</p>
              <h1>Aprende antes de decidir.</h1>
              <p className="editorial-deck">
                Guías para comprender tu presencia digital, ordenar procesos y
                elegir el siguiente paso con criterio.
              </p>
              <p>
                <a className="inline-link" href="/comunidad/">
                  ¿Prefieres seguir un orden? Conoce las rutas gratuitas de
                  CÍDIKS Comunidad <span aria-hidden="true">↗</span>
                </a>
              </p>
            </header>
            <nav
              className="editorial-categories"
              aria-label="Categorías de conocimiento"
            >
              {categories.map((category) => (
                <a
                  key={category}
                  href={`#${category
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .toLowerCase()}`}
                >
                  {category}
                </a>
              ))}
            </nav>
            {categories.map((category) => (
              <section
                className="editorial-category"
                key={category}
                id={category
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
                  .toLowerCase()}
              >
                <h2>{category}</h2>
                <div className="home-guide-grid">
                  {EDUCATION_ARTICLES.filter(
                    (a) => a.category === category,
                  ).map((a) => (
                    <a key={a.id} href={`/conocimiento/${a.slug}/`}>
                      <span className="mono">{a.readTime}</span>
                      <h3>{a.title}</h3>
                      <p>{a.tagline}</p>
                      <span className="inline-link">Leer guía ↗</span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
        {article && (
          <aside className="editorial-related" aria-label="Guías relacionadas">
            <h2>Sigue explorando</h2>
            <div className="home-guide-grid">
              {related.map((a) => (
                <a href={`/conocimiento/${a.slug}/`} key={a.id}>
                  <span className="eyebrow">{a.category}</span>
                  <h3>{a.title}</h3>
                  <span className="inline-link">Leer guía ↗</span>
                </a>
              ))}
            </div>
          </aside>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
