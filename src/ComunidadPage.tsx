import { useEffect, useState } from "react";
import { COMMUNITY_PAGE, COMMUNITY_ROUTES, guidesForRoute, type CommunityRouteId } from "./comunidad.ts";
import { COMMUNITY_MISSIONS } from "./comunidad-misiones.ts";
import {
  COMMUNITY_INSTITUTIONS,
  COMMUNITY_RESOURCES,
  LANGUAGE_LABELS,
  LEVEL_LABELS,
  formatCheckedOn,
  publicPendingResources,
  type VerifiedCommunityResource,
} from "./comunidad-recursos.ts";
import { HeroEditorialIllustration, RouteIllustration } from "./ComunidadIllustrations.tsx";
import {
  ComunidadMission,
  loadAprendeProgress,
  type AprendeProgressMap,
} from "./ComunidadMission.tsx";
import {
  AcademyAISpace,
  ExploreSpace,
  FounderAndBrandingLabs,
  MySpace,
  loadMySpace,
  saveMySpace,
  type MySpaceState,
} from "./LabSpaces.tsx";
import { SiteFooter } from "./KnowledgePage.tsx";
import { content as siteContent } from "./content.ts";

function AprendeHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        Ir al contenido
      </a>
      <header className="aprende-header">
        <div className="container aprende-header-inner">
          <a
            className="aprende-brand"
            href="/#inicio"
            aria-label="Cídiks · Reily Castro · Inicio"
          >
            <img src={siteContent.brand.symbol} width="36" height="36" alt="" />
            <span className="aprende-brand-text">
              <img
                className="cidiks-wordmark"
                src={siteContent.brand.wordmark}
                width="84"
                height="32"
                alt="Cídiks"
              />
              <small>Aprende</small>
            </span>
          </a>

          <button
            type="button"
            className="aprende-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="aprende-nav"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="aprende-menu-icon" aria-hidden="true">
              {menuOpen ? "✕" : "☰"}
            </span>
          </button>

          <nav
            id="aprende-nav"
            aria-label="Principal"
            className={`aprende-nav ${menuOpen ? "is-open" : ""}`}
          >
            <a href="/comunidad/" aria-current="page" onClick={() => setMenuOpen(false)}>
              Comunidad
            </a>
            <a href="/conocimiento/" onClick={() => setMenuOpen(false)}>
              Conocimiento
            </a>
            <a href="/asesor-ia/" onClick={() => setMenuOpen(false)}>
              Diagnóstico
            </a>
            <a href="/#casos" onClick={() => setMenuOpen(false)}>
              Proyectos
            </a>
            <a href="/#contacto" className="aprende-nav-cta" onClick={() => setMenuOpen(false)}>
              Quiero un diagnóstico <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

const ROUTE_BENEFITS: Record<CommunityRouteId, { headline: string; benefit: string }> = {
  "empezar-a-vender": {
    headline: "Consigue tus primeros clientes",
    benefit: "Convierte los «me gusta» y mensajes sueltos en pedidos claros con precio, entrega y seguimiento.",
  },
  "organizar-mi-negocio": {
    headline: "Organiza tu negocio",
    benefit: "Mide cuánto tiempo te quitan las tareas repetitivas antes de gastar en software o automatizaciones.",
  },
  "mejorar-mi-presencia-digital": {
    headline: "Haz visible tu marca",
    benefit: "Asegura que quien te busque en Google o redes encuentre tu horario, ubicación y contacto al instante.",
  },
};

function getCertificateBadge(resource: VerifiedCommunityResource): {
  label: string;
  tone: "free-cert" | "paid-cert";
} {
  const paid = (resource.free.paidExtras || "").toLowerCase();
  const cond = resource.free.conditions.toLowerCase();
  if (paid.includes("certificado") || paid.includes("examen") || paid.includes("cuesta")) {
    return { label: "Curso gratis · Certificado de pago", tone: "paid-cert" };
  }
  if (cond.includes("certificado")) {
    return { label: "Gratis con certificado", tone: "free-cert" };
  }
  return { label: "Acceso gratuito verificado", tone: "free-cert" };
}

function EditorialCourseCard({ resource }: { resource: VerifiedCommunityResource }) {
  const institution = COMMUNITY_INSTITUTIONS[resource.institutionId].name;
  const certBadge = getCertificateBadge(resource);

  return (
    <article
      className="aprende-course-card"
      id={`curso-${resource.id}`}
      data-community-resource={resource.id}
    >
      <div className="aprende-course-top">
        <span className="aprende-course-inst">{institution}</span>
        <span className={`aprende-cert-badge aprende-cert-badge--${certBadge.tone}`}>
          {certBadge.label}
        </span>
      </div>

      <h3 className="aprende-course-title">{resource.title}</h3>
      <p className="aprende-course-skill">{resource.learn}</p>

      <dl className="aprende-course-meta">
        <div>
          <dt>Duración</dt>
          <dd>{resource.duration || "A tu ritmo"}</dd>
        </div>
        <div>
          <dt>Idioma</dt>
          <dd>{resource.languages.map((l) => LANGUAGE_LABELS[l]).join(", ")}</dd>
        </div>
        <div>
          <dt>Nivel</dt>
          <dd>{LEVEL_LABELS[resource.level]}</dd>
        </div>
        <div>
          <dt>Costo</dt>
          <dd>{resource.free.conditions}</dd>
        </div>
      </dl>

      {resource.free.paidExtras && (
        <p className="aprende-course-cert-note">
          <strong>Certificado:</strong> {resource.free.paidExtras}
        </p>
      )}

      <div className="aprende-course-actions">
        <a
          className="aprende-btn-primary"
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ir al sitio oficial <span aria-hidden="true">↗</span>
        </a>
      </div>

      <details className="aprende-course-details">
        <summary>Ver actividad práctica y verificación</summary>
        <div className="aprende-course-details-body">
          <p>
            <strong>Actividad después del curso:</strong> {resource.activity}
          </p>
          <p>
            <strong>Verificación:</strong> Revisado el{" "}
            <time dateTime={resource.verification.checkedOn}>
              {formatCheckedOn(resource.verification.checkedOn)}
            </time>
            . {resource.verification.method}
          </p>
        </div>
      </details>
    </article>
  );
}

export function ComunidadPage() {
  const [activeSpace, setActiveSpace] = useState<"explorar" | "laboratorios" | "academia" | "mi-espacio">("laboratorios");
  const [activeMissionId, setActiveMissionId] = useState(COMMUNITY_MISSIONS[0].id);
  const [expandedRouteId, setExpandedRouteId] = useState<CommunityRouteId | null>(null);
  const [progressMap, setProgressMap] = useState<AprendeProgressMap>({});
  const [mySpace, setMySpace] = useState<MySpaceState>({
    savedCardIds: [],
    notes: "",
    completedLabs: [],
  });

  useEffect(() => {
    setProgressMap(loadAprendeProgress());
    setMySpace(loadMySpace());
  }, []);

  const toggleSaveCard = (cardId: string) => {
    setMySpace((prev) => {
      const exists = prev.savedCardIds.includes(cardId);
      const next: MySpaceState = {
        ...prev,
        savedCardIds: exists
          ? prev.savedCardIds.filter((id) => id !== cardId)
          : [...prev.savedCardIds, cardId],
      };
      saveMySpace(next);
      return next;
    });
  };

  const updateNotes = (notes: string) => {
    setMySpace((prev) => {
      const next = { ...prev, notes };
      saveMySpace(next);
      return next;
    });
  };

  const completeLab = (labId: string) => {
    setMySpace((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      const next = { ...prev, completedLabs: [...prev.completedLabs, labId] };
      saveMySpace(next);
      return next;
    });
  };

  const activeMission =
    COMMUNITY_MISSIONS.find((m) => m.id === activeMissionId) || COMMUNITY_MISSIONS[0];

  const resumeEntry = Object.entries(progressMap).find(
    ([, p]) => p && !p.completed && p.step >= 1,
  );
  const resumeMission = resumeEntry
    ? COMMUNITY_MISSIONS.find((m) => m.id === resumeEntry[0])
    : undefined;

  const pendingResources = publicPendingResources();

  return (
    <>
      <AprendeHeader />
      <main id="main" className="aprende-main">
        {/* HERO EDITORIAL (solo en portada inicial; compacto en otros espacios) */}
        {activeSpace === "laboratorios" ? (
          <section className="aprende-hero" aria-labelledby="aprende-hero-title">
            <div className="container aprende-hero-grid">
              <div className="aprende-hero-copy">
                <div className="aprende-trust-row">
                  <span className="aprende-pill aprende-pill--success">Contenido CÍDIKS 100% gratuito</span>
                  <span className="aprende-pill aprende-pill--neutral">Sin registro obligatorio</span>
                </div>
                <h1 id="aprende-hero-title">Tu próxima gran idea empieza aquí.</h1>
                <p className="aprende-hero-deck">
                  Desarrolla habilidades reales para emprender, transformar tu negocio y construir tu futuro profesional.
                </p>
                <div className="aprende-hero-ctas">
                  <a href="#lab-empezar-cero" className="aprende-btn-primary aprende-btn-lg">
                    Jugar: Empezar desde cero
                  </a>
                  <a href="#cursos-certificaciones" className="aprende-btn-secondary aprende-btn-lg">
                    Explorar cursos gratuitos
                  </a>
                </div>
              </div>
              <div className="aprende-hero-art">
                <HeroEditorialIllustration />
              </div>
            </div>
          </section>
        ) : (
          <section className="container aprende-compact-welcome" aria-label="Bienvenida">
            <p className="aprende-compact-title">
              <strong>CÍDIKS Aprende</strong> · Espacio abierto de aprendizaje, identidad e IA
            </p>
          </section>
        )}

        {/* CONTINUIDAD DEL APRENDIZAJE */}
        {resumeMission && resumeEntry && (
          <section className="container aprende-resume-wrap" aria-label="Continuar aprendizaje">
            <div className="aprende-resume-banner">
              <div>
                <span className="aprende-mono-label">Continúa donde lo dejaste</span>
                <strong>{resumeMission.title}</strong>
                <span> · Paso {resumeEntry[1].step} de 5</span>
              </div>
              <a
                href="#mision-activa"
                className="aprende-btn-primary"
                onClick={() => {
                  setActiveSpace("laboratorios");
                  setActiveMissionId(resumeMission.id);
                }}
              >
                Retomar misión
              </a>
            </div>
          </section>
        )}

        {/* NAVEGACIÓN POR 4 ESPACIOS */}
        <nav className="container lab-space-nav" aria-label="Espacios de CÍDIKS Aprende">
          {(
            [
              { id: "explorar", label: "Explorar" },
              { id: "laboratorios", label: "Laboratorios" },
              { id: "academia", label: "Academia" },
              { id: "mi-espacio", label: `Mi espacio (${mySpace.savedCardIds.length})` },
            ] as const
          ).map((sp) => (
            <button
              key={sp.id}
              type="button"
              className={`lab-space-btn ${activeSpace === sp.id ? "is-active" : ""}`}
              aria-current={activeSpace === sp.id ? "page" : undefined}
              onClick={() => setActiveSpace(sp.id)}
            >
              {sp.label}
            </button>
          ))}
        </nav>

        {activeSpace === "explorar" && (
          <ExploreSpace mySpace={mySpace} onToggleSave={toggleSaveCard} />
        )}

        {activeSpace === "mi-espacio" && (
          <MySpace
            mySpace={mySpace}
            onUpdateNotes={updateNotes}
            onToggleSave={toggleSaveCard}
            onImportState={(imported) => {
              setMySpace(imported);
              saveMySpace(imported);
            }}
          />
        )}

        {activeSpace === "academia" && <AcademyAISpace />}

        {activeSpace === "laboratorios" && (
          <section className="container aprende-section" aria-label="Laboratorios de crecimiento y branding">
            <FounderAndBrandingLabs mySpace={mySpace} onCompleteLab={completeLab} />
          </section>
        )}

        {/* MISIÓN DESTACADA E INTERACTIVA (5 MOMENTOS) */}
        <section id="mision-activa" className="container aprende-section" aria-labelledby="misiones-heading">
          <div className="aprende-section-head">
            <p className="eyebrow">Aprender haciendo</p>
            <h2 id="misiones-heading">Misiones prácticas de negocio</h2>
            <p className="aprende-section-sub">
              Observa una situación real, toma una decisión, compara consecuencias y aplica lo aprendido a tu proyecto.
            </p>
          </div>

          <div className="aprende-mission-tabs" role="tablist" aria-label="Elegir misión">
            {COMMUNITY_MISSIONS.map((m) => {
              const isSelected = m.id === activeMission.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`aprende-tab-btn ${isSelected ? "is-active" : ""}`}
                  onClick={() => setActiveMissionId(m.id)}
                >
                  {m.title}
                </button>
              );
            })}
          </div>

          <ComunidadMission
            mission={activeMission}
            onProgressChange={(map) => setProgressMap({ ...map })}
          />
        </section>

        {/* RUTAS POR OBJETIVOS */}
        <section id="rutas-aprendizaje" className="container aprende-section" aria-labelledby="rutas-heading">
          <div className="aprende-section-head">
            <p className="eyebrow">Rutas por objetivo</p>
            <h2 id="rutas-heading">Elige qué quieres lograr hoy</h2>
            <p className="aprende-section-sub">
              Cada ruta reúne guías breves, una actividad práctica y un criterio claro para comprobar tu avance.
            </p>
          </div>

          <div className="aprende-routes-grid">
            {COMMUNITY_ROUTES.map((route) => {
              const info = ROUTE_BENEFITS[route.id];
              const isExpanded = expandedRouteId === route.id;

              return (
                <article
                  key={route.id}
                  id={route.id}
                  className={`aprende-route-card aprende-route-card--${route.id} ${
                    isExpanded ? "is-selected" : ""
                  }`}
                >
                  <div className="aprende-route-top">
                    <RouteIllustration routeId={route.id} />
                    <div>
                      <span className="aprende-mono-label">{route.title}</span>
                      <h3>{info.headline}</h3>
                    </div>
                  </div>
                  <p className="aprende-route-benefit">{info.benefit}</p>

                  <div className="aprende-route-actions">
                    <button
                      type="button"
                      className="aprende-btn-secondary"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedRouteId(isExpanded ? null : route.id)}
                    >
                      {isExpanded ? "Ocultar temario" : "Ver habilidades y guías"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {expandedRouteId && (() => {
            const route = COMMUNITY_ROUTES.find((r) => r.id === expandedRouteId);
            if (!route) return null;
            const guides = guidesForRoute(route);
            return (
              <div className="aprende-route-panel" role="region" aria-label={`Temario de ${route.title}`}>
                <div className="aprende-route-panel-head">
                  <div>
                    <span className="aprende-mono-label">{route.title}</span>
                    <h3>Qué lograrás en esta ruta</h3>
                  </div>
                  <button
                    type="button"
                    className="aprende-btn-secondary"
                    onClick={() => setExpandedRouteId(null)}
                  >
                    Cerrar
                  </button>
                </div>
                <p className="aprende-route-goal">{route.learningGoal}</p>
                <p className="aprende-mono-label">Guías recomendadas ({guides.length})</p>
                <ul className="aprende-guide-list">
                  {guides.map((g) => (
                    <li key={g.slug}>
                      <a href={`/conocimiento/${g.slug}/`}>
                        <strong>{g.title}</strong>
                        <span>{g.readTime}</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="aprende-route-activity">
                  <strong>Actividad práctica: {route.activity.title}</strong> ({route.activity.duration})
                  <p>{route.learningCriterion}</p>
                </div>
              </div>
            );
          })()}
        </section>

        {/* CURSOS GRATUITOS Y CERTIFICACIONES */}
        <section
          id="cursos-certificaciones"
          className="container aprende-section"
          aria-labelledby="cursos-heading"
        >
          <div className="aprende-section-head">
            <p className="eyebrow">Oportunidades verificadas</p>
            <h2 id="cursos-heading">Cursos gratuitos y certificaciones</h2>
            <p className="aprende-section-sub">
              Recursos externos verificados por CÍDIKS. Distinguimos claramente entre acceso gratuito y costo de certificado.
            </p>
          </div>

          <div className="aprende-courses-grid">
            {COMMUNITY_RESOURCES.filter(
              (r): r is VerifiedCommunityResource => r.status === "verified",
            ).map((resource) => (
              <EditorialCourseCard key={resource.id} resource={resource} />
            ))}
          </div>

          {pendingResources.length > 0 && (
            <details className="aprende-pending-box">
              <summary>
                Recursos en revisión editorial ({pendingResources.length} pendientes de verificación)
              </summary>
              <ul className="aprende-pending-list">
                {pendingResources.map((item) => (
                  <li key={item.id}>
                    <strong>{COMMUNITY_INSTITUTIONS[item.institutionId].name}</strong> · {item.topic}{" "}
                    <span className="aprende-pill aprende-pill--lavender">Pendiente de verificación</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
