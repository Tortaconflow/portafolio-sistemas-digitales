import { useEffect, useState } from "react";
import { COMMUNITY_ROUTES, guidesForRoute, type CommunityRouteId } from "./comunidad.ts";
import { ACCOUNT_LABELS, COMMUNITY_INSTITUTIONS, COMMUNITY_RESOURCES, LANGUAGE_LABELS, LEVEL_LABELS, formatCheckedOn, publicPendingResources, verifiedResourcesForRoute, type VerifiedCommunityResource } from "./comunidad-recursos.ts";
import { RouteEditorialArt } from "./ComunidadIllustrations.tsx";
import type { CuadernoState } from "./ComunidadMission.tsx";

const ROUTE_META: Record<
  CommunityRouteId,
  {
    roman: string;
    shortTag: string;
    toneClass: "grana" | "monte" | "anil";
    compassSummary: string;
  }
> = {
  "empezar-a-vender": {
    roman: "Ruta I",
    shortTag: "Ventas y claridad",
    toneClass: "grana",
    compassSummary: "Que quien te descubra entienda precio, entrega y cómo pedirte sin perderse en el chat.",
  },
  "organizar-mi-negocio": {
    roman: "Ruta II",
    shortTag: "Operación y tiempo",
    toneClass: "monte",
    compassSummary: "Mide qué tarea te quita horas cada semana, ordénala en papel y protege tus cuentas.",
  },
  "mejorar-mi-presencia-digital": {
    roman: "Ruta III",
    shortTag: "Presencia local",
    toneClass: "anil",
    compassSummary: "Haz coincidir tus datos en todos tus canales y decide con razón si hoy necesitas web.",
  },
};

function VerifiedResourceCard({ resource }: { resource: VerifiedCommunityResource }) {
  const institution = COMMUNITY_INSTITUTIONS[resource.institutionId];
  const needsLogin =
    resource.free.account !== "no" && resource.free.account !== "no-para-leer";

  return (
    <article
      className="taller-resource-card"
      id={`recurso-${resource.id}`}
      data-community-resource={resource.id}
    >
      <header className="taller-resource-head">
        <div className="taller-resource-badges">
          <span className="taller-mono-kicker">{institution.name}</span>
          <span className="taller-tag taller-tag--monte">Verificado por CÍDIKS</span>
          <span className="taller-tag taller-tag--neutral">Acceso gratuito</span>
          <span className={`taller-tag ${needsLogin ? "taller-tag--ocre" : "taller-tag--monte"}`}>
            {needsLogin ? "Pide iniciar sesión" : "Lectura sin cuenta"}
          </span>
        </div>
        <h4>{resource.title}</h4>
      </header>

      <dl className="taller-resource-dl">
        <div className="taller-resource-full">
          <dt>Qué aprenderás en este recurso</dt>
          <dd>{resource.learn}</dd>
        </div>
        <div>
          <dt>Nivel recomendado</dt>
          <dd>
            {LEVEL_LABELS[resource.level]}
            {resource.levelSource === "editorial"
              ? " · clasificación editorial de CÍDIKS (la institución no declara nivel)"
              : ""}
          </dd>
        </div>
        {resource.duration && (
          <div>
            <dt>Duración</dt>
            <dd>{resource.duration}</dd>
          </div>
        )}
        <div>
          <dt>Idioma disponible</dt>
          <dd>{resource.languages.map((lang) => LANGUAGE_LABELS[lang]).join(", ")}</dd>
        </div>
        <div>
          <dt>Gratuidad</dt>
          <dd>
            {resource.free.conditions}
            {resource.free.paidExtras ? ` ${resource.free.paidExtras}` : ""}
          </dd>
        </div>
        <div className="taller-resource-full">
          <dt>Cuenta</dt>
          <dd>{ACCOUNT_LABELS[resource.free.account]}</dd>
        </div>
        <div className="taller-resource-full">
          <dt>Actividad después del curso</dt>
          <dd>{resource.activity}</dd>
        </div>
        <div className="taller-resource-full taller-resource-audit">
          <dt>Verificación</dt>
          <dd>
            Revisado el{" "}
            <time dateTime={resource.verification.checkedOn}>
              {formatCheckedOn(resource.verification.checkedOn)}
            </time>
            . {resource.verification.method}
          </dd>
        </div>
      </dl>

      <div className="taller-resource-actions">
        <a
          className="taller-btn taller-btn--primary"
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Abrir en {institution.name} (pestaña nueva) <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export function AprendeResources({ cuaderno, updateCuaderno }: { cuaderno: CuadernoState; updateCuaderno: (updater: (prev: CuadernoState) => CuadernoState) => void }) {
  const [routeFilter, setRouteFilter] = useState<"all" | CommunityRouteId>("all");
  useEffect(() => {
    const resetFilter = () => setRouteFilter("all");
    window.addEventListener("hashchange", resetFilter);
    return () => window.removeEventListener("hashchange", resetFilter);
  }, []);
  const verifiedAll = COMMUNITY_RESOURCES.filter((r): r is VerifiedCommunityResource => r.status === "verified");
  const publicPending = publicPendingResources();
  let guideRunningNumber = 0;
  return <>
        {/* ESPACIO 02 · LAS TRES RUTAS DE OFICIO Y LAS DIEZ CARTAS DE SABER */}
        <section
          id="rutas-aprendizaje"
          className="taller-section"
          aria-labelledby="rutas-heading"
        >
          <div className="container">
            <div className="taller-section-head">
              <div>
                <p className="taller-mono-kicker">Espacio 02 · Mapa paso a paso</p>
                <h2 id="rutas-heading">Tres rutas completas para tu negocio</h2>
              </div>
              <p className="taller-section-lead">
                Cada estación reúne lecturas breves de CÍDIKS, un experimento de una semana en libreta o celular, una señal observable de aprendizaje y cursos oficiales verificados.
              </p>
            </div>

            {/* Filtro tipo galería curada */}
            <div className="taller-filter-bar" role="group" aria-label="Filtrar estaciones de aprendizaje">
              <button
                type="button"
                aria-pressed={routeFilter === "all"}
                className={`taller-filter-chip ${routeFilter === "all" ? "is-active" : ""}`}
                onClick={() => setRouteFilter("all")}
              >
                Todas las rutas (3)
              </button>
              {COMMUNITY_ROUTES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={routeFilter === r.id}
                  className={`taller-filter-chip ${routeFilter === r.id ? "is-active" : ""}`}
                  onClick={() => setRouteFilter(r.id)}
                >
                  {r.title}
                </button>
              ))}
            </div>

            <div className="taller-routes-stack">
              {COMMUNITY_ROUTES.map((route) => {
                const meta = ROUTE_META[route.id];
                const guides = guidesForRoute(route);
                const routeResources = verifiedResourcesForRoute(route.id);
                const isDimmed = routeFilter !== "all" && routeFilter !== route.id;

                return (
                  <section
                    key={route.id}
                    id={route.id}
                    data-community-route={route.id}
                    hidden={isDimmed}
                    className={`taller-route-station taller-route-station--${meta.toneClass}`}
                    aria-labelledby={`heading-${route.id}`}
                  >
                    <header className="taller-station-hero">
                      <div className="taller-station-copy">
                        <span className="taller-mono-kicker">
                          {meta.roman} · {meta.shortTag}
                        </span>
                        <h2 id={`heading-${route.id}`}>{route.title}</h2>

                        <dl className="community-facts">
                          <div>
                            <dt>Para quién es</dt>
                            <dd>{route.audience}</dd>
                          </div>
                          <div>
                            <dt>Qué aprenderás</dt>
                            <dd>{route.learningGoal}</dd>
                          </div>
                        </dl>
                      </div>

                      <RouteEditorialArt routeId={route.id} />
                    </header>

                    {/* 1. Guías propias (Cartas de Saber) */}
                    <div className="taller-step-block">
                      <div className="taller-step-title-row">
                        <h3>1. Lee estas guías</h3>
                        <span className="taller-mono-kicker">
                          {guides.length} lecturas en orden sugerido · Sin registro
                        </span>
                      </div>

                      <div className="taller-guides-grid">
                        {guides.map((article) => {
                          guideRunningNumber += 1;
                          const numLabel = String(guideRunningNumber).padStart(2, "0");
                          const isRead = cuaderno.readGuides.includes(article.slug);

                          return (
                            <article
                              key={article.slug}
                              className={`taller-saber-card ${isRead ? "is-read" : ""}`}
                            >
                              <div className="taller-saber-top">
                                <span className="taller-mono-kicker">
                                  Saber {numLabel} · {article.category} · {article.readTime}
                                </span>
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={isRead}
                                  aria-label={`Marcar como leída: ${article.title}`}
                                  className={`taller-mark-btn ${isRead ? "is-marked" : ""}`}
                                  onClick={() =>
                                    updateCuaderno((prev) => ({
                                      ...prev,
                                      readGuides: prev.readGuides.includes(article.slug)
                                        ? prev.readGuides.filter((s) => s !== article.slug)
                                        : [...prev.readGuides, article.slug],
                                    }))
                                  }
                                >
                                  {isRead ? "Leída ✓" : "Guardar lectura"}
                                </button>
                              </div>

                              <a
                                className="taller-saber-link"
                                href={`/conocimiento/${article.slug}/`}
                              >
                                <h4>{article.title}</h4>
                                <p>{article.tagline}</p>
                                <span className="taller-saber-foot">
                                  <span>Leer guía completa ↗</span>
                                  {article.mobileGuide && (
                                    <em className="taller-mobile-badge">Incluye pasos en celular</em>
                                  )}
                                </span>
                              </a>
                            </article>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Actividad de campo + 3. Criterio observable */}
                    <div className="taller-practice-split">
                      <div className="community-activity">
                        <div className="taller-activity-head">
                          <h3>2. Haz esta actividad: {route.activity.title}</h3>
                          <span className="taller-tag taller-tag--monte">
                            Tiempo estimado: {route.activity.duration}
                          </span>
                        </div>

                        <ol className="taller-activity-list">
                          {route.activity.steps.map((step, idx) => {
                            const stepKey = `${route.id}:${idx}`;
                            const done = cuaderno.completedSteps.includes(stepKey);
                            return (
                              <li key={step} className={done ? "is-done" : ""}>
                                <div className="taller-activity-row">
                                  <span>{step}</span>
                                  <button
                                    type="button"
                                    role="checkbox"
                                    aria-checked={done}
                                    aria-label={`Paso ${idx + 1} de ${route.activity.title}: ${
                                      done ? "completado" : "marcar como hecho"
                                    }`}
                                    className={`taller-step-toggle ${done ? "is-done" : ""}`}
                                    onClick={() =>
                                      updateCuaderno((prev) => ({
                                        ...prev,
                                        focusRouteId: route.id,
                                        completedSteps: prev.completedSteps.includes(stepKey)
                                          ? prev.completedSteps.filter((k) => k !== stepKey)
                                          : [...prev.completedSteps, stepKey],
                                      }))
                                    }
                                  >
                                    {done ? "Hecho ✓" : "Marcar"}
                                  </button>
                                </div>
                              </li>
                            );
                          })}
                        </ol>

                        <p className="taller-evidence-box">
                          <strong>Evidencia que conservas:</strong> {route.activity.evidence}
                        </p>
                      </div>

                      <div className="taller-criterion-card">
                        <span className="taller-mono-kicker">Validación en comunidad</span>
                        <h3>3. Comprueba que aprendiste</h3>
                        <p className="taller-criterion-text">{route.learningCriterion}</p>
                        <div className="taller-reciprocity-tip">
                          <strong>Prueba entre pares:</strong> pide a alguien vecino, familiar o de otro oficio que revise tu evidencia sin que tú le expliques antes. Si se entiende por sí sola, el criterio ya es tuyo.
                        </div>
                      </div>
                    </div>

                    {/* 4. Recursos oficiales verificados de esta ruta */}
                    {routeResources.length > 0 && (
                      <div className="taller-step-block taller-route-library">
                        <div className="taller-step-title-row">
                          <h3>
                            4. {routeResources.length === 1
                              ? "Curso externo gratuito verificado"
                              : "Cursos externos gratuitos verificados"}
                          </h3>
                          <span className="taller-mono-kicker">
                            Enlace directo sin parámetros de rastreo
                          </span>
                        </div>
                        <div className="taller-resources-grid">
                          {routeResources.map((res) => (
                            <VerifiedResourceCard key={res.id} resource={res} />
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        </section>

        {/* ESPACIO 03 · MESA DE BIBLIOTECA Y REGLAS DE VERIFICACIÓN */}
        <section
          id="cursos-verificados"
          className="taller-section taller-section--tinted"
          aria-labelledby="biblioteca-heading"
        >
          <div className="container">
            <div className="taller-library-charter">
              <div className="taller-charter-copy">
                <p className="taller-mono-kicker">Espacio 03 · Mesa de biblioteca curada</p>
                <h2 id="biblioteca-heading">Cómo verificamos los cursos externos</h2>
                <p>
                  En internet abundan listas de «cursos gratis» que esconden cobros al final o enlaces con rastreadores comerciales. En CÍDIKS revisamos la ficha pública oficial de cada institución, anotamos la fecha exacta y te advertimos antes de salir si te pedirán cuenta.
                </p>
              </div>

              <div className="taller-charter-index" role="navigation" aria-label="Índice rápido de cursos verificados">
                {verifiedAll.map((res) => {
                  const inst = COMMUNITY_INSTITUTIONS[res.institutionId].name;
                  return (
                    <a
                      key={res.id}
                      href={`#recurso-${res.id}`}
                      className="taller-index-card"
                      onClick={() => setRouteFilter("all")}
                    >
                      <span className="taller-mono-kicker">{inst}</span>
                      <strong>{res.title}</strong>
                      <small>
                        {res.duration ? `${res.duration} · ` : ""}
                        {ACCOUNT_LABELS[res.free.account]}
                      </small>
                    </a>
                  );
                })}
              </div>
            </div>

            {publicPending.length > 0 && (
              <section className="community-pending" aria-label="Recursos en verificación">
                <h3>Recursos en revisión editorial</h3>
                <p>
                  Estas instituciones siguen en revisión. Mientras no se confirme un curso vigente en español y sus condiciones exactas, no se enlazan ni recomiendan.
                </p>
                <ul>
                  {publicPending.map((item) => (
                    <li key={item.id}>
                      <strong>{COMMUNITY_INSTITUTIONS[item.institutionId].name}</strong> · {item.topic}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </section>

  </>;
}
