import { useState } from "react";
import { records, type CaseRecord } from "./engineering-records";
import "./engineering-lab.css";

function Drawing({ item, step }: { item: CaseRecord; step: number }) {
  const ink = (index: number) => (index === step ? "#efb67c" : "#84ae99");
  return (
    <svg viewBox="0 0 400 200" aria-hidden="true" className="lab-drawing">
      <defs>
        <pattern
          id="lab-grid"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="5" r="1" fill="#719586" opacity=".35" />
        </pattern>
        <linearGradient
          id="lab-glass"
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#598577" stopOpacity=".7" />
          <stop offset="1" stopColor="#112d28" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#lab-grid)" />
      <g
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {item.id === "escudo" && (
          <g transform="translate(200 103) scale(1 .56) rotate(-30)">
            {[0, 1, 2].map((i) => (
              <g
                key={i}
                transform={"translate(" + i * 12 + " " + -i * 24 + ")"}
              >
                <rect
                  x="-116"
                  y="-42"
                  width="232"
                  height="112"
                  rx="11"
                  fill="url(#lab-glass)"
                  stroke={ink(i)}
                  strokeWidth={step === i ? 4 : 1.5}
                />
                {i === step &&
                  [0, 1, 2].map((j) => (
                    <circle
                      key={j}
                      cx={-66 + j * 50}
                      cy={16 + (j % 2) * 15}
                      r={7 + j * 2}
                      stroke="#ffd0a2"
                    />
                  ))}
              </g>
            ))}
          </g>
        )}
        {(item.id === "pulso-pc" || item.id === "pulso-matepad") && (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} stroke={ink(i)} opacity={step === i ? 1 : 0.57}>
                <rect
                  x={28 + 118 * i}
                  y="40"
                  width="108"
                  height="120"
                  rx={item.id === "pulso-pc" ? 6 : 18}
                />
                {item.id === "pulso-pc" ? (
                  <polyline
                    points={Array.from({ length: 80 }, (_, j) =>
                      [
                        42 + i * 118 + j,
                        100 +
                          Math.sin(j * 0.24) *
                            (12 + i * 4) *
                            Math.sin((j * Math.PI) / 79),
                      ].join(","),
                    ).join(" ")}
                  />
                ) : (
                  Array.from({ length: 8 }, (_, j) => (
                    <path
                      key={j}
                      strokeWidth="5"
                      d={
                        "M" +
                        (47 + i * 118 + j * 10) +
                        " 125 v-" +
                        (17 + Math.abs(Math.sin(j * 0.8 + i)) * 40)
                      }
                    />
                  ))
                )}
              </g>
            ))}
          </g>
        )}
        {item.id === "salonnet" && (
          <g>
            <path
              d="M80 98H184m31 0h55m0-62v125"
              stroke="#789e90"
              strokeDasharray="4 6"
            />
            <rect x="35" y="78" width="54" height="36" rx="4" stroke={ink(0)} />
            <path d="M30 120h64" stroke={ink(0)} />
            <circle cx="194" cy="98" r="33" stroke={ink(1)} />
            <text
              x="194"
              y="103"
              textAnchor="middle"
              fill={ink(1)}
              fontSize="15"
            >
              DHCP
            </text>
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} stroke={ink(2)}>
                <path d={"M270 " + (37 + i * 25) + "h31"} />
                <circle
                  cx="310"
                  cy={37 + i * 25}
                  r="7"
                  fill={step === 2 ? ink(2) : "none"}
                />
              </g>
            ))}
          </g>
        )}
        {item.id === "infra" &&
          [211, 95, 90].map((ms, i) => (
            <g key={ms}>
              <rect
                x="36"
                y={45 + 43 * i}
                width={ms * 1.27}
                height="17"
                rx="3"
                fill={ink(i)}
                opacity={step === i ? 1 : 0.6}
              />
              <text
                x={48 + ms * 1.27}
                y={59 + 43 * i}
                fontSize="14"
                fill={ink(i)}
              >
                {ms} ms
              </text>
            </g>
          ))}
        {item.id === "webos" && (
          <g>
            <path
              d="M85 100h40m63 0h40"
              stroke="#789e90"
              strokeDasharray="3 6"
            />
            <rect x="25" y="70" width="63" height="57" rx="5" stroke={ink(0)} />
            <path d="M25 84h63m-47 17h31m-31 10h18" stroke={ink(0)} />
            <path d="M133 62h38l17 17v58h-55zm38 1v17h16" stroke={ink(1)} />
            <text x="141" y="111" fill={ink(1)} fontSize="16">
              .ipk
            </text>
            <rect
              x="225"
              y="54"
              width="149"
              height="87"
              rx="4"
              fill="url(#lab-glass)"
              stroke={ink(2)}
            />
            <path d="M300 141v13m-24 0h48" stroke={ink(2)} />
          </g>
        )}
      </g>
    </svg>
  );
}

function Study({ item }: { item: CaseRecord }) {
  const [step, setStep] = useState(0);
  return (
    <article className="lab-study" aria-labelledby="lab-case">
      <header>
        <p className="lab-kicker">{item.medium}</p>
        <h2 id="lab-case">{item.title}</h2>
        <p className="lab-lede">{item.problem}</p>
      </header>
      <figure className="lab-figure">
        <figcaption>
          {item.id === "infra"
            ? "Medición reportada · prueba de copia"
            : "Esquema interactivo · representación funcional"}
        </figcaption>
        <Drawing item={item} step={step} />
        <div className="lab-stages" role="group" aria-label="Etapa del esquema">
          {item.steps.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-pressed={step === i}
              onClick={() => setStep(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite">{item.steps[step][1]}</p>
      </figure>
      <dl className="lab-notes">
        {[
          ["Diagnóstico", item.diagnosis],
          ["Intervención", item.intervention],
          ["Evolución técnica", item.evolution],
          ["Resultado reportado", item.result],
          ["Pendiente de verificar", item.limit],
          ["Evidencia documental", item.source],
        ].map(([title, body]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default function EngineeringLab() {
  const [item, setItem] = useState(records[0]);
  return (
    <section className="lab container" aria-labelledby="lab-title">
      <a className="lab-return" href="#casos">
        ← Proyectos
      </a>
      <h1 id="lab-title">Ingeniería aplicada</h1>
      <p className="lab-intro">
        Seis casos de CÍDIKS sobre los dispositivos de casa, el equipo de
        trabajo y la red del aula. Reily Castro documentó las intervenciones con
        asistencia de IA.
      </p>
      <div className="lab-layout">
        <label className="lab-picker">
          Explorar caso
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
          {records.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={item.id === r.id}
              onClick={() => setItem(r)}
            >
              {r.title}
            </button>
          ))}
        </div>
        <Study key={item.id} item={item} />
      </div>
    </section>
  );
}
