// Renderizador genérico de misiones del laboratorio. Cada tipo de bloque tiene un componente;
// una misión nueva solo necesita datos (ver mision-likes.ts). El HTML es completo sin JavaScript:
// laboratorio-app.ts convierte las pantallas en una secuencia interactiva.
import { COMMUNITY_ROUTES } from "../comunidad.ts";
import { COMMUNITY_MISSIONS, missionNumber, missionPath, routePath } from "../comunidad-misiones.ts";
import { verifiedResources } from "../comunidad-recursos.ts";
import { EDUCATION_ARTICLES } from "../education.ts";
import { AprendeNav, Breadcrumb, CourseCard } from "../comunidad-ui.tsx";
import { SiteFooter, SiteHeader } from "../KnowledgePage.tsx";
import {
  LAB_INDEX_PATH,
  MOMENTS,
  SKILL_LEVELS,
  visibleBlocks,
  type Change,
  type ChallengeBlock,
  type CompareBlock,
  type DecisionBlock,
  type FunnelBlock,
  type FunnelStageId,
  type GrowBlock,
  type LabBlock,
  type LabMission,
  type MediaBlock,
  type SceneBlock,
} from "./bloques.ts";

const STAGE_LABELS: Record<FunnelStageId, string> = {
  atencion: "Atención",
  interes: "Interés",
  confianza: "Confianza",
  informacion: "Información",
  contacto: "Contacto",
  pedido: "Pedido",
};
const CHANGE_LABELS: Record<Change, { symbol: string; text: string }> = {
  sube: { symbol: "↑", text: "probablemente mejora" },
  igual: { symbol: "=", text: "no cambia" },
  baja: { symbol: "↓", text: "probablemente empeora" },
  incierto: { symbol: "?", text: "solo se sabe midiendo" },
};

function MomentLabel({ block }: { block: LabBlock }) {
  const moment = MOMENTS.find((m) => m.id === block.moment)!;
  return <p className="lab-kicker">{moment.label}</p>;
}

function Scene({ block }: { block: SceneBlock }) {
  const { post } = block;
  const initials = post.author
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <p className="lab-lead">{block.lead}</p>
      <div className="lab-scene-grid">
        <figure className="lab-post" data-lab-post aria-label="Publicación simulada">
          <figcaption className="lab-post-head">
            <span className="lab-avatar" aria-hidden="true">
              {initials}
            </span>
            <span>
              <strong>{post.author}</strong>
              <small>
                {post.place} · {post.when}
              </small>
            </span>
          </figcaption>
          <p className="lab-post-caption">{post.caption}</p>
          <img className="lab-post-image" src={post.illustration} alt={post.illustrationAlt} width={600} height={600} />
          <p className="lab-post-metrics">
            <span>{post.reactions} me gusta</span>
            <span>{post.commentCount} comentarios</span>
          </p>
          <ul className="lab-comments" aria-label={`${post.comments.length} de ${post.commentCount} comentarios`}>
            {post.comments.map((comment) => (
              <li key={comment.author} data-question={comment.unansweredQuestion ? "true" : undefined}>
                <strong>{comment.author}</strong> {comment.text}
                {comment.unansweredQuestion && <span className="lab-tag">Pregunta sin respuesta</span>}
              </li>
            ))}
          </ul>
          <p className="lab-muted">y {post.commentCount - post.comments.length} comentarios más</p>
        </figure>
        <div className="lab-scoreboard" aria-label="Resultado de la semana (simulación)">
          <p>
            <span className="lab-score">{post.reactions}</span> me gusta
          </p>
          <p>
            <span className="lab-score">{post.commentCount}</span> comentarios
          </p>
          <p className="lab-score-zero">
            <span className="lab-score">{post.orders}</span> pedidos
          </p>
        </div>
      </div>
      <p className="lab-question">{block.question}</p>
      <details className="lab-discovery" data-lab-discovery>
        <summary>{block.discovery.action}</summary>
        <p>{block.discovery.text}</p>
      </details>
    </>
  );
}

function EffectStrip({ effects }: { effects: DecisionBlock["options"][number]["effects"] }) {
  return (
    <div className="lab-effects">
      <p className="lab-effects-title">Simulación cualitativa del efecto en cada etapa</p>
      <ol>
        {(Object.keys(STAGE_LABELS) as FunnelStageId[]).map((stage) => {
          const change = effects[stage] ?? "igual";
          return (
            <li key={stage} data-change={change}>
              <span className="lab-effect-symbol" aria-hidden="true">
                {CHANGE_LABELS[change].symbol}
              </span>
              <span className="lab-effect-stage">{STAGE_LABELS[stage]}</span>
              <span className="lab-visually-hidden">: {CHANGE_LABELS[change].text}</span>
            </li>
          );
        })}
      </ol>
      <p className="lab-muted">↑ probablemente mejora · = no cambia · ? solo se sabe midiendo</p>
    </div>
  );
}

function Decision({ block }: { block: DecisionBlock }) {
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <p className="lab-lead">{block.context}</p>
      <p className="lab-question" id={`${block.id}-pregunta`}>
        {block.question}
      </p>
      <ol className="lab-strategies" data-lab-strategies aria-labelledby={`${block.id}-pregunta`}>
        {block.options.map((option, index) => (
          <li key={option.id} data-lab-option={option.id}>
            <details>
              <summary>
                <span className="lab-strategy-letter" aria-hidden="true">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="lab-strategy-text">
                  <span className="lab-strategy-label">{option.label}</span>
                  <span className="lab-strategy-detail">{option.detail}</span>
                </span>
              </summary>
              <div className="lab-consequence" data-lab-consequence>
                <p className="lab-consequence-title">Si eliges: {option.label.toLowerCase()}</p>
                <dl>
                  <div>
                    <dt>Puede ayudar</dt>
                    <dd>{option.consequence.canHelp}</dd>
                  </div>
                  <div>
                    <dt>Su límite</dt>
                    <dd>{option.consequence.limit}</dd>
                  </div>
                  <div>
                    <dt>En este escenario</dt>
                    <dd>{option.consequence.inThisScenario}</dd>
                  </div>
                </dl>
                <EffectStrip effects={option.effects} />
              </div>
            </details>
          </li>
        ))}
      </ol>
      <div className="lab-live" data-lab-consequence-live aria-live="polite" />
      <section className="lab-priority" data-lab-priority aria-labelledby={`${block.id}-prioridad`}>
        <h3 id={`${block.id}-prioridad`}>¿Por qué una tiene prioridad aquí?</h3>
        <p>Ninguna estrategia es buena o mala en general. En este escenario:</p>
        <ul>
          {block.priority.conditions.map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
        </ul>
        <p>
          <strong>{block.options.find((o) => o.id === block.priority.optionId)!.label}</strong> va primero.{" "}
          {block.priority.why}
        </p>
        <p className="lab-muted">{block.priority.whenOtherWins}</p>
      </section>
    </>
  );
}

function Funnel({ block }: { block: FunnelBlock }) {
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <p className="lab-lead">{block.intro}</p>
      <p className="lab-question" id={`${block.id}-prediccion`}>
        {block.predict}
      </p>
      <ol className="lab-funnel" data-lab-funnel aria-labelledby={`${block.id}-prediccion`}>
        {block.stages.map((stage) => (
          <li key={stage.id} data-stage={stage.id} data-leak={block.leakStages.includes(stage.id) ? "true" : undefined}>
            <span className="lab-funnel-bar" aria-hidden="true">
              <span />
            </span>
            <span className="lab-funnel-text">
              <span className="lab-funnel-label">{stage.label}</span>
              <span className="lab-funnel-meaning">{stage.meaning}</span>
              <span className="lab-funnel-signal" data-lab-signal>
                En la simulación: {stage.signal}
                {block.leakStages.includes(stage.id) && <span className="lab-tag lab-tag--leak">Aquí se pierde</span>}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <div className="lab-live" data-lab-prediction-live aria-live="polite" />
      <p className="lab-explanation" data-lab-funnel-explanation>
        {block.explanation}
      </p>
    </>
  );
}

function Compare({ block }: { block: CompareBlock }) {
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <p className="lab-lead">{block.intro}</p>
      <div className="lab-questions" data-lab-questions role="group" aria-label="Preguntas de quien quiere comprar" hidden>
        {block.questions.map((question) => (
          <button key={question.id} type="button" aria-pressed="false" data-lab-question={question.id}>
            {question.text}
          </button>
        ))}
      </div>
      <div className="lab-compare">
        {block.variants.map((variant, index) => (
          <figure key={variant.label} className="lab-mini-post" data-variant={index}>
            <figcaption>{variant.label}</figcaption>
            <img src={variant.illustration} alt={variant.illustrationAlt} width={600} height={600} loading="lazy" />
            <p className="lab-mini-caption">{variant.caption}</p>
            <ul className="lab-answers" aria-label={`Qué responde la ${variant.label.toLowerCase()}`}>
              {block.questions.map((question) => {
                const answer = question.answers[index];
                return (
                  <li key={question.id} data-answer={question.id} data-answered={answer ? "true" : "false"}>
                    <span className="lab-answer-q">{question.text}</span>{" "}
                    <span className="lab-answer-a">{answer ?? "No lo dice"}</span>
                  </li>
                );
              })}
            </ul>
            <p className="lab-score-line">
              Responde {block.questions.filter((q) => q.answers[index]).length} de {block.questions.length}
            </p>
          </figure>
        ))}
      </div>
      <p className="lab-takeaway" data-lab-takeaway>
        {block.takeaway}
      </p>
    </>
  );
}

function Challenge({ block }: { block: ChallengeBlock }) {
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <fieldset className="lab-modes">
        <legend>¿Desde dónde haces este reto?</legend>
        {block.modes.map((mode, index) => (
          <label key={mode.id} className="lab-mode">
            <input type="radio" name={`${block.id}-modo`} value={mode.id} defaultChecked={index === 0} data-lab-mode />
            <span>{mode.label}</span>
          </label>
        ))}
      </fieldset>
      {block.modes.map((mode) => (
        <p key={mode.id} className="lab-lead" data-lab-mode-prompt={mode.id}>
          {mode.prompt}
        </p>
      ))}
      <fieldset className="lab-checklist">
        <legend>Tu publicación…</legend>
        {block.checklist.map((item) => (
          <label key={item.id} className="lab-check">
            <input type="checkbox" value={item.id} data-lab-check data-fix={item.fix} />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="lab-live lab-check-result" data-lab-check-result aria-live="polite" />
      <section className="lab-builder" data-lab-builder hidden aria-labelledby={`${block.id}-constructor`}>
        <h3 id={`${block.id}-constructor`}>Escribe tu versión (opcional)</h3>
        <p className="lab-muted">{block.builder.intro} Se guarda solo en este dispositivo.</p>
        <div className="lab-builder-grid">
          <div className="lab-fields">
            {block.builder.fields.map((field) => (
              <label key={field.id} className="lab-field">
                <span>{field.label}</span>
                <input type="text" data-lab-field={field.id} data-covers={field.covers} placeholder={field.placeholder} maxLength={160} />
              </label>
            ))}
          </div>
          <figure className="lab-preview">
            <figcaption>Vista previa</figcaption>
            <p data-lab-preview className="lab-preview-text">
              Tu publicación aparecerá aquí.
            </p>
            <button type="button" className="ap-button ap-button--quiet" data-lab-copy>
              Copiar texto
            </button>
            <p className="lab-muted" data-lab-copy-status aria-live="polite" />
          </figure>
        </div>
      </section>
      <p className="lab-evidence">
        <strong>Lo que conservas:</strong> {block.evidence}
      </p>
    </>
  );
}

function Grow({ block }: { block: GrowBlock }) {
  const next = COMMUNITY_MISSIONS.find((m) => m.id === block.nextMissionId)!;
  const guide = EDUCATION_ARTICLES.find((a) => a.slug === block.guideSlug)!;
  const courses = verifiedResources().filter((r) => block.courseIds.includes(r.id));
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">Lo que practicaste</h2>
      <div className="lab-skill">
        <p className="lab-skill-kicker">Habilidad</p>
        <p className="lab-skill-name">{block.skill}</p>
        <ol className="lab-levels" data-lab-levels>
          {(Object.keys(SKILL_LEVELS) as (keyof typeof SKILL_LEVELS)[]).map((level) => (
            <li key={level} data-level={level}>
              <strong>{SKILL_LEVELS[level].label}</strong>
              <span>{SKILL_LEVELS[level].meaning}</span>
            </li>
          ))}
        </ol>
        <p className="lab-muted" data-lab-level-status aria-live="polite" />
        <p className="lab-mastery">
          Ningún nivel certifica dominio. El dominio se demuestra con el tiempo, con resultados en tu negocio.
        </p>
        <label className="lab-check lab-applied" data-lab-applied hidden>
          <input type="checkbox" data-lab-applied-input />
          <span>Ya lo apliqué en una publicación real de mi negocio</span>
        </label>
      </div>
      <h3>Lo que te llevas</h3>
      <ul className="lab-learned">
        {block.learned.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Cómo usarlo</h3>
      <p>{block.useIt}</p>
      <h3>Tu siguiente paso</h3>
      <ul className="ap-deepen">
        <li>
          <a href={missionPath(next)}>
            <span className="ap-deepen-kind">Siguiente misión · {next.minutes} min</span>
            <span className="ap-deepen-title">
              Misión {missionNumber(next)}: {next.title}
            </span>
          </a>
        </li>
        <li>
          <a href={`/conocimiento/${guide.slug}/`}>
            <span className="ap-deepen-kind">Profundiza · Guía completa · {guide.readTime}</span>
            <span className="ap-deepen-title">{guide.title}</span>
          </a>
        </li>
      </ul>
      {courses.length > 0 && (
        <ul className="ap-course-grid">
          {courses.map((course) => (
            <li key={course.id}>
              <CourseCard resource={course} compact />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Microvideo de CÍDIKS Studio: opcional, bajo demanda, con subtítulos y transcripción. */
function Media({ block }: { block: MediaBlock }) {
  return (
    <>
      <MomentLabel block={block} />
      <h2 className="lab-title">{block.title}</h2>
      <figure className="lab-media" data-lab-media data-src={block.src} data-captions={block.captions}>
        {block.poster && <img src={block.poster} alt="" width={640} height={360} loading="lazy" />}
        <button type="button" className="ap-button ap-button--quiet" data-lab-media-play hidden>
          Ver video ({block.durationSec} s, {block.sizeKb} KB, con subtítulos)
        </button>
        <p>
          <a href={block.src}>Descargar el video</a>
        </p>
        <details className="ap-details">
          <summary>Leer la transcripción</summary>
          <p>{block.transcript}</p>
        </details>
      </figure>
    </>
  );
}

function BlockView({ block }: { block: LabBlock }) {
  switch (block.kind) {
    case "escena":
      return <Scene block={block} />;
    case "decision":
      return <Decision block={block} />;
    case "embudo":
      return <Funnel block={block} />;
    case "comparador":
      return <Compare block={block} />;
    case "reto":
      return <Challenge block={block} />;
    case "medio":
      return <Media block={block} />;
    case "crece":
      return <Grow block={block} />;
  }
}

export function LabMissionPage({ mission }: { mission: LabMission }) {
  const route = COMMUNITY_ROUTES.find((r) => r.id === mission.routeId)!;
  const blocks = visibleBlocks(mission);
  const control = COMMUNITY_MISSIONS.find((m) => m.id === mission.controlMissionId)!;
  const challenge = blocks.find((b) => b.kind === "reto");
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende lab" data-ap-page="laboratorio">
        <AprendeNav current="rutas" />
        <div className="ap-wrap lab-wrap">
          <Breadcrumb
            items={[
              { href: "/comunidad/", label: "Aprende" },
              { href: LAB_INDEX_PATH, label: "Laboratorio" },
              { label: mission.title },
            ]}
          />
          <article
            className="lab-mission"
            data-lab-mission={mission.id}
            data-lab-control={control.id}
            data-lab-route={route.id}
            data-lab-skill={(blocks.find((b) => b.kind === "crece") as GrowBlock).skill}
            data-lab-title={mission.title}
            data-lab-question={(blocks.find((b) => b.kind === "decision") as DecisionBlock).question}
            aria-labelledby="lab-titulo"
          >
            <header className="lab-header">
              <p className="ap-eyebrow">
                Laboratorio · {route.title} · {mission.minutes} min
              </p>
              <h1 id="lab-titulo">{mission.title}</h1>
              <p className="lab-notice">{mission.simulationNotice}</p>
              <ol className="lab-moments" data-lab-moments aria-label="Momentos de la misión">
                {MOMENTS.map((moment) => (
                  <li key={moment.id} data-moment={moment.id}>
                    {moment.label}
                  </li>
                ))}
              </ol>
              <p className="lab-visually-hidden" data-lab-step-count aria-live="polite" />
            </header>
            {blocks.map((block, index) => (
              <section
                key={block.id}
                id={block.id}
                className={`lab-screen lab-screen--${block.kind}`}
                data-lab-screen={block.id}
                data-lab-kind={block.kind}
                data-lab-moment={block.moment}
                aria-label={`${MOMENTS.find((m) => m.id === block.moment)!.label}: ${"title" in block ? block.title : "Lo que practicaste"}`}
              >
                <BlockView block={block} />
                {index === 0 && challenge && (
                  <p className="lab-skip">
                    <a className="lab-skip-link" href={`#${challenge.id}`} data-lab-skip>
                      ¿Ya dominas el tema? Ve directo al reto
                    </a>
                  </p>
                )}
              </section>
            ))}
            <nav className="lab-stepper" data-lab-stepper hidden aria-label="Pantallas de la misión">
              <button type="button" className="ap-button ap-button--quiet" data-lab-prev>
                Atrás
              </button>
              <button type="button" className="ap-button" data-lab-next>
                Continuar
              </button>
            </nav>
            <p className="lab-hint" data-lab-hint aria-live="polite" />
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/** /comunidad/laboratorio/: explica el experimento y da acceso a ambas versiones. */
export function LabIndexPage({ missions }: { missions: readonly LabMission[] }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="aprende lab" data-ap-page="laboratorio-inicio">
        <AprendeNav current="rutas" />
        <div className="ap-wrap lab-wrap">
          <Breadcrumb items={[{ href: "/comunidad/", label: "Aprende" }, { label: "Laboratorio" }]} />
          <header className="ap-page-header">
            <p className="ap-eyebrow">Versión experimental</p>
            <h1>Laboratorio de aprendizaje</h1>
            <p className="ap-lede">
              Estamos probando una nueva forma de aprender: escenas, decisiones con consecuencias y
              diagramas que se exploran. Antes de cambiar todas las misiones, comparamos las dos
              versiones con personas reales.
            </p>
          </header>
          {missions.map((mission) => {
            const control = COMMUNITY_MISSIONS.find((m) => m.id === mission.controlMissionId)!;
            return (
              <section key={mission.id} className="ap-section" aria-labelledby={`${mission.id}-par`}>
                <h2 id={`${mission.id}-par`}>{control.title}</h2>
                <ul className="lab-ab">
                  <li>
                    <a className="lab-ab-card" href={missionPath(control)} data-lab-version="A">
                      <span className="lab-ab-label">Versión A · actual</span>
                      <span className="lab-ab-title">Misión {missionNumber(control)}: {control.title}</span>
                      <span className="lab-muted">Pregunta, idea, decisión y aplicación · {control.minutes} min</span>
                    </a>
                  </li>
                  <li>
                    <a className="lab-ab-card lab-ab-card--b" href={`/comunidad/laboratorio/${mission.id}/`} data-lab-version="B">
                      <span className="lab-ab-label">Versión B · laboratorio</span>
                      <span className="lab-ab-title">{mission.title}</span>
                      <span className="lab-muted">Escena, decisión, recorrido, comparación y reto · {mission.minutes} min</span>
                    </a>
                  </li>
                </ul>
              </section>
            );
          })}
          <section className="ap-section" aria-labelledby="como-comparamos">
            <h2 id="como-comparamos">Cómo comparamos</h2>
            <p className="ap-intro">
              Las sesiones de prueba son presenciales y voluntarias. Esta página no registra tu
              comportamiento ni envía datos: tu avance se guarda solo en tu dispositivo, igual que en el
              resto de Aprende.
            </p>
            <p>
              <a className="ap-link" href={routePath("empezar-a-vender")}>
                Volver a la ruta Empezar a vender
              </a>
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
