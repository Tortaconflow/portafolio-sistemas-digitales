import {useEffect,useRef} from 'react';
import {silhouette} from './lake';

type Stop={el:HTMLElement;y:number;size:number};
export function CidiGuide(){
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const guide=ref.current!;
    const root=guide.closest('.raiz')!;
    const page=root.closest("#root")!;
    const img=root.querySelector<HTMLImageElement>('img.aero-lake')!;
    const water=root.querySelector<HTMLElement>('.waterline')!;
    const ctx=guide.querySelector('canvas')!.getContext('2d');
    if(!ctx)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const schools=Array.from(root.querySelectorAll<HTMLElement>('.shoal'));
    let ready=false,paused=false,stops:Stop[]=[],surface=0,start=0,w=0,h=0;
    let picked:Stop|undefined,px=0,py=0,timer=0;
    let active:Stop|undefined,cruising=false;
    const clamp=(x:number)=>Math.min(1,Math.max(x,0));
    function paint(){
      if(!img.complete||!img.naturalWidth)return;
      // The same silhouette and source as the lake. No second request or pixel readback.
      ctx!.save();
      ctx!.setTransform(1.5,0,0,1.5,-750,-195);
      ctx!.clip(new Path2D(silhouette));
      ctx!.drawImage(img,0,0,836,470.5);
      ctx!.restore();
      ready=true;move();
    }
    function select(next?:Stop){
      if(active===next)return;
      active?.el.classList.remove('with-cidi');
      active=next;
      active?.el.classList.add('with-cidi');
    }
    function move(){
      const y=window.scrollY;
      if(!ready||paused||y<=start){
        if(!guide.hidden)guide.hidden=true;
        cruising=false;guide.classList.remove('cruising');select();return;
      }
      const mobile=w<=760;
      // Fast swipes cross several schools at once. Hold the right lane until the gesture settles.
      if(page.classList.contains('fast-water') && !picked && y>surface-h*.24){
        if(!cruising){
          cruising=true; select();
          guide.classList.add('cruising');
          guide.hidden=false;
          guide.style.opacity='1';
          const lane=mobile?w-18:w-Math.max(40,w*.045);
          guide.style.transform='translate3d('+lane+'px,'+h*.4+'px,0) rotate(-12deg) scale('+(mobile?.35:.82)+')';
        }
        return;
      }
      cruising=false;
      const center=h*.4;
      const line=surface-y;
      const enter=clamp((y-start)/Math.max(86,(surface-start)*.52));
      const edge=mobile?w-16:w-Math.max(31,(w-Math.min(w*.84,1120))/4);
      let x=edge,cy=center+Math.sin(y*.003)*h*.07;
      let size=mobile?35:Math.min(104,w*.071);
      let angle=-10+Math.sin(y*.006)*9;
      let next:Stop|undefined;
      let nearest=Infinity;
      for(const stop of stops){
        const dist=Math.abs(stop.y-y-center);
        if(dist<nearest){nearest=dist;next=stop}
      }
      if(picked && picked.y-y>100 && picked.y-y<h-80){
        next=picked;
        x=Math.min(w-42,Math.max(42,px+(px<w/2?88:-88)));
        cy=picked.y-y+py;
        size=mobile?69:106;angle=px<x?-22:18;
      }else if(next){
        const u=clamp(1-nearest/(h*.26));
        const reach=u*u*(3-2*u);
        const dest=next.size>160?.55:.79;
        x+=(w*dest-x)*reach;
        cy+=(next.y-y-cy)*Math.min(1,u*3);
        size+=(Math.min(next.size*.78,mobile?87:120)-size)*reach;
        angle-=reach*13;
        if(u<.55)next=undefined;
      }
      if(enter<1 && !picked){
        // Enter from the header as the character leaves the original lake.
        const arc=Math.sin(Math.PI*enter);
        const dive=clamp(enter*1.52);
        const blend=clamp((enter-.55)/.45);
        const rim=mobile?w-22:w*.81;
        const ox=rim-(mobile?0:w*.085)*arc;
        const oy=92+(Math.min(line+50,h*.57)-92)*dive;
        x=ox+(x-ox)*blend;
        cy=oy+(cy-oy)*blend;
        size=(mobile?44:116)*(1-blend)+size*blend;
        angle=45*arc+angle*blend;
      }
      select(next);
      if(guide.hidden)guide.hidden=false;
      guide.style.opacity=String(Math.min(1,(y-start)/36));
      guide.style.transform='translate3d('+x+'px,'+cy+'px,0) rotate('+angle+'deg) scale('+size/100+')';
    }
    function scroll(){
      if(guide.classList.contains('greeting')){
        clearTimeout(timer);guide.classList.remove('greeting');picked=undefined;
      }
      move();
    }
    function settle(){
      if(cruising)move();
    }
    function arrived(e:TransitionEvent){
      if(e.target===guide && !cruising)guide.classList.remove('cruising');
    }
    function layout(){
      w=document.documentElement.clientWidth;h=innerHeight;
      const bounds=img.getBoundingClientRect();
      start=Math.max(32,bounds.top+scrollY+bounds.height*.72-70);
      surface=water.getBoundingClientRect().top+scrollY+22;
      stops=schools.map(el=>{
        const r=el.getBoundingClientRect();
        return {el,y:r.top+scrollY+r.height/2,size:r.height};
      });
      picked=undefined;move();
    }
    function mode(){
      paused=reduce.matches||!!root.querySelector('.lake-toggle[data-paused=true]');
      move();
    }
    function meet(e:Event){
      if(paused)return;
      const {x,y}= (e as CustomEvent<{x:number;y:number}>).detail;
      picked=stops.find(s=>s.el===e.target);
      if(!picked)return;
      px=x;py=(y-picked.size/2)*.55;
      clearTimeout(timer);guide.classList.add('greeting');move();
      timer=window.setTimeout(()=>{
        picked=undefined;move();
        timer=window.setTimeout(()=>guide.classList.remove('greeting'),550);
      },1700);
    }
    const resize=new ResizeObserver(layout);
    resize.observe(root);resize.observe(img);
    layout();mode();paint();
    img.addEventListener('load',paint);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',layout);
    reduce.addEventListener('change',mode);
    document.addEventListener('reefchange',mode);
    root.addEventListener('cidi-meet',meet);
    guide.addEventListener('transitionend',arrived);
    document.addEventListener('sea-rest',settle);
    return ()=>{
      clearTimeout(timer);resize.disconnect();select();
      img.removeEventListener('load',paint);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('resize',layout);
      reduce.removeEventListener('change',mode);
      document.removeEventListener('reefchange',mode);
      root.removeEventListener('cidi-meet',meet);
      guide.removeEventListener('transitionend',arrived);
      document.removeEventListener('sea-rest',settle);
    };
  },[]);
  return <div className="cidi-guide" ref={ref} hidden aria-hidden="true">
    <div><canvas width="330" height="345"/><i/><i/><i/></div>
  </div>;
}
