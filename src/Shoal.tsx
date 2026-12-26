import { useEffect, useId, useRef } from "react";
import { ensureReefSprites, fishClass } from "./reef.ts";

export function Reeds({ side }: { side: number }) {
  const id = useId();
  return (
    <svg className="reeds" viewBox="0 0 130 360" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".25" y2="1">
          <stop stopColor={side ? "#abfff0" : "#eaff80"} />
          <stop offset=".35" stopColor={side ? "#00cabd" : "#6ed428"} />
          <stop offset=".8" stopColor="#008986" />
          <stop offset="1" stopColor="#023872" />
        </linearGradient>
      </defs>
      {Array.from({ length: 12 }, (_, i) => {
        const x = (i * 19) % 92;
        const y = 10 + ((i * 103) % 220);
        return (
          <path
            key={i}
            fill={"url(#" + id + ")"}
            stroke="#c3ffff88"
            strokeWidth=".8"
            d={`M${x - 15} 361 C${x - 50} 255 ${x + 51} ${y + 80} ${x + 9} ${y} C${x + 90} ${y + 105} ${x - 20} 275 ${x + 14} 361Z`}
          />
        );
      })}
      {[22, 63, 92].map((x, i) => (
        <g key={x} transform={`translate(${x} ${95 + i * 69})`}>
          <path stroke="#8effcf" fill="none" d="M0 0 Q-22 53 0 122" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-9" rx="4" ry="10" transform={`rotate(${a})`} fill="#aaffefaa" stroke="#fff" />
          ))}
          <circle r="5" fill="#fffbb3" />
        </g>
      ))}
    </svg>
  );
}

const places = [
  "de la superficie",
  "del cenote",
  "de la laguna",
  "de la corriente",
  "de los proyectos",
  "de la escuela",
  "del jardín",
  "de las raíces",
  "del fondo",
];

export function Shoal({ level }: { level: number }) {
  const ref = useRef<HTMLButtonElement>(null);
  const wide = level === 1 || level === 6;

  useEffect(() => {
    ensureReefSprites();
    const el = ref.current!;
    let timer = 0;
    const observer = new IntersectionObserver(([e]) => el.classList.toggle("near", e.isIntersecting), { rootMargin: "300px" });
    observer.observe(el);

    function attract(e: MouseEvent) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".lake-toggle[data-paused=true]")) return;
      const box = el.getBoundingClientRect();
      const x = e.detail || e.type === "pointermove" ? e.clientX - box.left : box.width / 2;
      const y = e.detail || e.type === "pointermove" ? e.clientY - box.top : box.height / 2;
      const aim = Math.max(64, Math.min(box.width - 64, x));
      const rise = Math.max(35, Math.min(box.height - 35, y));
      const swimmers = Array.from(el.querySelectorAll<HTMLElement>(".swimmer"));
      const offsets = swimmers.map((f) => [f.offsetLeft, f.offsetTop]);
      el.style.setProperty("--aim", aim + "px");
      el.style.setProperty("--rise", rise + "px");
      swimmers.forEach((f, i) => {
        const angle = i * 2.4;
        const dx = aim - offsets[i][0] + Math.cos(angle) * 55;
        const dy = rise - offsets[i][1] + Math.sin(angle) * Math.min(34, box.height * 0.2);
        f.style.setProperty("--delta", dx + "px," + dy + "px");
      });
      el.classList.add("gather");
      el.dispatchEvent(new CustomEvent("cidi-meet", { bubbles: true, detail: { x: aim, y: rise } }));
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        el.classList.remove("gather");
      }, 1800);
    }

    function hover(e: PointerEvent) {
      if (!timer && e.pointerType === "mouse" && e.movementX) attract(e);
    }

    el.addEventListener("click", attract);
    el.addEventListener("pointermove", hover);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      el.removeEventListener("click", attract);
      el.removeEventListener("pointermove", hover);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className={"shoal " + (wide ? "pool" : "passage") + (level === 6 ? " deep" : "")}
      aria-label={"Llamar a los peces " + places[level]}
    >
      <span className="sparks" aria-hidden="true" />
      <span className="school" aria-hidden="true" style={{ animationDelay: -(level * 0.91) + "s" }}>
        {Array.from({ length: wide ? 7 : 4 }, (_, i) => {
          const size = wide ? [82, 47, 62, 39, 36, 51, 43][i] : [52, 33, 38, 26][i];
          const x = wide ? 15 + i * 11.5 : 17 + ((level * 23) % 30) + [0, 12, 21, 34][i];
          return (
            <span
              key={i}
              className="swimmer"
              aria-hidden="true"
              style={{
                left: x + "%",
                top: 30 + ((i * 27 + level * 13) % 44) + "%",
                width: "clamp(" + size + "px," + size / 10 + "vw," + size * 1.42 + "px)",
              }}
            >
              <span
                className={"fish-tile " + fishClass((level + i) % (level > 4 ? 4 : 3))}
                style={{
                  animationDelay: -(level * 0.41 + i * 1.7) + "s",
                  animationDuration: 6 + i * 0.7 + "s",
                  scale: level % 2 ? "1" : "-1 1",
                }}
              />
            </span>
          );
        })}
      </span>
      <span className="ring" aria-hidden="true" />
    </button>
  );
}
