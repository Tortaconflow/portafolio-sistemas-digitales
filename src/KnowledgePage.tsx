import { Dive } from "./Dive.tsx";
import { PortfolioBrand } from "./PortfolioBrand.tsx";
import { content as c } from "./content.ts";
import { COMMUNITY_ROUTES } from "./comunidad.ts";
import { EDUCATION_ARTICLES, type EducationArticle } from "./education.ts";
import { RaizHome } from "./RaizHome.tsx";

export function StaticHome() {
  return (
    <>
      <SiteHeader portfolio />
      <Dive home />
      <main id="main" data-portfolio="inicio">
        <RaizHome />
      </main>
      <SiteFooter />
    </>
  );
}

export function SiteHeader({ currentPath, portfolio = false }: { currentPath?: string; portfolio?: boolean } = {}) {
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
            {portfolio ? <PortfolioBrand /> : <>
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
            </>}
          </a>
          <nav aria-label="Principal">
            <a
              href="/comunidad/"
              aria-current={currentPath === "/comunidad/" ? "page" : undefined}
            >
              Comunidad
            </a>
            <a
              href="/conocimiento/"
              aria-current={currentPath === "/conocimiento/" ? "page" : undefined}
            >
              Conocimiento
            </a>
            <a
              href="/asesor-ia/"
              aria-current={currentPath === "/asesor-ia/" ? "page" : undefined}
            >
              Diagnóstico
            </a>
            <a href="/#casos">Proyectos</a>
            <a href="/#contacto" className="editorial-nav-cta">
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
      <nav className="aero-footer-journeys" aria-label="Explorar el ecosistema CÍDIKS">
        <a href="/#servicios">Soluciones digitales</a>
        <a href="/comunidad/">Aprender jugando</a>
        <a href="/conocimiento/">Guías abiertas</a>
        <a href="/asesor-ia/">Preparar un diagnóstico</a>
      </nav>
      <a href="/#inicio">Cídiks · Reily Castro</a>
      <p>Comprender la raíz. Construir con sentido. · Oaxaca, México</p>
      <a href="/#contacto">Cuéntame qué quieres resolver ↗</a>
      <a href="/origins/">CÍDIKS Origins V45</a>
      <a href="/privacidad/">Aviso de privacidad</a>
    </footer>
  );
}

function routeForSlug(slug: string) {
  return COMMUNITY_ROUTES.find((route) => route.guideSlugs.includes(slug));
}

export function KnowledgePage({ article }: { article?: EducationArticle }) {
  const categories = [...new Set(EDUCATION_ARTICLES.map((a) => a.category))];
  const parentRoute = article ? routeForSlug(article.slug) : undefined;
  const related = article
    ? [
        ...EDUCATION_ARTICLES.filter(
          (a) =>
            a.id !== article.id &&
            parentRoute?.guideSlugs.includes(a.slug),
        ),
        ...EDUCATION_ARTICLES.filter(
          (a) =>
            a.id !== article.id &&
            !parentRoute?.guideSlugs.includes(a.slug),
        ),
      ].slice(0, 3)
    : [];

  return (
    <>
      <SiteHeader currentPath={article ? undefined : "/conocimiento/"} />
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
            <header className="editorial-article-head">
              <p className="eyebrow">
                {article.category} · {article.readTime}
              </p>
              <h1>{article.title}</h1>
              <p className="editorial-deck">{article.tagline}</p>
              <div className="editorial-byline-bar">
                <p className="small muted">Por Reily Castro · CÍDIKS · Oaxaca, México</p>
                {parentRoute && (
                  <a className="editorial-route-pill" href={`/comunidad/#${parentRoute.id}`}>
                    Parte de la ruta «{parentRoute.title}» en Comunidad ↗
                  </a>
                )}
              </div>
            </header>

            <div className="editorial-body">
              <section className="editorial-card-section">
                <h2>De qué se trata</h2>
                <p>{article.concept}</p>
              </section>

              <section>
                <h2>Por qué importa</h2>
                <p>{article.whyItMatters}</p>
              </section>

              <section className="editorial-example">
                <h2>Un ejemplo para entenderlo</h2>
                <p>{article.practicalExample}</p>
              </section>

              <section className="editorial-check-panel">
                <h2>Qué puedes revisar hoy</h2>
                <ul className="checklist">
                  {article.whatToCheck.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h2>Errores que conviene evitar</h2>
                <ul>
                  {article.frequentMistakes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="editorial-tool-box">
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
                <section className="editorial-mobile-guide" aria-labelledby="mobile-guide-title">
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
                        <div key={tpl.label} className="editorial-template-card" data-copy-template="">
                          <p><strong>{tpl.label}</strong></p>
                          <pre className="editorial-copy-pre" data-copy-source="">{tpl.text}</pre>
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
                <div className="editorial-next-actions">
                  {parentRoute && (
                    <a
                      className="button button-light"
                      href={`/comunidad/#${parentRoute.id}`}
                    >
                      Practicar en la ruta «{parentRoute.title}» <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <a
                    className="button"
                    href="/#contacto"
                    data-contact-origin="education"
                  >
                    Revisar este tema con Reily <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </section>

              <section className="editorial-sources">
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
              <p className="eyebrow">CONOCIMIENTO CÍDIKS · SALA DE LECTURA ABIERTA</p>
              <h1>Aprende antes de decidir.</h1>
              <p className="editorial-deck">
                Diez lecturas breves y honestas para comprender tu presencia digital, ordenar procesos repetidos y tomar decisiones con criterio propio antes de gastar.
              </p>
              <div className="editorial-librarian-note">
                <div>
                  <strong>Mesa guiada paso a paso</strong>
                  <p>
                    Si prefieres practicar con simulaciones interactivas, actividades de una semana y tu propio cuaderno sin cuenta, entra al taller comunitario.
                  </p>
                </div>
                <a className="inline-link editorial-librarian-cta" href="/comunidad/">
                  ¿Prefieres seguir un orden? Conoce las rutas gratuitas de CÍDIKS Comunidad <span aria-hidden="true">↗</span>
                </a>
              </div>
            </header>

            <nav
              className="editorial-categories"
              aria-label="Categorías de conocimiento"
            >
              {categories.map((category) => {
                const count = EDUCATION_ARTICLES.filter((a) => a.category === category).length;
                return (
                  <a
                    key={category}
                    href={`#${category
                      .normalize("NFD")
                      .replace(/[\u0300-\u036f]/g, "")
                      .toLowerCase()}`}
                  >
                    {category} <span className="editorial-cat-count">({count})</span>
                  </a>
                );
              })}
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
                <div className="editorial-category-head">
                  <h2>{category}</h2>
                </div>
                <div className="home-guide-grid editorial-shelf-grid">
                  {EDUCATION_ARTICLES.filter(
                    (a) => a.category === category,
                  ).map((a) => {
                    const editionIndex = String(EDUCATION_ARTICLES.indexOf(a) + 1).padStart(2, "0");
                    const route = routeForSlug(a.slug);
                    return (
                      <a className="editorial-edition-card" key={a.id} href={`/conocimiento/${a.slug}/`}>
                        <span className="editorial-edition-meta mono">
                          Edición {editionIndex} · {a.readTime}
                        </span>
                        <h3>{a.title}</h3>
                        <p>{a.tagline}</p>
                        <span className="editorial-edition-foot">
                          <span className="inline-link">Leer guía ↗</span>
                          {route && (
                            <span className="editorial-edition-route">
                              Ruta: {route.title}
                            </span>
                          )}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        )}

        {article && (
          <aside className="editorial-related" aria-label="Guías relacionadas">
            <h2>Sigue explorando en la Sala de Lectura</h2>
            <div className="home-guide-grid editorial-shelf-grid">
              {related.map((a) => (
                <a className="editorial-edition-card" href={`/conocimiento/${a.slug}/`} key={a.id}>
                  <span className="eyebrow">{a.category} · {a.readTime}</span>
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
