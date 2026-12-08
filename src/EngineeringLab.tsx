import { useState } from "react";
import { records, type CaseRecord } from "./engineering-records";
import "./engineering-lab.css";

const symbols: Record<string, string> = {
  escudo: "m3 9 9-5 9 5-9 5z M3 13l9 5 9-5 M3 17l9 5 9-5",
  "pulso-pc": "M2 12h4l2-6 4 13 3-15 3 10 2-2h2",
  "pulso-matepad": "M4 7v10m4-14v18m4-14v10m4-12v14m4-10v6",
  salonnet:
    "M12 4v6M5 18v-5h14v5M12 13v5M10 2h4v3h-4zM3 18h4v3H3zm7 0h4v3h-4zm7 0h4v3h-4z",
  infra: "M4 4v16h17M8 7h12M8 12h7M8 17h5",
  webos: "M2 4h20v13H2zM12 17v4m-5 0h10",
};

function Drawing({ item, step }: { item: CaseRecord; step: number }) {
  const ink = (index: number) =>
    index === step ? "var(--lab-light)" : "#91b5ad";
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
          <g>
            <ellipse
              cx="203"
              cy="165"
              rx="115"
              ry="14"
              fill="#081a19"
              opacity=".45"
            />
            {[0, 1, 2].map((i) => {
              const y = 143 - i * 33;
              return (
                <g key={i}>
                  <g transform={`matrix(.88 -.24 .62 .43 194 ${y})`}>
                    <rect
                      x="-104"
                      y="-51"
                      width="208"
                      height="102"
                      rx="12"
                      fill="#12342e"
                      stroke={ink(i)}
                    />
                    <rect
                      x="-104"
                      y="-56"
                      width="208"
                      height="102"
                      rx="12"
                      fill="url(#lab-glass)"
                      stroke={ink(i)}
                      strokeWidth={step === i ? 3 : 1}
                    />
                    {i === 2 && (
                      <g stroke={ink(i)}>
                        {[-68, -36, -4, 28, 60].map((x) => (
                          <path key={x} d={`M${x} -48v84`} opacity=".22" />
                        ))}
                        {[-29, -8, 13].map((y) => (
                          <path key={y} d={`M-94 ${y}H93`} opacity=".22" />
                        ))}
                        <circle cx="-29" cy="-8" r="17" />
                        <circle cx="-29" cy="-8" r="6" fill={ink(i)} />
                        <circle cx="51" cy="13" r="10" />
                      </g>
                    )}
                  </g>
                  <path
                    d={`M282 ${y - 22} h19 l9 -8 h11`}
                    stroke={ink(i)}
                    opacity={i === step ? 1 : 0.45}
                  />
                  <circle
                    cx="326"
                    cy={y - 30}
                    r={i === step ? 4 : 2}
                    fill={ink(i)}
                  />
                </g>
              );
            })}
          </g>
        )}
        {item.id === "pulso-pc" && (
          <g>
            <rect
              x="26"
              y="32"
              width="348"
              height="136"
              rx="10"
              stroke="#6c8992"
              fill="#0d242b"
            />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect
                  x={36 + 110 * i}
                  y="42"
                  width="106"
                  height="116"
                  rx="5"
                  fill={step === i ? "#233c45" : "#152f35"}
                />
                <path
                  d={`M${44 + i * 110} 103h90`}
                  stroke="#739199"
                  strokeDasharray="1 5"
                />
                <polyline
                  stroke={ink(i)}
                  points={Array.from({ length: 91 }, (_, j) =>
                    [
                      44 + i * 110 + j,
                      103 +
                        Math.sin(j * 0.27) *
                          Math.sin((Math.PI * j) / 90) *
                          (16 + i * 5),
                    ].join(","),
                  ).join(" ")}
                />
                <text
                  x={89 + i * 110}
                  y="145"
                  textAnchor="middle"
                  fontSize="10"
                  fill={ink(i)}
                >
                  {["WASAPI", "DSP", "Salida"][i]}
                </text>
              </g>
            ))}
          </g>
        )}
        {item.id === "pulso-matepad" && (
          <g>
            <rect
              x="86"
              y="17"
              width="226"
              height="166"
              rx="19"
              fill="#15272d"
              stroke="#8b9d9f"
            />
            <rect
              x="96"
              y="27"
              width="206"
              height="146"
              rx="11"
              fill="url(#lab-glass)"
              stroke={ink(0)}
            />
            <path d="M116 52h117" stroke="#71968e" />
            <circle cx="283" cy="51" r="4" fill={ink(0)} />
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i}>
                <path d={`M${128 + i * 20} 75v57`} stroke="#738b85" />
                <rect
                  x={123 + i * 20}
                  y={83 + ((i * 17) % 39)}
                  width="10"
                  height="7"
                  rx="2"
                  fill={ink(1)}
                />
              </g>
            ))}
            <path d="M119 149h160" stroke={ink(2)} />
            <circle cx="203" cy="149" r="4" fill={ink(2)} />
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
              <text x="36" y={38 + 43 * i} fontSize="10" fill="#c9dbd5">
                {item.steps[i][0]}
              </text>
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
            <path d="M241 75h62m-62 12h38" stroke="#adc9b8" />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={241 + i * 40}
                y="99"
                width="34"
                height="26"
                rx="3"
                fill={ink(2)}
                opacity={0.28 + 0.13 * i}
              />
            ))}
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
    <article
      className="lab-study"
      data-case={item.id}
      aria-labelledby="lab-case"
    >
      <div className="lab-scene">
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
          <div
            className="lab-stages"
            role="group"
            aria-label="Etapa del esquema"
          >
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
      </div>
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
      <header className="lab-mast">
        <h1 id="lab-title">
          Ingeniería <em>aplicada</em>
        </h1>
        <p className="lab-intro">
          Seis casos de CÍDIKS sobre los dispositivos de casa, el equipo de
          trabajo y la red del aula. Reily Castro documentó las intervenciones
          con asistencia de IA.
        </p>
      </header>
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
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d={symbols[r.id]} />
              </svg>
              {r.title}
            </button>
          ))}
        </div>
        <Study key={item.id} item={item} />
      </div>
    </section>
  );
}
