import { useEffect, useRef, useState, type ReactNode } from "react";
import { RaizLandscape } from "./RaizLandscape.tsx";

type IconKind = "play" | "spark" | "notebook" | "compass" | "arrow" | "leaf";
export function AprendeIcon({ kind }: { kind: IconKind }) {
  const paths: Record<IconKind, ReactNode> = {
    play: <><path d="M8 8h8a4 4 0 0 1 4 3l1 6a2 2 0 0 1-3.3 1.8L15 17H9l-2.7 1.8A2 2 0 0 1 3 17l1-6a4 4 0 0 1 4-3Z" /><path d="M7 12h4m-2-2v4m7-3h.01M18 14h.01" /></>,
    spark: <><path d="m12 3 2.8 6.2L21 12l-6.2 2.8L12 21l-2.8-6.2L3 12l6.2-2.8L12 3Z" /></>,
    notebook: <><rect x="6" y="3" width="14" height="18" rx="2" /><path d="M3 7h5M3 12h5M3 17h5m4-9h4m-4 4h4" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m16 8-2 6-6 2 2-6 6-2Z" /></>,
    arrow: <><path d="M4 12h16m-6-6 6 6-6 6" /></>,
    leaf: <><path d="M19 4C9 2 3 7 5 14c3 8 16 4 14-10Z" /><path d="m4 21 10-11" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="aprende-icon">{paths[kind]}</svg>;
}

/** Keeps the five institutional destinations; the compact menu belongs only to Aprende. */
export function AprendeHeader() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return <><a className="skip-link" href="#main">Ir al contenido</a><header className="aprende-aero-header"><div className="container">
    <a href="/#inicio" className="aprende-aero-brand" aria-label="CÍDIKS un mundo para aprender · Inicio"><img src="/brand/symbol/cidiks-symbol-color.svg" width="40" height="40" alt="" /><span><img src="/brand/wordmark/cidiks-wordmark.svg" width="104" height="32" alt="CÍDIKS" /><small>un mundo para aprender</small></span></a>
    <button className="aprende-menu-toggle" type="button" aria-expanded={open} aria-controls="aprende-institutional-nav" aria-label={open ? "Cerrar navegación" : "Abrir navegación"} ref={toggle} onClick={() => setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={open ? "m6 6 12 12M6 18 18 6" : "M4 7h16M4 12h16M4 17h16"} /></svg></button>
    <nav id="aprende-institutional-nav" aria-label="Principal" data-open={open} onClick={() => setOpen(false)}><a href="/comunidad/" aria-current="page">Comunidad</a><a href="/conocimiento/">Conocimiento</a><a href="/asesor-ia/">Diagnóstico</a><a href="/#casos">Proyectos</a><a href="/#contacto" className="aprende-institutional-cta">Quiero un diagnóstico <span aria-hidden="true">↗</span></a></nav>
  </div></header></>;
}

export function AprendeAeroHero({ hidden }: { hidden: boolean }) {
  return <section className="aprende-hero aprende-aero-hero" hidden={hidden} aria-labelledby="aprende-title">
    <div className="aprende-aero-world">
      <img className="aprende-aero-scenery" src="/aprende/cidi-aero-hero-v2.webp" width="1672" height="941" alt="Cidi, una gotita de agua turquesa con dos hojas verdes, saluda junto a un lago luminoso, colinas y un taller de cristal." fetchPriority="high" decoding="async" />
      <div className="aprende-aero-wash" aria-hidden="true" />
      <div className="container aprende-aero-layout">
        <div className="aprende-aero-copy"><p className="aprende-kicker"><AprendeIcon kind="spark" />La curiosidad nos conecta</p><h1 id="aprende-title">Las grandes ideas empiezan <em>jugando.</em></h1><p className="aprende-aero-description">Un mundo para probar ideas, aprender IA y hacer algo propio. Tu siguiente paso puede empezar con curiosidad.</p><div className="aprende-actions"><a className="aprende-btn" href="#lab-empezar-cero"><AprendeIcon kind="play" />Jugar mi primer reto</a><a className="aprende-btn aprende-btn--secondary" href="#academia">Aprender IA con criterio<AprendeIcon kind="arrow" /></a></div><p className="aprende-aero-promise"><AprendeIcon kind="leaf" />Gratis · A tu ritmo · Sin registro</p></div>
        <div className="aprende-cidi-welcome"><p>¡Hola! Soy <strong>Cidi.</strong><span>¿Qué descubrimos hoy?</span></p><span className="aprende-cidi-caption">Tu compañía en CÍDIKS</span></div>
      </div>
    </div>
    <div className="container aprende-launchpad" aria-label="Ideas para empezar">
      <a href="#lab-empezar-cero" className="aprende-launch-card aprende-launch-card--lime"><span className="aprende-launch-icon"><AprendeIcon kind="play" /></span><span><small>Aprende jugando</small><strong>$0. Diez horas. Una posibilidad.</strong><span>¿Qué harías con lo que ya sabes?</span><b>Probar el reto <AprendeIcon kind="arrow" /></b></span></a>
      <a href="#academia" className="aprende-launch-card aprende-launch-card--sky"><span className="aprende-launch-icon"><AprendeIcon kind="spark" /></span><span><small>IA con criterio</small><strong>La mejor herramienta eres tú.</strong><span>Practica cómo comprobar lo que dice la IA.</span><b>Abrir la primera práctica <AprendeIcon kind="arrow" /></b></span></a>
      <a href="#mi-espacio" className="aprende-launch-card aprende-launch-card--pearl"><span className="aprende-launch-icon"><AprendeIcon kind="notebook" /></span><span><small>Hecho por ti</small><strong>Un lugar para tus ideas.</strong><span>Guarda lo que pruebas y sigue construyendo.</span><b>Entrar a Mi espacio <AprendeIcon kind="arrow" /></b></span></a>
    </div>
    <div className="container aprende-how"><details><summary>¿Cómo se aprende aquí?</summary><ol><li><strong>Prueba.</strong> Elige un caso y toma una decisión.</li><li><strong>Descubre.</strong> Observa qué cambia y por qué.</li><li><strong>Hazlo tuyo.</strong> Prueba otra estrategia y guarda una idea que puedas aplicar.</li></ol><p>Cidi da la bienvenida a este mundo. Las prácticas funcionan sin un chat de IA y puedes volver a intentarlas a tu ritmo.</p></details><span>Pequeñas decisiones. Grandes descubrimientos.</span></div>
  </section>;
}

export function AprendeRaizSignature() {
  return <div className="aprende-raiz-signature"><RaizLandscape /><span>El futuro tiene raíces.</span></div>;
}
