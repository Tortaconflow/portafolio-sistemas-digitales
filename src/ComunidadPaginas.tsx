// Páginas individuales de CÍDIKS Comunidad: ruta, misión y catálogo de cursos.
// HTML estático completo y legible sin JavaScript; comunidad-app.ts lo convierte en experiencia paso a paso.
import { EDUCATION_ARTICLES } from "./education.ts";
import { COMMUNITY_ROUTES, type CommunityRoute } from "./comunidad.ts";
import {
  CERTIFICATE_LABELS,
  type CertificateStatus,
  COMMUNITY_INSTITUTIONS,
  formatCheckedOn,
  publicPendingResources,
  verifiedResources,
  verifiedResourcesForRoute,
} from "./comunidad-recursos.ts";
import {
  CATALOG_PATH,
  type CommunityMission,
  missionNumber,
  missionPath,
  missionsForRoute,
  orderedMissions,
  routePath,
} from "./comunidad-misiones.ts";
import {
  AprendeNav,
  Breadcrumb,
  Cover,
  CourseCard,
  FOTO_CREDIT,
  ScopeNote,
  Section,
  routeMinutes,
} from "./comunidad-ui.tsx";
import { SiteFooter, SiteHeader } from "./KnowledgePage.tsx";

const HOME_CRUMB = { href: "/comunidad/", label: "Aprende" };

export function RoutePage({ route }: { route: CommunityRoute }) {
  const index = COMMUNITY_ROUTES.indexOf(route);
  const missions = missionsForRoute(route.id);
  const courses = verifiedResourcesForRoute(route.id);
  const others = COMMUNITY_ROUTES.filter((r) => r.id !== route.id);
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende" data-ap-page="ruta" data-ap-route={route.id}>
        <AprendeNav current="rutas" />
        <div className="ap-wrap">
          <Breadcrumb items={[HOME_CRUMB, { label: route.title }]} />
        </div>
        <header className="ap-route-hero">
          <figure className="ap-route-figure">
            <Cover cover={route.cover} eager sizes="(min-width: 900px) 45vw, 100vw" className="ap-route-cover" />
            <figcaption>{FOTO_CREDIT}</figcaption>
          </figure>
          <div className="ap-route-copy">
            <p className="ap-eyebrow">
              Ruta {index + 1} de {COMMUNITY_ROUTES.length} · Nivel inicial
            </p>
            <h1>{route.intent}</h1>
            <p className="ap-lede">{route.benefit}</p>
            <ul className="ap-chips" aria-label="Qué incluye">
              <li className="ap-chip">{missions.length} misiones</li>
              <li className="ap-chip">{routeMinutes(route)} min en total</li>
              <li className="ap-chip">1 reto práctico</li>
              {courses.length > 0 && (
                <li className="ap-chip">
                  {courses.length} {courses.length === 1 ? "curso gratuito" : "cursos gratuitos"}
                </li>
              )}
            </ul>
            <div className="ap-meter ap-meter--large" data-ap-route-meter={route.id} hidden>
              <span className="ap-meter-bar"><span /></span>
              <span className="ap-meter-text" />
            </div>
            <p>
              <a className="ap-button" href={missionPath(missions[0])} data-ap-route-cta={route.id}>
                <span data-ap-route-cta-label>Empezar con la misión {missionNumber(missions[0])}</span>{" "}
                <span aria-hidden="true">→</span>
              </a>
            </p>
          </div>
        </header>

        <div className="ap-wrap">
          <Section id="misiones" eyebrow="Paso a paso" title="Misiones">
            <ol className="ap-missions">
              {missions.map((mission) => {
                const guide = EDUCATION_ARTICLES.find((a) => a.slug === mission.guideSlug)!;
                return (
                  <li key={mission.id}>
                    <a className="ap-mission-card" href={missionPath(mission)} data-ap-mission-link={mission.id}>
                      <span className="ap-mission-number" aria-hidden="true">
                        {missionNumber(mission)}
                      </span>
                      <span className="ap-mission-body">
                        <span className="ap-mission-title">
                          <span className="ap-visually-hidden">Misión {missionNumber(mission)}: </span>
                          {mission.title}
                        </span>
                        <span className="ap-mission-hook">{mission.hook}</span>
                        <span className="ap-mission-meta">
                          {mission.minutes} min · Basada en la guía «{guide.title}»
                        </span>
                      </span>
                      <span className="ap-mission-state" data-ap-mission-state={mission.id} />
                    </a>
                  </li>
                );
              })}
            </ol>
          </Section>

          <Section
            id="reto"
            eyebrow="Reto práctico"
            title={route.activity.title}
            intro={<p>Cuando termines las misiones, aplica todo junto en tu negocio. Tiempo estimado: {route.activity.duration}.</p>}
            className="ap-challenge"
          >
            <details className="ap-details">
              <summary>Ver los {route.activity.steps.length} pasos del reto</summary>
              <ol>
                {route.activity.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p>
                <strong>Lo que conservas:</strong> {route.activity.evidence}
              </p>
            </details>
            <div className="ap-criterion">
              <h3>Sabrás que lo lograste cuando…</h3>
              <p>{route.learningCriterion}</p>
            </div>
          </Section>

          {courses.length > 0 && (
            <Section
              id="cursos-ruta"
              eyebrow="Para profundizar"
              title="Cursos gratuitos de esta ruta"
              intro={<p>Los imparte y certifica cada institución; CÍDIKS solo facilita el acceso.</p>}
            >
              <ul className="ap-course-grid">
                {courses.map((resource) => (
                  <li key={resource.id}>
                    <CourseCard resource={resource} compact />
                  </li>
                ))}
              </ul>
              <p>
                <a className="ap-link" href={CATALOG_PATH}>
                  Ver todos los cursos y sus condiciones
                </a>
              </p>
            </Section>
          )}

          <details className="ap-details ap-audience">
            <summary>¿Para quién es esta ruta?</summary>
            <p>{route.audience}</p>
            <p>
              <strong>Qué podrás hacer al terminar:</strong> {route.learningGoal}
            </p>
            <p className="ap-muted">Nivel inicial: clasificación editorial de CÍDIKS.</p>
          </details>

          <nav className="ap-section ap-other-routes" aria-label="Otras rutas">
            <h2>Otras metas</h2>
            <ul>
              {others.map((other) => (
                <li key={other.id}>
                  <a className="ap-link" href={routePath(other.id)}>
                    {other.intent}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ScopeNote />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function qualityLabel(quality: CommunityMission["decision"]["options"][number]["quality"]): string {
  return quality === "mejor" ? "La mejor opción" : quality === "parcial" ? "Ayuda, pero no basta" : "Con riesgo";
}

export function MissionPage({ mission }: { mission: CommunityMission }) {
  const route = COMMUNITY_ROUTES.find((r) => r.id === mission.routeId)!;
  const guide = EDUCATION_ARTICLES.find((a) => a.slug === mission.guideSlug)!;
  const all = orderedMissions();
  const next = all[all.indexOf(mission) + 1];
  const courses = verifiedResourcesForRoute(route.id);
  const number = missionNumber(mission);
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende" data-ap-page="mision">
        <AprendeNav current="rutas" />
        <div className="ap-wrap ap-mission-wrap">
          <Breadcrumb items={[HOME_CRUMB, { href: routePath(route.id), label: route.title }, { label: `Misión ${number}` }]} />
          <article
            className="ap-mission"
            data-ap-mission={mission.id}
            data-ap-route={route.id}
            data-ap-title={`Misión ${number}: ${mission.title}`}
            data-ap-skill={mission.skill}
            data-ap-question={mission.decision.question}
            aria-labelledby="ap-mission-titulo"
          >
            <header className="ap-mission-header">
              <p className="ap-eyebrow">
                Misión {number} · {route.title} · {mission.minutes} min
              </p>
              <h1 id="ap-mission-titulo">{mission.title}</h1>
              <div className="ap-mission-progress" data-ap-steps-progress hidden>
                <span className="ap-meter-bar"><span /></span>
                <span className="ap-meter-text" aria-live="polite" />
              </div>
            </header>

            <section className="ap-step ap-step--hook" data-ap-step="1" aria-labelledby="paso-pregunta">
              <h2 id="paso-pregunta" className="ap-step-label">
                <span aria-hidden="true">1 · </span>La pregunta
              </h2>
              <p className="ap-hook">{mission.hook}</p>
              <p className="ap-muted">Piénsalo unos segundos antes de seguir. No hay respuestas tontas.</p>
            </section>

            <section className="ap-step" data-ap-step="2" aria-labelledby="paso-idea">
              <h2 id="paso-idea" className="ap-step-label">
                <span aria-hidden="true">2 · </span>La idea
              </h2>
              <p className="ap-idea">{mission.idea}</p>
              <figure className="ap-example">
                <figcaption>{mission.example.label}</figcaption>
                <blockquote>
                  <p>{mission.example.text}</p>
                </blockquote>
              </figure>
            </section>

            <section className="ap-step ap-step--decide" id="decide" data-ap-step="3" aria-labelledby="paso-decision">
              <h2 id="paso-decision" className="ap-step-label">
                <span aria-hidden="true">3 · </span>Tu decisión
              </h2>
              <p className="ap-scenario">{mission.decision.scenario}</p>
              <p className="ap-question" id="ap-question">
                {mission.decision.question}
              </p>
              <ol className="ap-options" data-ap-options aria-labelledby="ap-question">
                {mission.decision.options.map((option, optionIndex) => (
                  <li key={option.text} className="ap-option" data-ap-option={optionIndex} data-quality={option.quality}>
                    <details>
                      <summary>{option.text}</summary>
                      <div className="ap-feedback">
                        <p className="ap-feedback-label">{qualityLabel(option.quality)}</p>
                        <p>{option.feedback}</p>
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
              <div className="ap-feedback-live" data-ap-feedback aria-live="polite" />
            </section>

            <section className="ap-step" data-ap-step="4" aria-labelledby="paso-aplica">
              <h2 id="paso-aplica" className="ap-step-label">
                <span aria-hidden="true">4 · </span>Llévalo a tu negocio
              </h2>
              <p className="ap-apply">{mission.apply.prompt}</p>
              <div className="ap-note-field" data-ap-note hidden>
                <label htmlFor="ap-note-input">Tu nota (opcional, se guarda solo en este dispositivo)</label>
                <textarea id="ap-note-input" rows={4} placeholder={mission.apply.placeholder} maxLength={1200} />
                <p className="ap-muted" data-ap-note-status aria-live="polite" />
              </div>
            </section>

            <section className="ap-step" data-ap-step="5" aria-labelledby="paso-profundiza">
              <h2 id="paso-profundiza" className="ap-step-label">
                <span aria-hidden="true">5 · </span>Profundiza cuando quieras
              </h2>
              <p className="ap-skill">
                Practicaste: <strong>{mission.skill}</strong>
              </p>
              <ul className="ap-deepen">
                <li>
                  <a href={`/conocimiento/${guide.slug}/`}>
                    <span className="ap-deepen-kind">Guía completa · {guide.readTime}</span>
                    <span className="ap-deepen-title">{guide.title}</span>
                  </a>
                </li>
                <li>
                  <a href={`${routePath(route.id)}#reto`}>
                    <span className="ap-deepen-kind">Reto práctico · {route.activity.duration}</span>
                    <span className="ap-deepen-title">{route.activity.title}</span>
                  </a>
                </li>
                {courses.map((course) => (
                  <li key={course.id}>
                    <a href={`${CATALOG_PATH}#${course.id}`}>
                      <span className="ap-deepen-kind">Curso gratuito externo · {CERTIFICATE_LABELS[course.certificate.status].short}</span>
                      <span className="ap-deepen-title">{course.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="ap-finish">
                <button type="button" className="ap-button" data-ap-complete hidden>
                  Terminar misión
                </button>
                <p className="ap-status" role="status" data-ap-complete-status />
                {next ? (
                  <a className="ap-button ap-button--outline" href={missionPath(next)} data-ap-next>
                    Siguiente: misión {missionNumber(next)} <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  <a className="ap-button ap-button--outline" href="/comunidad/#mi-avance" data-ap-next>
                    Ver mi avance <span aria-hidden="true">→</span>
                  </a>
                )}
              </div>
            </section>

            <nav className="ap-stepper" data-ap-stepper hidden aria-label="Pasos de la misión">
              <button type="button" className="ap-button ap-button--quiet" data-ap-prev>
                Atrás
              </button>
              <button type="button" className="ap-button" data-ap-forward>
                Continuar
              </button>
            </nav>
          </article>
          <p className="ap-mission-back">
            <a className="ap-link" href={routePath(route.id)}>
              Volver a la ruta {route.title}
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function CatalogPage() {
  const courses = verifiedResources();
  const counts = new Map<CertificateStatus, number>();
  for (const course of courses) counts.set(course.certificate.status, (counts.get(course.certificate.status) ?? 0) + 1);
  const checked = [...new Set(courses.map((c) => c.verification.checkedOn))].sort().at(-1)!;
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende" data-ap-page="cursos">
        <AprendeNav current="cursos" />
        <div className="ap-wrap">
          <Breadcrumb items={[HOME_CRUMB, { label: "Cursos gratuitos" }]} />
          <header className="ap-page-header">
            <p className="ap-eyebrow">Catálogo</p>
            <h1>Cursos gratuitos para seguir creciendo</h1>
            <p className="ap-lede">
              Cursos de instituciones reconocidas, en español. CÍDIKS te ayuda a encontrarlos y a
              entender sus condiciones; cada institución los imparte y emite sus certificados.
            </p>
            <p className="ap-muted">
              Cada tarjeta dice si el certificado es gratuito, de pago, inexistente o está por verificar.{" "}
              <a href="#leyenda">Cómo leerlo</a>
            </p>
          </header>

          <div className="ap-filters" data-ap-filters hidden role="group" aria-label="Filtrar cursos">
            <button type="button" aria-pressed="true" data-ap-filter="todos">
              Todos
            </button>
            {COMMUNITY_ROUTES.map((route) => (
              <button type="button" aria-pressed="false" data-ap-filter={route.id} key={route.id}>
                {route.title}
              </button>
            ))}
            <button type="button" aria-pressed="false" data-ap-filter="guardados">
              Guardados
            </button>
          </div>
          <p className="ap-status" role="status" data-ap-filter-status />

          <section aria-labelledby="lista-cursos">
            <h2 id="lista-cursos" className="ap-visually-hidden">
              {courses.length} cursos
            </h2>
            <ul className="ap-course-list" data-ap-course-list>
              {courses.map((resource) => (
                <li key={resource.id} data-ap-course-item={resource.id} data-route={resource.routeId}>
                  <CourseCard resource={resource} />
                </li>
              ))}
            </ul>
          </section>
          <section className="ap-legend" aria-labelledby="leyenda">
            <h2 id="leyenda">Cómo leer el certificado</h2>
            <ul>
              {(Object.keys(CERTIFICATE_LABELS) as CertificateStatus[]).map((status) => (
                <li key={status} className={`ap-legend-item ap-cert--${status}`}>
                  <span className="ap-cert-dot" aria-hidden="true" />
                  <span>
                    <strong>{CERTIFICATE_LABELS[status].short}</strong> ({counts.get(status) ?? 0}).{" "}
                    {CERTIFICATE_LABELS[status].long}
                  </span>
                </li>
              ))}
            </ul>
            <p className="ap-muted">
              Mostramos primero los cursos con certificado realmente gratuito.
              {counts.get("certificado-gratuito")
                ? ""
                : " Hoy ninguno tiene esa condición confirmada en su página oficial: preferimos decir «por verificar» antes que prometer un certificado."}
            </p>
          </section>

          {publicPendingResources().length > 0 && (
            <section className="ap-section community-pending" aria-labelledby="recursos-pendientes">
              <h2 id="recursos-pendientes">Cursos en verificación</h2>
              <p className="ap-intro">
                Los estamos revisando. Mientras falten datos por confirmar, no los recomendamos ni los
                enlazamos.
              </p>
              <ul className="ap-guide-list">
                {publicPendingResources().map((resource) => (
                  <li key={resource.id}>
                    {COMMUNITY_INSTITUTIONS[resource.institutionId].name} · {resource.topic}. Ruta prevista:{" "}
                    {COMMUNITY_ROUTES.find((route) => route.id === resource.routeId)?.title}.
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="ap-muted ap-checked">
            Última revisión de los cursos: <time dateTime={checked}>{formatCheckedOn(checked)}</time>. Las
            condiciones pueden cambiar: confírmalas en la página oficial antes de inscribirte.
          </p>
          <ScopeNote />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
