import { useEffect, useRef } from "react";
import { content } from "../content";

let introduced = false;

export function AssistantMark({ open }: { open: boolean }) {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = mark.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || open || introduced || reduced.matches || !node.animate) return;
    let flight: Animation | undefined;
    const stop = () => flight?.cancel();
    // Wait for the lake layout before measuring the actual destination.
    const timer = window.setTimeout(() => {
      const lake = document.querySelector("img.aero-lake")?.getBoundingClientRect();
      if (!lake || lake.top < 0 || lake.top >= innerHeight || document.hidden ||
          reduced.matches || document.querySelector('.lake-toggle[data-paused="true"]')) return;
      introduced = true;
      const target = node.getBoundingClientRect();
      const narrow = innerWidth <= 760;
      const x = lake.left + lake.width * (narrow ? .34 : .56) - target.left - target.width/2;
      const y = lake.top + lake.height * (narrow ? .44 : .54) - target.top - target.height/2;
      const pose = (dx:number,dy:number,size:number) =>
        `translate(${dx}px,${dy}px) scale(${size})`;
      flight = node.animate([
        { transform: pose(x,y+12,.6), opacity: .85, offset: 0 },
        { transform: pose(x,y,narrow?1.35:1.55), opacity: 1, offset: .22 },
        { transform: pose(x*.35,y*.75,1.18), offset: .68, easing: "ease-out" },
        { transform: pose(0,0,.95), offset: .92 },
        { transform: pose(0,0,1), offset: 1 },
      ], { duration: 1100, id: "cidiks-hacia-ia" });
    }, 280);
    reduced.addEventListener("change",stop);
    window.addEventListener("scroll",stop,{passive:true});
    window.addEventListener("resize",stop);
    window.addEventListener("pointerdown",stop);
    return () => {
      clearTimeout(timer);
      stop();
      reduced.removeEventListener("change",stop);
      window.removeEventListener("scroll",stop);
      window.removeEventListener("resize",stop);
      window.removeEventListener("pointerdown",stop);
    };
  }, [open]);

  return <>
    <span ref={mark} className="assistant-pearl" aria-hidden="true">
      <img src={content.brand.symbol} width="36" height="36" alt="" />
    </span>
    <span className="assistant-label" aria-hidden="true">{open ? "✕" : "IA"}</span>
  </>;
}
