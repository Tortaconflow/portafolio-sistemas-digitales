import { COMMUNITY_ROUTES, guidesForRoute } from "./comunidad.ts";
import { verifiedResources, verifiedResourcesForRoute } from "./comunidad-recursos.ts";
import {
  CATALOG_PATH,
  missionNumber,
  missionPath,
  missionsForRoute,
  orderedMissions,
  routePath,
} from "./comunidad-misiones.ts";
import { AprendeNav, Cover, CourseCard, ScopeNote, Section, routeMinutes } from "./comunidad-ui.tsx";
import { SiteFooter, SiteHeader } from "./KnowledgePage.tsx";

/**
 * /comunidad/: inicio de la experiencia educativa. HTML estático generado en el build; funciona sin
 * JavaScript. comunidad-app.ts añade «Continúa donde te quedaste», el avance y los guardados.
 */
export function ComunidadPage() {
  const first = orderedMissions()[0];
  const courses = verifiedResources();
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende" data-ap-page="inicio">
        <AprendeNav current="inicio" />
        <section className="ap-hero" aria-labelledby="ap-hero-titulo">
          <div className="ap-wrap ap-hero-grid">
            <div className="ap-hero-copy">
              <p className="ap-eyebrow">CÍDIKS Comunidad · Aprende gratis</p>
              <h1 id="ap-hero-titulo">Las grandes ideas también empiezan desde cero.</h1>
              <p className="ap-lede">
                Aprende habilidades para emprender, mejorar tu negocio y construir tu futuro
                profesional, en misiones de 4&nbsp;minutos que aplicas el mismo día.
              </p>
              <div className="ap-hero-actions">
                <a className="ap-button" href={missionPath(first)} data-ap-start>
                  Empieza tu primera misión <span aria-hidden="true">→</span>
                </a>
                <a className="ap-link" href="#objetivos">
                  Elige qué quieres lograr
                </a>
              </div>
              <ul className="ap-trust" aria-label="Condiciones">
                <li>Gratis</li>
                <li>Sin registro</li>
                <li>Hecho para tu celular</li>
              </ul>
            </div>
            <div className="ap-hero-preview" aria-hidden="true">
              <span className="ap-preview-label">Misión {missionNumber(first)} · {first.minutes} min</span>
              <span className="ap-preview-hook">{first.hook}</span>
              <span className="ap-preview-options">
                {first.decision.options.map((option) => (
                  <span key={option.text}>{option.text}</span>
                ))}
              </span>
            </div>
          </div>
        </section>

        <div className="ap-wrap">
          <aside className="ap-continue" data-ap-continue hidden aria-labelledby="ap-continue-titulo">
            <p className="ap-eyebrow" id="ap-continue-titulo">Continúa donde te quedaste</p>
            <a className="ap-continue-link" href="/comunidad/" data-ap-continue-link>
              <span data-ap-continue-title />
              <span aria-hidden="true">→</span>
            </a>
          </aside>

          <Section
            id="objetivos"
            eyebrow="Rutas"
            title="¿Qué quieres lograr?"
            intro={<p>Elige una meta. Cada ruta empieza por lo que vas a conseguir y avanza en misiones cortas.</p>}
          >
            <ul className="ap-goals">
              {COMMUNITY_ROUTES.map((route) => {
                const missions = missionsForRoute(route.id);
                const courseCount = verifiedResourcesForRoute(route.id).length;
                return (
                  <li key={route.id}>
                    <a className="ap-goal" href={routePath(route.id)} data-community-route={route.id}>
                      <Cover cover={route.cover} decorative className="ap-goal-cover" />
                      <span className="ap-goal-body">
                        <span className="ap-goal-title">{route.intent}</span>
                        <span className="ap-goal-benefit">{route.benefit}</span>
                        <span className="ap-goal-meta">
                          {missions.length} misiones · {routeMinutes(route)} min · 1 reto práctico
                          {courseCount ? ` · ${courseCount} ${courseCount === 1 ? "curso" : "cursos"}` : ""}
                        </span>
                        <span className="ap-meter" data-ap-route-meter={route.id} data-ap-total={missions.length} hidden>
                          <span className="ap-meter-bar"><span /></span>
                          <span className="ap-meter-text" />
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="ap-note">
              ¿Te interesa la inteligencia artificial? Empieza por la misión{" "}
              <a href={missionPath(orderedMissions().find((m) => m.id === "automatizar-o-no")!)}>
                «¿Automatizar o usar IA? Primero, ordena»
              </a>{" "}
              y el curso gratuito de Microsoft Learn de la ruta Organizar. Abriremos más rutas cuando
              tengamos contenido verificado suficiente.
            </p>
          </Section>

          <Section id="como-funciona" eyebrow="Método" title="Así se aprende aquí">
            <ol className="ap-steps">
              <li>
                <strong>Decide.</strong> Cada misión plantea una situación real de negocio. Eliges y
                ves al momento qué pasaría.
              </li>
              <li>
                <strong>Aplica.</strong> Lo llevas a tu propio negocio con una tarea corta, sin
                instrucciones largas.
              </li>
              <li>
                <strong>Profundiza.</strong> Si quieres más, cada misión abre su guía completa, un reto
                semanal y cursos gratuitos.
              </li>
            </ol>
          </Section>

          <Section
            id="cursos"
            eyebrow="Para seguir creciendo"
            title="Cursos gratuitos de otras instituciones"
            intro={
              <p>
                CÍDIKS te ayuda a encontrarlos; los imparte y certifica cada institución. Te decimos con
                claridad qué es gratis y qué falta confirmar.
              </p>
            }
          >
            <ul className="ap-course-grid">
              {courses.slice(0, 2).map((resource) => (
                <li key={resource.id}>
                  <CourseCard resource={resource} compact />
                </li>
              ))}
            </ul>
            <p>
              <a className="ap-button ap-button--outline" href={CATALOG_PATH}>
                Ver los {courses.length} cursos y sus condiciones <span aria-hidden="true">→</span>
              </a>
            </p>
          </Section>

          <Section
            id="mi-avance"
            eyebrow="Tu progreso"
            title="Mi avance"
            intro={
              <p data-ap-progress-empty>
                Cuando termines una misión, aquí verás lo que practicaste y los cursos que guardes. Se
                guarda solo en este dispositivo: sin cuentas ni datos personales.
              </p>
            }
          >
            <div className="ap-progress" data-ap-progress data-ap-total={orderedMissions().length} hidden>
              <p className="ap-progress-count" data-ap-progress-count />
              <h3>Habilidades que practicaste</h3>
              <ul className="ap-skill-list" data-ap-skills />
              <div data-ap-review hidden className="ap-review">
                <h3>Repaso de 1 minuto</h3>
                <p data-ap-review-question />
                <a className="ap-link" href="/comunidad/" data-ap-review-link>
                  Responder de nuevo
                </a>
              </div>
              <h3>Cursos guardados</h3>
              <ul className="ap-saved-list" data-ap-saved>
                <li data-ap-saved-empty>
                  Aún no guardas cursos. Usa «Guardar» en el <a href={CATALOG_PATH}>catálogo</a>.
                </li>
              </ul>
              <button type="button" className="ap-button ap-button--quiet" data-ap-reset>
                Borrar mi avance de este dispositivo
              </button>
            </div>
            <p className="ap-status" role="status" data-ap-status />
          </Section>

          <Section id="guias" eyebrow="Biblioteca" title="Todas las guías, por ruta">
            <p className="ap-intro">
              Cada misión es la puerta de entrada a una guía completa. Si prefieres leer, empieza aquí.
            </p>
            <div className="ap-guide-columns">
              {COMMUNITY_ROUTES.map((route) => (
                <div key={route.id}>
                  <h3>{route.title}</h3>
                  <ul className="ap-guide-list">
                    {guidesForRoute(route).map((guide) => (
                      <li key={guide.slug}>
                        <a href={`/conocimiento/${guide.slug}/`}>
                          {guide.title} <span className="ap-muted">· {guide.readTime.replace(" de lectura", "")}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          <section className="ap-section ap-next" aria-labelledby="despues">
            <h2 id="despues">¿Prefieres que alguien revise tu caso contigo?</h2>
            <p>
              Es opcional y no necesitas haber terminado nada. También puedes preparar tus ideas con el
              diagnóstico guiado.
            </p>
            <p className="ap-next-actions">
              <a className="ap-button ap-button--outline" href="/#contacto">
                Cuéntame qué quieres resolver <span aria-hidden="true">↗</span>
              </a>
              <a className="ap-link" href="/asesor-ia/">
                Diagnóstico guiado
              </a>
            </p>
          </section>

          <ScopeNote />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
