import { useEffect, useRef, useState } from "react";
import { buildLake } from "./lake";

export function LakeSources() {
  return <>
    <source type="image/avif" sizes="(max-width: 760px) 450px, 1672px"
      srcSet="/brand/agua/cidi-sm.avif 900w, /brand/agua/cidi.avif 1672w" />
  </>;
}

export function AeroLake({alt}:{alt:string}) {
  const photo=useRef<HTMLImageElement>(null);
  const lake=useRef<HTMLDivElement>(null);
  const [paused,setPaused]=useState(false);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const img=photo.current!, stage=lake.current!;
    const hero=img.closest(".raiz-hero");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let built=false;
    function layout(){
      if(!img.complete || !img.naturalWidth || reduced.matches)return;
      const {width,height}=img.getBoundingClientRect();
      if(!width||!height)return;
      const ratio=Math.max(width/836,height/470.5);
      const [x,y]=getComputedStyle(img).objectPosition.split(" ").map(v=>parseFloat(v)/100);
      Object.assign(stage.style,{width:836*ratio+"px",height:470.5*ratio+"px",
        left:(width-836*ratio)*x+"px",top:(height-470.5*ratio)*y+"px"});
      if(built)return;
      buildLake(img,stage,width<=760?1:2);
      built=true;
      setReady(true);
    }
    function hello(e:Event){
      if(reduced.matches||stage.dataset.paused==="true"||(e.target as Element).closest("a,button"))return;
      stage.classList.remove("hello");
      void stage.offsetWidth;
      stage.classList.add("hello");
    }
    const resize=new ResizeObserver(layout);
    const observer=new IntersectionObserver(([entry])=>{
      stage.classList.toggle("out-of-view",!entry.isIntersecting);
    });
    resize.observe(img);observer.observe(img);
    hero?.addEventListener("click",hello);
    img.addEventListener("load",layout);
    reduced.addEventListener("change",layout);
    layout();
    return ()=>{
      observer.disconnect();resize.disconnect();
      hero?.removeEventListener("click",hello);
      img.removeEventListener("load",layout);
      reduced.removeEventListener("change",layout);
      stage.replaceChildren();
    };
  },[]);
  useEffect(()=>{document.dispatchEvent(new Event("reefchange"))},[paused]);
  return <>
    <picture className="lake-picture"><LakeSources />
    <img ref={photo} className="aero-lake" src="/aprende/cidi-aero-hero-v2.webp"
      alt={alt} width="1672" height="941" fetchPriority="high" /></picture>
    <div className="lake-window" aria-hidden="true"><div ref={lake} className="lake-stage" data-paused={paused}/></div>
    {ready && <button type="button" className="lake-toggle" data-paused={paused}
      aria-label={paused?"Reanudar animación":"Pausar animación"} onClick={()=>setPaused(!paused)}>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        <path d={paused?"M4 2L16 9L4 16Z":"M4 3H8V15H4ZM10 3H14V15H10Z"}/>
      </svg>
    </button>}
  </>;
}
