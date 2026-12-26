import { useEffect, useRef, useState } from "react";
import { records, type CaseRecord } from "./engineering-records";
import "./engineering-lab.css";

const STAGE_SECONDS = 1.5;

const symbols: Record<string, string> = {
  escudo: "m3 9 9-5 9 5-9 5z M3 13l9 5 9-5 M3 17l9 5 9-5",
  "pulso-pc": "M2 12h4l2-6 4 13 3-15 3 10 2-2h2",
  "pulso-matepad": "M4 7v10m4-14v18m4-14v10m4-12v14m4-10v6",
  salonnet:
    "M12 4v6M5 18v-5h14v5M12 13v5M10 2h4v3h-4zM3 18h4v3H3zm7 0h4v3h-4zm7 0h4v3h-4z",
  infra: "M4 4v16h17M8 7h12M8 12h7M8 17h5",
  webos: "M2 4h20v13H2zM12 17v4m-5 0h10",
};

const caseMeta: Record<
  string,
  {
    chips: string[];
    stageReadouts: [string, string, string];
    highlightLabel: string;
    highlightValue: string;
  }
> = {
  escudo: {
    chips: ["Huawei MatePad", "Servicio de accesibilidad", "Telemetría táctil"],
    stageReadouts: [
      "Superficie táctil · entradas involuntarias",
      "Telemetría · 544 eventos registrados",
      "Capa superior · v3 probada / v4 compilada",
    ],
    highlightLabel: "Registro observado",
    highlightValue: "544 eventos en telemetría",
  },
  "pulso-pc": {
    chips: ["Windows WPF", "Cable virtual + WASAPI", "Cadena DSP 48 kHz"],
    stageReadouts: [
      "Entrada WASAPI · flujo desde cable virtual",
      "Cadena DSP · filtros y expansión estéreo",
      "Protección dinámica · salida Release 48 kHz",
    ],
    highlightLabel: "Iteración documentada",
    highlightValue: "4 versiones · proceso a 48 kHz",
  },
  "pulso-matepad": {
    chips: ["Kotlin nativo", "Empaquetado APK v1.0", "8 perfiles DSP"],
    stageReadouts: [
      "Fuente de prueba · YouTube Music",
      "Ecualización y DSP · 8 configuraciones",
      "Escucha en MatePad · medición pendiente",
    ],
    highlightLabel: "Alcance compilado",
    highlightValue: "APK v1.0 · 8 perfiles DSP",
  },
  salonnet: {
    chips: ["Wi-Fi de aula", "PowerShell → Rust", "Guía móvil sin conexión"],
    stageReadouts: [
      "Asociación al punto de acceso sin salida",
      "Pista observada · IP de enlace local",
      "Ensayo de campo · 6 equipos recuperados",
    ],
    highlightLabel: "Prueba en campo",
    highlightValue: "4 Windows, 1 Android y 1 iPhone",
  },
  infra: {
    chips: ["Copia 50 MB × 10", "Servicios GPU residentes", "BIOS A-XMP"],
    stageReadouts: [
      "Estado inicial · 211 ms en prueba de copia",
      "Ajuste de servicios · 95 ms reportados",
      "Perfil BIOS A-XMP · 90 ms reportados",
    ],
    highlightLabel: "Secuencia reportada",
    highlightValue: "211 ms → 95 ms → 90 ms",
  },
  webos: {
    chips: ["LG 50UM7310PUA", "webOS 4.10.0", "Paquete instalable .ipk"],
    stageReadouts: [
      "Aplicación personalizada · Novelas de Mamá",
      "Empaquetado local en formato .ipk",
      "Instalación reportada en televisor LG",
    ],
    highlightLabel: "Entorno destino",
    highlightValue: "LG webOS 4.10.0 · paquete .ipk",
  },
};

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function BlenderViewport({
  item,
  step,
  autoTour,
  paused,
  reducedMotion,
  onAutoStep,
}: {
  item: CaseRecord;
  step: number;
  autoTour: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onAutoStep: (next: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const activeMotion = !reducedMotion && !paused;
  const posterSrc = `/engineering/${item.id}-stage-${step}.webp`;
  const meta = caseMeta[item.id];

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeMotion) {
      video?.pause();
      return;
    }
    const targetStart = step * STAGE_SECONDS;
    const targetEnd = (step + 1) * STAGE_SECONDS;
    if (
      !autoTour &&
      (video.currentTime < targetStart - 0.05 ||
        video.currentTime >= targetEnd - 0.03)
    ) {
      try {
        video.currentTime = targetStart;
      } catch {
        // Metadata not yet loaded; onLoadedMetadata handles initial seek.
      }
    }
    const playPromise = video.play();
    if (playPromise) playPromise.catch(() => {});
  }, [step, activeMotion, autoTour, item.id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeMotion) return;

    let raf = 0;
    const tick = () => {
      const t = video.currentTime;
      if (autoTour) {
        const totalDuration = STAGE_SECONDS * 3;
        if (t >= totalDuration - 0.04 || video.ended) {
          video.currentTime = 0;
          onAutoStep(0);
          video.play().catch(() => {});
        } else {
          const derived = Math.min(2, Math.floor(t / STAGE_SECONDS));
          if (derived !== step) onAutoStep(derived);
        }
      } else {
        const start = step * STAGE_SECONDS;
        const end = (step + 1) * STAGE_SECONDS;
        if (t >= end - 0.04 || t < start - 0.08 || video.ended) {
          video.currentTime = start;
          if (video.paused) video.play().catch(() => {});
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [step, activeMotion, autoTour, onAutoStep]);

  return (
    <div className="lab-3d-viewport">
      <div className="lab-3d-hud" aria-hidden="true">
        <span className="lab-3d-badge">
          <i /> ESCENA 3D · BLENDER
        </span>
        <span className="lab-3d-telemetry">
          0{step + 1}/03 · {meta?.stageReadouts[step] ?? item.steps[step][0]}
        </span>
      </div>

      <img
        className="lab-3d-poster"
        src={posterSrc}
        alt=""
        aria-hidden="true"
        width={1280}
        height={720}
        decoding="async"
      />

      {!reducedMotion && (
        <video
          ref={videoRef}
          key={item.id}
          className={`lab-3d-video ${videoReady && activeMotion ? "is-ready" : ""}`}
          poster={posterSrc}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onLoadedMetadata={(event) => {
            event.currentTarget.currentTime = step * STAGE_SECONDS;
          }}
          onCanPlay={() => setVideoReady(true)}
        >
          <source src={`/engineering/${item.id}.webm`} type="video/webm" />
          <source src={`/engineering/${item.id}.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  );
}

function Study({
  item,
  caseNumber,
  totalCases,
  prevCase,
  nextCase,
  onSelectCase,
}: {
  item: CaseRecord;
  caseNumber: number;
  totalCases: number;
  prevCase: CaseRecord;
  nextCase: CaseRecord;
  onSelectCase: (next: CaseRecord) => void;
}) {
  const [step, setStep] = useState(0);
  const [autoTour, setAutoTour] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const meta = caseMeta[item.id];

  const noteEntries: Array<{
    code: string;
    title: string;
    body: string;
    tone?: "warning" | "source";
  }> = [
    { code: "01", title: "Diagnóstico", body: item.diagnosis },
    { code: "02", title: "Intervención", body: item.intervention },
    { code: "03", title: "Evolución técnica", body: item.evolution },
    { code: "04", title: "Resultado reportado", body: item.result },
    {
      code: "05",
      title: "Pendiente de verificar",
      body: item.limit,
      tone: "warning",
    },
    {
      code: "06",
      title: "Evidencia documental",
      body: item.source,
      tone: "source",
    },
  ];

  return (
    <article
      className="lab-study"
      data-case={item.id}
      aria-labelledby="lab-case"
    >
      <div className="lab-scene">
        <header className="lab-scene-head">
          <div className="lab-scene-topline">
            <p className="lab-kicker">
              CASO 0{caseNumber} / 0{totalCases} · {item.medium}
            </p>
            {meta && (
              <p className="lab-metric-pill">
                <span>{meta.highlightLabel}:</span>{" "}
                <strong>{meta.highlightValue}</strong>
              </p>
            )}
          </div>
          <h2 id="lab-case">{item.title}</h2>
          <p className="lab-lede">{item.problem}</p>
          {meta && (
            <ul className="lab-chips" aria-label="Entorno técnico del caso">
              {meta.chips.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          )}
        </header>

        <figure className="lab-figure">
          <div className="lab-figure-bar">
            <figcaption>
              {item.id === "infra"
                ? "Visualización 3D en Blender · medición reportada en prueba de copia"
                : "Visualización 3D en Blender · representación funcional por etapa"}
            </figcaption>
            {!reducedMotion && (
              <div className="lab-playback-controls">
                <button
                  type="button"
                  className="lab-control-btn"
                  aria-pressed={autoTour && !paused}
                  onClick={() => {
                    if (!autoTour) {
                      setPaused(false);
                      setAutoTour(true);
                    } else {
                      setAutoTour(false);
                    }
                  }}
                >
                  {autoTour && !paused ? "⟳ Recorrido activo" : "⟳ Recorrido 3 etapas"}
                </button>
                <button
                  type="button"
                  className="lab-control-btn"
                  aria-pressed={paused}
                  onClick={() => setPaused((prev) => !prev)}
                >
                  {paused ? "▶ Animar 3D" : "❚❚ Pausar"}
                </button>
              </div>
            )}
          </div>

          <BlenderViewport
            item={item}
            step={step}
            autoTour={autoTour}
            paused={paused}
            reducedMotion={reducedMotion}
            onAutoStep={setStep}
          />

          <div
            className="lab-stages"
            role="group"
            aria-label="Etapa del esquema"
          >
            {item.steps.map(([name], i) => (
              <button
                type="button"
                key={name}
                data-step={`0${i + 1}`}
                aria-pressed={step === i}
                onClick={() => {
                  setAutoTour(false);
                  setStep(i);
                }}
              >
                {name}
              </button>
            ))}
          </div>

          <p className="lab-stage-caption" aria-live="polite">
            {item.steps[step][1]}
          </p>
        </figure>
      </div>

      <dl className="lab-notes">
        {noteEntries.map(({ code, title, body, tone }) => (
          <div
            key={title}
            className={tone ? `lab-note-card is-${tone}` : "lab-note-card"}
          >
            <dt data-code={code}>{title}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>

      <nav className="lab-pager" aria-label="Cambiar entre casos de ingeniería">
        <button
          type="button"
          className="lab-pager-btn"
          onClick={() => onSelectCase(prevCase)}
        >
          <span className="lab-pager-dir">← Caso anterior</span>
          <strong>{prevCase.title}</strong>
        </button>
        <button
          type="button"
          className="lab-pager-btn is-next"
          onClick={() => onSelectCase(nextCase)}
        >
          <span className="lab-pager-dir">Siguiente caso →</span>
          <strong>{nextCase.title}</strong>
        </button>
      </nav>
    </article>
  );
}

export default function EngineeringLab() {
  const [item, setItem] = useState(records[0]);
  const currentIndex = records.findIndex((record) => record.id === item.id);
  const prevCase = records[(currentIndex - 1 + records.length) % records.length];
  const nextCase = records[(currentIndex + 1) % records.length];

  return (
    <section className="lab container" aria-labelledby="lab-title">
      <div className="lab-topbar">
        <a className="lab-return" href="#casos">
          ← Proyectos
        </a>
        <span className="lab-archive-tag">
          BITÁCORA TÉCNICA · 6 INTERVENCIONES DOCUMENTADAS
        </span>
      </div>

      <header className="lab-mast">
        <div>
          <h1 id="lab-title">
            Ingeniería <em>aplicada</em>
          </h1>
        </div>
        <p className="lab-intro">
          Seis casos de CÍDIKS sobre los dispositivos de casa, el equipo de
          trabajo y la red del aula. Reily Castro documentó las intervenciones
          con asistencia de IA, separando lo observado de lo que sigue pendiente
          de medición, ahora acompañadas de escenas interactivas modeladas en
          Blender 3D.
        </p>
      </header>

      <div className="lab-layout">
        <label className="lab-picker">
          <span>Explorar caso</span>
          <select
            value={item.id}
            onChange={(event) => {
              const selected = records.find(
                (record) => record.id === event.target.value,
              );
              if (selected) setItem(selected);
            }}
          >
            {records.map((record) => (
              <option key={record.id} value={record.id}>
                {record.title}
              </option>
            ))}
          </select>
        </label>

        <div className="lab-index" role="group" aria-label="Seleccionar caso">
          {records.map((r, index) => (
            <button
              key={r.id}
              type="button"
              data-index={`0${index + 1}`}
              data-medium={r.medium}
              aria-pressed={item.id === r.id}
              onClick={() => setItem(r)}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d={symbols[r.id]} />
              </svg>
              {r.title}
            </button>
          ))}
        </div>

        <Study
          key={item.id}
          item={item}
          caseNumber={currentIndex + 1}
          totalCases={records.length}
          prevCase={prevCase}
          nextCase={nextCase}
          onSelectCase={(next) => {
            setItem(next);
            document
              .getElementById("ingenieria")
              ?.scrollIntoView({ behavior: "instant", block: "start" });
          }}
        />
      </div>
    </section>
  );
}
