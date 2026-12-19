import {memo} from "react";
import { useEffect, useRef } from "react";

import {stamp,lights} from "./reef";
import {Reeds} from "./Shoal";

function DiveView({home}: {home:boolean}) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current!;
    const hero = home ? document.querySelector(".raiz-hero") : null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const marker = el.querySelector(".dive-marker")!;
    const bed = el.querySelector(".dive-bed")!;
    function layout(){
      const start = hero ? hero.getBoundingClientRect().bottom + scrollY : 0;
      el.style.top = Math.max(0,start - 38) + "px";
    }
    layout();
    const resize = new ResizeObserver(layout);
    if (hero) resize.observe(hero);
    // Two boundaries replace the scroll loop and trigger just one crossfade.
    const load = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting || entry.boundingClientRect.top<0){
        el.classList.add("dive-ready");
        load.disconnect();
      }
    });
    // Avoid blending two viewport-sized textures during a fast swipe.
    let deep=false, idle=0, last=0, lastY=scrollY;
    const page=el.parentElement!;
    function settle(){
      idle=0;
      page.classList.remove('fast-water');
      el.classList.toggle('deep',deep);
      document.dispatchEvent(new Event('sea-rest'));
    }
    let quietAt=0;
    function checkRest(){
      const remaining=quietAt-performance.now();
      if(remaining>1)idle=window.setTimeout(checkRest,remaining);
      else settle();
    }
    function scroll(){
      const now=performance.now(),y=scrollY;
      // A jump back to the hero must clear depth and the old swipe together.
      if(home && y<=1){
        clearTimeout(idle);
        el.classList.add("surface-reset");
        deep=false;
        settle();
      }else if(Math.abs(y-lastY)>Math.min(48,Math.max(18,(now-last)*.68)) || (idle && now-last<80)){
        if(!idle)page.classList.add('fast-water');
        quietAt=now+210;
        if(!idle)idle=window.setTimeout(checkRest,210);
      }
      if(y>1 && lastY<=1)el.classList.remove("surface-reset");
      last=now;lastY=y;
    }
    window.addEventListener('scroll',scroll,{passive:true});
    const depth = new IntersectionObserver(([entry])=>{
      deep=entry.isIntersecting || entry.boundingClientRect.top<0;
      if(!idle)settle();
    });
    load.observe(marker);
    depth.observe(bed);
    if(!home || reduce.matches)el.classList.add("dive-ready");
    return ()=>{
      window.removeEventListener('scroll',scroll);
      clearTimeout(idle);page.classList.remove('fast-water');
      resize.disconnect();load.disconnect();depth.disconnect();
    };
  },[home]);

  return <div className="dive" ref={scene} aria-hidden="true">
    <div className="dive-marker" /><div className="dive-bed" />
    <div className="dive-scene">
      <div className="dive-shallows" />
      <div className="dive-garden" />
      {[0,1].map(i=><div className="shore" key={i}>
        <Reeds side={i}/>
        <span ref={lights} className="plankton"/>
        <span className="scout fish-tile" ref={c=>stamp(c,1+i)}/>
      </div>)}
      <div className="dive-air">
        {Array.from({length:8},(_,i)=>
          <i key={i} style={{left: (i*39)%99+"%",top: (i*29%103)+"%",
            width: (6+i*11%24)+"px",animationDelay: -i*1.83+"s"}} />)}
      </div>
    </div>
  </div>;
}

export function Waterline(){
  return <svg className="waterline" aria-hidden="true" viewBox="0 0 1440 110" preserveAspectRatio="none">
    <defs>
      <linearGradient id="aqua-rim" x2="0" y2="1">
        <stop stopColor="#fff"/><stop offset=".1" stopColor="#88faff"/>
        <stop offset=".26" stopColor="#008dc2" stopOpacity=".84"/>
        <stop offset=".46" stopColor="#45ebff" stopOpacity=".56"/>
        <stop offset="1" stopColor="#02b8ff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <path fill="url(#aqua-rim)" d="M0 25 Q156 5 364 33 T801 24 T1200 28 Q1320 48 1440 20 V110 H0Z"/>
    <path fill="none" stroke="white" strokeWidth="3" d="M0 25 Q156 5 364 33 T801 24 T1200 28 Q1320 48 1440 20"/>
    <path fill="none" stroke="#c3ffff" strokeWidth="2" d="M0 40 Q156 5 364 39 T801 36 T1200 39 Q1320 48 1440 25"/>
  </svg>
}

export const Dive = memo(DiveView);
