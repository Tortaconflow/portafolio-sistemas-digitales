import { useEffect, useRef } from "react";
import { silhouette } from "./lake.ts";

type Stop = { el: HTMLElement; y: number; size: number };

export function CidiGuide() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const guide = ref.current!;
    const root = guide.closest(".raiz")!;
    const page = root.closest("#root")!;
    const img = root.querySelector<HTMLImageElement>("img.aero-lake")!;
    const water = root.querySelector<HTMLElement>(".waterline")!;
    const ctx = guide.querySelector("canvas")!.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const schools = Array.from(root.querySelectorAll<HTMLElement>(".shoal"));
    let ready = false;
    let paused = false;
    let stops: Stop[] = [];
    let surface = 0;
    let start = 0;
    let w = 0;
    let h = 0;
    let picked: Stop | undefined;
    let px = 0;
    let py = 0;
    let timer = 0;
    let active: Stop | undefined;
    let cruising = false;
    let rafId = 0;
    let layoutMeasured = false;
    const clamp = (x: number) => Math.min(1, Math.max(x, 0));

    function paint() {
      if (!img.complete || !img.naturalWidth || ready) return;
      ctx!.save();
      ctx!.setTransform(1.5, 0, 0, 1.5, -750, -195);
      ctx!.clip(new Path2D(silhouette));
      ctx!.drawImage(img, 0, 0, 836, 470.5);
      ctx!.restore();
      ready = true;
      if (layoutMeasured) move();
    }

    function select(next?: Stop) {
      if (active === next) return;
      active?.el.classList.remove("with-cidi");
      active = next;
      active?.el.classList.add("with-cidi");
    }

    function move() {
      const y = window.scrollY;
      if (!ready || paused || y <= start) {
        if (!guide.hidden) guide.hidden = true;
        cruising = false;
        guide.classList.remove("cruising");
        select();
        return;
      }
      const mobile = w <= 760;
      if (page.classList.contains("fast-water") && !picked && y > surface - h * 0.24) {
        if (!cruising) {
          cruising = true;
          select();
          guide.classList.add("cruising");
          guide.hidden = false;
          guide.style.opacity = "1";
          const lane = mobile ? w - 18 : w - Math.max(40, w * 0.045);
          guide.style.transform = `translate3d(${lane}px,${h * 0.4}px,0) rotate(-12deg) scale(${mobile ? 0.35 : 0.82})`;
        }
        return;
      }
      cruising = false;
      const center = h * 0.4;
      const line = surface - y;
      const enter = clamp((y - start) / Math.max(86, (surface - start) * 0.52));
      const edge = mobile ? w - 16 : w - Math.max(31, (w - Math.min(w * 0.84, 1120)) / 4);
      let x = edge;
      let cy = center + Math.sin(y * 0.003) * h * 0.07;
      let size = mobile ? 35 : Math.min(104, w * 0.071);
      let angle = -10 + Math.sin(y * 0.006) * 9;
      let next: Stop | undefined;
      let nearest = Infinity;
      for (const stop of stops) {
        const dist = Math.abs(stop.y - y - center);
        if (dist < nearest) {
          nearest = dist;
          next = stop;
        }
      }
      if (picked && picked.y - y > 100 && picked.y - y < h - 80) {
        next = picked;
        x = Math.min(w - 42, Math.max(42, px + (px < w / 2 ? 88 : -88)));
        cy = picked.y - y + py;
        size = mobile ? 69 : 106;
        angle = px < x ? -22 : 18;
      } else if (next) {
        const u = clamp(1 - nearest / (h * 0.26));
        const reach = u * u * (3 - 2 * u);
        const dest = next.size > 160 ? 0.55 : 0.79;
        x += (w * dest - x) * reach;
        cy += (next.y - y - cy) * Math.min(1, u * 3);
        size += (Math.min(next.size * 0.78, mobile ? 87 : 120) - size) * reach;
        angle -= reach * 13;
        if (u < 0.55) next = undefined;
      }
      if (enter < 1 && !picked) {
        const arc = Math.sin(Math.PI * enter);
        const dive = clamp(enter * 1.52);
        const blend = clamp((enter - 0.55) / 0.45);
        const rim = mobile ? w - 22 : w * 0.81;
        const ox = rim - (mobile ? 0 : w * 0.085) * arc;
        const oy = 92 + (Math.min(line + 50, h * 0.57) - 92) * dive;
        x = ox + (x - ox) * blend;
        cy = oy + (cy - oy) * blend;
        size = (mobile ? 44 : 116) * (1 - blend) + size * blend;
        angle = 45 * arc + angle * blend;
      }
      select(next);
      if (guide.hidden) guide.hidden = false;
      guide.style.opacity = String(Math.min(1, (y - start) / 36));
      guide.style.transform = `translate3d(${x}px,${cy}px,0) rotate(${angle}deg) scale(${size / 100})`;
    }

    function scroll() {
      if (guide.classList.contains("greeting")) {
        clearTimeout(timer);
        guide.classList.remove("greeting");
        picked = undefined;
      }
      // Prevent residual .cruising CSS transition from fighting direct frame-by-frame scroll updates
      if (!cruising && !page.classList.contains("fast-water") && guide.classList.contains("cruising")) {
        guide.classList.remove("cruising");
      }
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          move();
        });
      }
    }

    function settle() {
      if (cruising) move();
    }

    function arrived(e: TransitionEvent) {
      if (e.target === guide && !cruising) guide.classList.remove("cruising");
    }

    function layout() {
      w = document.documentElement.clientWidth;
      h = innerHeight;
      const bounds = img.getBoundingClientRect();
      start = Math.max(32, bounds.top + scrollY + bounds.height * 0.72 - 70);
      surface = water.getBoundingClientRect().top + scrollY + 22;
      stops = schools.map((el) => {
        const r = el.getBoundingClientRect();
        return { el, y: r.top + scrollY + r.height / 2, size: r.height };
      });
      layoutMeasured = true;
      picked = undefined;
      move();
    }

    function mode() {
      paused = reduce.matches || !!root.querySelector(".lake-toggle[data-paused=true]");
      if (layoutMeasured) move();
    }

    function meet(e: Event) {
      if (paused) return;
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      picked = stops.find((s) => s.el === e.target);
      if (!picked) return;
      px = x;
      py = (y - picked.size / 2) * 0.55;
      clearTimeout(timer);
      guide.classList.remove("cruising");
      guide.classList.add("greeting");
      move();
      timer = window.setTimeout(() => {
        picked = undefined;
        move();
        timer = window.setTimeout(() => guide.classList.remove("greeting"), 550);
      }, 1700);
    }

    const resize = new ResizeObserver(layout);
    // ResizeObserver fires once right after mount, avoiding duplicate synchronous getBoundingClientRect() thrashing
    resize.observe(root);
    resize.observe(img);
    mode();
    paint();
    img.addEventListener("load", paint);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", layout);
    reduce.addEventListener("change", mode);
    document.addEventListener("reefchange", mode);
    root.addEventListener("cidi-meet", meet);
    guide.addEventListener("transitionend", arrived);
    document.addEventListener("sea-rest", settle);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(timer);
      resize.disconnect();
      select();
      img.removeEventListener("load", paint);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", layout);
      reduce.removeEventListener("change", mode);
      document.removeEventListener("reefchange", mode);
      root.removeEventListener("cidi-meet", meet);
      guide.removeEventListener("transitionend", arrived);
      document.removeEventListener("sea-rest", settle);
    };
  }, []);

  return (
    <div className="cidi-guide" ref={ref} hidden aria-hidden="true">
      <div>
        <canvas width="330" height="345" />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
