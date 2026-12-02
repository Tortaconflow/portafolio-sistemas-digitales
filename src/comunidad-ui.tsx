// Piezas compartidas de CÍDIKS Comunidad (/comunidad/…). Se renderizan a HTML en el build;
// los atributos data-ap-* son los puntos donde comunidad-app.ts añade interacción y progreso.
import type { ReactNode } from "react";
import { content } from "./content.ts";
import { COMMUNITY_ROUTES, type CommunityCover, type CommunityRoute } from "./comunidad.ts";
import {
  ACCOUNT_LABELS,
  CERTIFICATE_LABELS,
  COMMUNITY_INSTITUTIONS,
  LANGUAGE_LABELS,
  LEVEL_LABELS,
  formatCheckedOn,
  type VerifiedCommunityResource,
} from "./comunidad-recursos.ts";
import { CATALOG_PATH, missionsForRoute, routePath } from "./comunidad-misiones.ts";

const PHOTOS = content.raiz.photos;

export function Cover({
  cover,
  decorative = false,
  eager = false,
  sizes = "(min-width: 900px) 33vw, 100vw",
  className = "ap-cover",
}: {
  cover: CommunityCover;
  decorative?: boolean;
  eager?: boolean;
  sizes?: string;
  className?: string;
}) {
  const photo = PHOTOS[cover];
  const base = `/brand/raiz/${photo.file}`;
  return (
    <img
      className={className}
      src={`${base}-480.webp`}
      srcSet={`${base}-480.webp 480w, ${base}.webp ${photo.width}w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={decorative ? "" : photo.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      data-cover={cover}
    />
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="editorial-breadcrumb ap-breadcrumb">
      {items.map((item, index) => (
        <span key={item.label} className="ap-crumb">
          {index > 0 && <span aria-hidden="true">/</span>}
          {item.href ? <a href={item.href}>{item.label}</a> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/** Navegación propia de la sección educativa: siempre a un toque. */
export function AprendeNav({ current }: { current: "inicio" | "rutas" | "cursos" | "avance" }) {
  const items = [
    { id: "inicio", href: "/comunidad/", label: "Aprende" },
    { id: "rutas", href: "/comunidad/#objetivos", label: "Rutas" },
    { id: "cursos", href: CATALOG_PATH, label: "Cursos" },
    { id: "avance", href: "/comunidad/#mi-avance", label: "Mi avance" },
  ] as const;
  return (
    <nav className="ap-subnav" aria-label="Secciones de CÍDIKS Comunidad">
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={item.href} aria-current={item.id === current ? "page" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function routeMinutes(route: CommunityRoute): number {
  return missionsForRoute(route.id).reduce((total, mission) => total + mission.minutes, 0);
}

export function CertificateBadge({ resource }: { resource: VerifiedCommunityResource }) {
  const status = resource.certificate.status;
  return (
    <p className={`ap-cert ap-cert--${status}`} data-certificate={status}>
      <span className="ap-cert-dot" aria-hidden="true" />
      {CERTIFICATE_LABELS[status].short}
    </p>
  );
}

/** Tarjeta de curso externo. compact: lo necesario para decidir; el resto, en «Más detalles». */
export function CourseCard({
  resource,
  headingLevel = 3,
  compact = false,
}: {
  resource: VerifiedCommunityResource;
  headingLevel?: 2 | 3;
  compact?: boolean;
}) {
  const institution = COMMUNITY_INSTITUTIONS[resource.institutionId].name;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const route = COMMUNITY_ROUTES.find((r) => r.id === resource.routeId)!;
  return (
    <article
      className={`ap-course${compact ? " ap-course--compact" : ""}`}
      id={compact ? undefined : resource.id}
      data-community-resource={resource.id}
      data-route={resource.routeId}
    >
      <p className="ap-course-institution">{institution}</p>
      <Heading className="ap-course-title">{resource.title}</Heading>
      <p className="ap-course-skill">
        <span className="ap-visually-hidden">Habilidad que desarrolla: </span>
        {resource.skill}
      </p>
      <ul className="ap-chips" aria-label="Datos del curso">
        <li className="ap-chip ap-chip--free">Curso gratis</li>
        {resource.duration && <li className="ap-chip">{resource.duration}</li>}
        <li className="ap-chip">Nivel {LEVEL_LABELS[resource.level].toLowerCase()}</li>
        <li className="ap-chip">{resource.languages.map((l) => LANGUAGE_LABELS[l]).join(", ")}</li>
      </ul>
      <CertificateBadge resource={resource} />
      {!compact && (
        <details className="ap-course-more">
          <summary>Más detalles</summary>
          <dl>
            <div>
              <dt>Qué aprenderás</dt>
              <dd>{resource.learn}</dd>
            </div>
            <div>
              <dt>Certificado</dt>
              <dd>{resource.certificate.detail ?? CERTIFICATE_LABELS[resource.certificate.status].long}</dd>
            </div>
            <div>
              <dt>Gratuidad</dt>
              <dd>
                {resource.free.conditions}
                {resource.free.paidExtras ? ` ${resource.free.paidExtras}` : ""}
              </dd>
            </div>
            <div>
              <dt>Cuenta</dt>
              <dd>{ACCOUNT_LABELS[resource.free.account]}</dd>
            </div>
            <div>
              <dt>Nivel</dt>
              <dd>
                {LEVEL_LABELS[resource.level]}
                {resource.levelSource === "editorial"
                  ? `. Es una clasificación editorial de CÍDIKS, no un nivel declarado por ${institution}.`
                  : "."}
              </dd>
            </div>
            <div>
              <dt>Después del curso</dt>
              <dd>{resource.activity}</dd>
            </div>
            <div>
              <dt>Ruta relacionada</dt>
              <dd>
                <a href={routePath(route.id)}>{route.title}</a>
              </dd>
            </div>
            <div>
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
        </details>
      )}
      {compact && <p className="ap-course-account">{ACCOUNT_LABELS[resource.free.account]}</p>}
      <div className="ap-course-actions">
        <a className="ap-button ap-button--quiet" href={resource.url} target="_blank" rel="noopener noreferrer">
          Abrir en {institution}
          <span className="ap-visually-hidden"> (pestaña nueva)</span> <span aria-hidden="true">↗</span>
        </a>
        <button type="button" className="ap-save" data-ap-save={resource.id} aria-pressed="false" hidden>
          <span data-ap-save-label>Guardar</span>
          <span className="ap-visually-hidden"> {resource.title}</span>
        </button>
      </div>
    </article>
  );
}

export function Section({
  id,
  title,
  eyebrow,
  intro,
  children,
  className = "",
}: {
  id: string;
  title: string;
  eyebrow?: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`ap-section ${className}`.trim()} aria-labelledby={`${id}-titulo`}>
      {eyebrow && <p className="ap-eyebrow">{eyebrow}</p>}
      <h2 id={`${id}-titulo`}>{title}</h2>
      {intro && <div className="ap-intro">{intro}</div>}
      {children}
    </section>
  );
}

export function ScopeNote() {
  return (
    <details className="ap-scope">
      <summary>Alcance y transparencia</summary>
      <p>
        Las rutas, misiones, actividades y criterios son una propuesta editorial de CÍDIKS. No son
        resultados de clientes, una certificación ni una garantía de ventas. Las decisiones de cada
        misión son escenarios de práctica. Cuando una guía se apoya en fuentes externas, las enlaza al
        final.
      </p>
      <p>
        Los cursos de otras instituciones son de terceros: CÍDIKS facilita el acceso, pero no los
        imparte ni emite sus certificados. Su contenido, disponibilidad y condiciones pueden cambiar;
        revisa la fecha de verificación y confirma las condiciones en su página oficial.
      </p>
      <p>
        Tu avance y tus notas se guardan solo en este navegador (almacenamiento local). No hay cuentas,
        no se envían a ningún servidor y puedes borrarlos cuando quieras desde «Mi avance».
      </p>
    </details>
  );
}

export const FOTO_CREDIT = PHOTOS.credit;
