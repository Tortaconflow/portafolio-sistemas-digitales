import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AprendeCamino, ShareButton } from "./AprendeCamino.tsx";
import { labStatuses, readCamino, STATUS_LABEL } from "./aprende-camino.ts";
import { transition } from "./transitions.ts";
import { SiteFooter } from "./SiteChrome.tsx";
import { AprendeAeroHero, AprendeHeader, AprendeIcon, AprendeRaizSignature } from "./AprendeAeroHero.tsx";
import type { CuadernoState } from "./ComunidadMission.tsx";
import { COMMUNITY_ROUTES } from "./comunidad.ts";
import { TallerStoneBand } from "./ComunidadIllustrations.tsx";
import { AprendeExplore } from "./AprendeExplore.tsx";
import { AprendeResources } from "./AprendeResources.tsx";
import { APRENDE_STORAGE_KEY, createAprendeState, isAprendeState, loadAprendeState, mergeAprendeStates, previewAprendeImport, saveAprendeState, type AprendeState } from "./aprende-storage.ts";

import { JuegosCatalog } from "./juegos/JuegosCatalog.tsx";

const COMMUNITY_MISSION_IDS = ["86-me-gusta-0-pedidos", "costo-oculto-a-mano", "invisible-en-tu-colonia"] as const;

function downloadAprendeText(filename: string, text: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ScrollTargetOnMount() {
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target && !target.closest("[hidden]")) {
        target.scrollIntoView({ block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return null;
}

const CalleVivaSimulator = lazy(() => import("./ComunidadMission.tsx").then((m) => ({ default: m.CalleVivaSimulator })));
const MiCuadernoPanel = lazy(() => import("./ComunidadMission.tsx").then((m) => ({ default: m.MiCuadernoPanel })));
const AprendeNotebook = lazy(() => import("./AprendeNotebook.tsx").then((m) => ({ default: m.AprendeNotebook })));

const LazyZeroLab = lazy(async () => {
  const [{ AprendeZeroJourney }, { normalizeZeroJourney }, { AprendeZeroLab }, { normalizeZeroState }] = await Promise.all([
    import("./AprendeZeroJourney.tsx"),
    import("./aprende-zero-journey.ts"),
    import("./AprendePlayground.tsx"),
    import("./aprende-games.ts"),
  ]);
  return {
    default: ({ rawV2, rawLegacy, onChangeV2, onChangeLegacy, onSave }: {
      rawV2: unknown;
      rawLegacy: unknown;
      onChangeV2: (next: unknown) => void;
      onChangeLegacy: (next: unknown) => void;
      onSave: (title: string, text: string) => boolean | void;
    }) => (
      <>
        <AprendeZeroJourney state={normalizeZeroJourney(rawV2)} onChange={onChangeV2} onSave={onSave} />
        {rawLegacy !== undefined && (
          <details className="cero-legacy">
            <summary>Tu partida anterior</summary>
            <p>Conservamos tu recorrido y tus notas con sus reglas originales. Puedes retomarlo aquí; la nueva historia se guarda por separado.</p>
            <AprendeZeroLab state={normalizeZeroState(rawLegacy)} onChange={onChangeLegacy} onSave={onSave} />
          </details>
        )}
      </>
    ),
  };
});

const LazyStrategyLab = lazy(async () => {
  const [{ AprendeStrategy }, { normalizeStrategyState }, { FOUNDER_GROWTH_LAB, BRANDING_LAB }] = await Promise.all([
    import("./AprendePlayground.tsx"),
    import("./aprende-games.ts"),
    import("./lab-simulator.ts"),
  ]);
  return {
    default: ({ lab, raw, onChange, onSave }: {
      lab: "fundador" | "branding";
      raw: unknown;
      onChange: (next: unknown) => void;
      onSave: (title: string, text: string) => boolean | void;
    }) => {
      const scenario = lab === "fundador" ? FOUNDER_GROWTH_LAB : BRANDING_LAB;
      return <AprendeStrategy scenario={scenario} state={normalizeStrategyState(raw, scenario.decisions.map((d) => d.id))} onChange={onChange} onSave={onSave} />;
    },
  };
});

const LazyIALabSection = lazy(async () => {
  const [{ AprendeIALab }, { normalizeIAState }, { AI_CURRICULUM_MODULES }] = await Promise.all([
    import("./AprendeIALab.tsx"),
    import("./aprende-ia.ts"),
    import("./lab-simulator.ts"),
  ]);
  return {
    default: ({ raw, onChange, onSaveEvidence, onDownloadEvidence }: {
      raw: unknown;
      onChange: (next: unknown) => void;
      onSaveEvidence: (title: string, text: string) => boolean | void;
      onDownloadEvidence: (title: string, text: string) => void;
    }) => (
      <>
        <AprendeIALab state={normalizeIAState(raw)} onChange={onChange} onSaveEvidence={onSaveEvidence} onDownloadEvidence={onDownloadEvidence} />
        <details className="aprende-curriculum">
          <summary>Cómo seguirá esta especialización</summary>
          <p>La primera práctica está disponible. Los siguientes niveles son el mapa de desarrollo; todavía no son cursos completos ni una acreditación.</p>
          <ol>{AI_CURRICULUM_MODULES.map((module) => <li key={module.step}><strong>{module.title}</strong><p>{module.focus}</p></li>)}</ol>
        </details>
      </>
    ),
  };
});

const CanalesGame = lazy(() => import("./juegos/CanalesGame.tsx"));
const PeticionGame = lazy(() => import("./juegos/PeticionGame.tsx"));
const AgenteGame = lazy(() => import("./juegos/AgenteGame.tsx"));
const LupasGame = lazy(() => import("./juegos/LupasGame.tsx"));
const MareaGame = lazy(() => import("./juegos/MareaGame.tsx"));

const BarrioGame = lazy(() => import("./juegos/BarrioGame.tsx"));
const DestellosGame = lazy(() => import("./juegos/DestellosGame.tsx"));
const GAMES = { destellos: DestellosGame, barrio: BarrioGame, peticion: PeticionGame, lupas: LupasGame, canales: CanalesGame, agente: AgenteGame, marea: MareaGame };
type GameId = keyof typeof GAMES;
const GAME_IDS = Object.keys(GAMES) as GameId[];

type Space = "explorar" | "laboratorios" | "academia" | "mi-espacio";
type Lab = "calle" | "cero" | "fundador" | "branding" | GameId | null;
type Location = { space: Space; lab: Lab; resources: boolean };
const SPACES: { id: Space; label: string; detail: string }[] = [
  { id: "explorar", label: "Explorar", detail: "Encuentra una idea" },
  { id: "laboratorios", label: "Laboratorios", detail: "Aprende jugando" },
  { id: "academia", label: "Academia IA", detail: "Construye criterio" },
  { id: "mi-espacio", label: "Mi espacio", detail: "Conserva lo tuyo" },
];
function readLocation(hash: string): Location {
  const id = hash.replace(/^#/, "");
  if (["mi-espacio", "mi-cuaderno"].includes(id)) return { space: "mi-espacio", lab: null, resources: false };
  const game = GAME_IDS.find((name) => id === `juego-${name}`);
  if (game) return { space: "laboratorios", lab: game, resources: false };
  if (id === "calle-viva") return { space: "laboratorios", lab: "calle", resources: false };
  if (id === "lab-empezar-cero") return { space: "laboratorios", lab: "cero", resources: false };
  if (id === "lab-fundador") return { space: "laboratorios", lab: "fundador", resources: false };
  if (id === "lab-branding") return { space: "laboratorios", lab: "branding", resources: false };
  if (["rutas-aprendizaje", "cursos-verificados"].includes(id) || id.startsWith("recurso-") || COMMUNITY_ROUTES.some((route) => route.id === id)) return { space: "academia", lab: null, resources: true };
  if (id === "academia" || id.startsWith("ia-")) return { space: "academia", lab: null, resources: false };
  return { space: id === "laboratorios" ? "laboratorios" : "explorar", lab: null, resources: false };
}
function newId(prefix: string) { return `${prefix}-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`; }

export function ComunidadPage() {
  const [state, setState] = useState<AprendeState>(createAprendeState);
  const stateRef = useRef(state);
  // Bytes already incorporated by this tab, not a cross-tab lock.
  const knownRawRef = useRef<string | null | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [location, setLocation] = useState<Location>({ space: "explorar", lab: null, resources: false });
  const [warning, setWarning] = useState("");
  const [saved, setSaved] = useState(false);
  const [recoveryWarnings, setRecoveryWarnings] = useState<string[]>([]);

  const persist = (proposed: AprendeState, keepInMemoryOnFailure = true): ReturnType<typeof saveAprendeState> => {
    let next = proposed;
    let observedRaw: string | null | undefined;
    let incorporated = false;
    let result: ReturnType<typeof saveAprendeState>;
    try {
      observedRaw = window.localStorage.getItem(APRENDE_STORAGE_KEY);
      if (observedRaw !== null && observedRaw !== knownRawRef.current) {
        let incoming: unknown;
        try { incoming = JSON.parse(observedRaw); } catch { incoming = undefined; }
        if (isAprendeState(incoming)) {
          // Preserve another tab's work before replacing its value. Own keystrokes
          // see the same raw bytes and do not create an archive on each edit.
          next = mergeAprendeStates(next, incoming);
        } else if (!next.legacySnapshots.some((item) => item.key === APRENDE_STORAGE_KEY && item.raw === observedRaw)) {
          throw new Error("Hay un cuaderno distinto que esta versión no puede combinar. Tu sesión sigue abierta; descarga un respaldo antes de cerrar.");
        }
      }
      incorporated = true;
      result = saveAprendeState(next);
    } catch (error) {
      result = { ok: false, error: error instanceof Error ? error.message : "No se pudo comprobar el guardado del navegador. Conserva un respaldo de esta sesión." };
    }
    if (result.ok || keepInMemoryOnFailure) {
      stateRef.current = next; setState(next);
      if (incorporated) knownRawRef.current = result.ok ? JSON.stringify(next) : observedRaw;
    }
    setSaved(result.ok); setWarning(result.ok ? "" : result.error);
    return result;
  };

  useEffect(() => {
    const loaded = loadAprendeState();
    setRecoveryWarnings(loaded.warnings);
    persist(loaded.state);
    setReady(true);
    const updateLocation = () => setLocation(readLocation(window.location.hash));
    updateLocation(); window.addEventListener("hashchange", updateLocation);
    const receiveStorage = (event: StorageEvent) => {
      if (event.key !== APRENDE_STORAGE_KEY && event.key !== null) return;
      try {
        // Read the latest value: several queued events can already be stale.
        const raw = window.localStorage.getItem(APRENDE_STORAGE_KEY);
        if (raw === knownRawRef.current) return;
        if (raw === null) {
          knownRawRef.current = null;
          setSaved(false); setWarning("Se borró la copia guardada en otra pestaña. Tu trabajo sigue en esta sesión; descarga un respaldo antes de cerrar.");
          return;
        }
        const incoming: unknown = JSON.parse(raw);
        if (!isAprendeState(incoming)) throw new Error("Incompatible notebook");
        const merged = mergeAprendeStates(stateRef.current, incoming);
        stateRef.current = merged; setState(merged);
        knownRawRef.current = raw;
        setSaved(false); setWarning("Hay cambios de otra pestaña. Se reunieron con tu sesión; guarda un respaldo o continúa para conservar la combinación.");
      } catch { setSaved(false); setWarning("Llegó una versión de otra pestaña que no se pudo combinar. Tu sesión sigue abierta; descarga un respaldo."); }
    };
    window.addEventListener("storage", receiveStorage);
    return () => { window.removeEventListener("hashchange", updateLocation); window.removeEventListener("storage", receiveStorage); };
  }, []);

  useEffect(() => {
    if (!ready || !window.location.hash) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target && !target.closest("[hidden]")) target.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [ready, location]);

  const update = (updater: (prev: AprendeState) => AprendeState): boolean => {
    const next = updater(stateRef.current);
    return persist(next).ok;
  };
  const navigate = (hash: string) => {
    const destination = readLocation(hash);
    if (destination.space !== location.space || destination.lab !== location.lab)
      transition("cambio-espacio", () => flushSync(() => setLocation(destination)));
    else setLocation(destination);
    if (window.location.hash !== hash) window.location.hash = hash;
    else window.requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" }));
  };
  const setActivity = (id: string, value: unknown) => update((prev) => ({ ...prev, activities: { ...prev.activities, [id]: value } }));
  const saveEvidence = (activityId: string, title: string, text: string): boolean => update((prev) => ({ ...prev, evidence: [...prev.evidence, { id: newId("trabajo"), activityId, title, text, createdAt: new Date().toISOString() }] }));
  const updateCuaderno = (updater: (prev: CuadernoState) => CuadernoState) => { update((prev) => ({ ...prev, cuaderno: updater(prev.cuaderno) })); };
  const resetCuaderno = () => update((prev) => ({ ...prev, activityArchives: [...prev.activityArchives, { id: newId("cuaderno"), activityId: "calle-viva", data: prev.cuaderno, source: "Reinicio solicitado; versión anterior conservada", archivedAt: new Date().toISOString() }], cuaderno: { ...createAprendeState().cuaderno, missions: {}, readGuides: [], completedSteps: [] } }));
  const acceptImport = (text: string) => {
    const candidate = previewAprendeImport(text, stateRef.current);
    if (!candidate.ok) return { ok: false, error: candidate.error };
    return persist(candidate.state, false);
  };
  const solved = COMMUNITY_MISSION_IDS.filter((id) => state.cuaderno.missions[id]?.solved).length;
  const isHidden = (space: Space) => ready && location.space !== space;
  const camino = readCamino(state);
  const labStatus = labStatuses(state);
  const labs = [
    { id: "cero" as const, hash: "#lab-empezar-cero", kind: "3 turnos · Tu historia cambia", title: "Empezar desde cero", description: "Intercambia, conversa o pon un límite. Cada decisión abre un recorrido distinto.", tone: "sage" },
    { id: "calle" as const, hash: "#calle-viva", kind: "3 negocios · Decisiones y práctica", title: "La Calle Viva", description: "Entra a un taller, una cocina o una tienda. Observa qué cambia con tus decisiones.", tone: "yellow" },
    { id: "fundador" as const, hash: "#lab-fundador", kind: "Estrategia · Caso ficticio", title: "El laboratorio del fundador", description: "Haz crecer CÍDIKS entre proyectos, tiempo y educación abierta.", tone: "lavender" },
    { id: "branding" as const, hash: "#lab-branding", kind: "Identidad · Caso ficticio", title: "Una marca que se entiende", description: "Conecta lo que prometes, lo que muestras y la evidencia que tienes.", tone: "terracotta" },
  ];
  return <div className="taller-shell aprende-app" data-ready={ready} data-jugando={ready && location.lab !== null} onClick={(event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const anchor = (event.target as Element).closest?.("a[href^='#']");
    const href = anchor?.getAttribute("href");
    if (href && href !== "#main" && href !== "#") { event.preventDefault(); navigate(href); }
  }}>
    <AprendeHeader />
    <main id="main" className="aprende-main">
      <AprendeAeroHero hidden={isHidden("explorar")} />
      {ready && location.space !== "explorar" && <div className="container aprende-compact-intro"><p className="aprende-kicker">CÍDIKS · Laboratorio abierto</p><h1>{SPACES.find((s) => s.id === location.space)?.label}</h1></div>}
      <div className="aprende-space-bar"><div className="container"><nav aria-label="Espacios de aprendizaje" className="aprende-space-nav">{SPACES.map((item) => <a key={item.id} href={`#${item.id}`} aria-current={location.space === item.id ? "page" : undefined}><AprendeIcon kind={item.id === "explorar" ? "compass" : item.id === "laboratorios" ? "play" : item.id === "academia" ? "spark" : "notebook"} /><span className="aprende-space-name"><strong>{item.label}</strong><span>{item.detail}</span></span></a>)}</nav><p className="taller-pulse"><span>{state.evidence.length} {state.evidence.length === 1 ? "trabajo propio" : "trabajos propios"}</span><span>{solved}/3 en La Calle Viva · {state.cuaderno.readGuides.length}/10 guías · {state.cuaderno.completedSteps.length}/15 pasos</span><span>{ready ? saved ? "Guardado en este navegador" : "Sesión sin guardar" : "Preparando tu espacio…"}</span></p></div></div>
      <div className="container aprende-notices">{warning && <p className="aprende-warning" role="status">{warning} <a href="#mi-espacio">Abrir respaldos</a></p>}{recoveryWarnings.length > 0 && <details><summary>Información sobre el progreso recuperado</summary>{recoveryWarnings.map((text, i) => <p key={i}>{text}</p>)}</details>}<noscript><p>Las guías y los cursos se pueden consultar aquí. Activa JavaScript para jugar, escribir y guardar tu práctica.</p></noscript></div>
      <div id="explorar" className="container aprende-space" hidden={isHidden("explorar")}><AprendeCamino camino={camino} /><JuegosCatalog place="explorar" statuses={labStatus} activities={state.activities} /><AprendeExplore saved={state.savedCardIds} onToggleSave={(id) => update((prev) => ({ ...prev, savedCardIds: prev.savedCardIds.includes(id) ? prev.savedCardIds.filter((item) => item !== id) : [...prev.savedCardIds, id] }))} onOpen={navigate} /></div>
      <section id="laboratorios" className="container aprende-space" hidden={isHidden("laboratorios")} aria-labelledby="laboratorios-heading"><div className="aprende-section-heading"><div><p className="aprende-kicker">Laboratorios</p><h2 id="laboratorios-heading">Aquí se aprende probando</h2></div><p>Elige un reto. Observa las consecuencias y vuelve a intentarlo con otra estrategia.</p></div>
        {(!ready || location.lab === null) && <><JuegosCatalog place="labs" statuses={labStatus} activities={state.activities} /><h3 className="juegos-otros">Historias y casos</h3></>}
        <div className="aprende-lab-catalog" hidden={ready && location.lab !== null}>{labs.map((lab) => <a href={lab.hash} className={`aprende-lab-card aprende-idea--${lab.tone}`} key={lab.hash}><span className="aprende-kicker">{lab.kind}</span><h3>{lab.title}</h3><p>{lab.description}</p><span className="aprende-lab-status" data-status={labStatus[lab.id]}>{STATUS_LABEL[labStatus[lab.id]]}</span><span className="aprende-lab-cta">{labStatus[lab.id] === "en-curso" ? "Continuar" : labStatus[lab.id] === "recorrido" ? "Probar otra estrategia" : "Entrar al laboratorio"}</span></a>)}</div>
        {ready && location.lab && <a href="#laboratorios" className="aprende-back-link">Elegir otro laboratorio</a>}
        {GAME_IDS.map((game) => {
          const Game = GAMES[game];
          return <div id={`juego-${game}`} key={game} hidden={location.lab !== game}>{ready && location.lab === game && <Suspense fallback={<p role="status" className="juego-cargando">Preparando el juego…</p>}><Game value={state.activities[`juego-${game}`]} onChange={(next) => setActivity(`juego-${game}`, next)} onSave={(title, text) => saveEvidence(`juego-${game}`, title, text)} /><ScrollTargetOnMount /></Suspense>}</div>;
        })}
        <div id="lab-empezar-cero" hidden={ready && location.lab !== "cero"}>
          {ready && location.lab === "cero" && <Suspense fallback={<p role="status" className="juego-cargando">Preparando el laboratorio…</p>}><LazyZeroLab rawV2={state.activities["empezar-cero-v2"]} rawLegacy={state.activities["empezar-cero"]} onChangeV2={(next) => setActivity("empezar-cero-v2", next)} onChangeLegacy={(next) => setActivity("empezar-cero", next)} onSave={(title, text) => saveEvidence("empezar-cero", title, text)} /><ScrollTargetOnMount /></Suspense>}
        </div>
        <div id="calle-viva" hidden={ready && location.lab !== "calle"}><h2>La Calle Viva: pon a prueba tu criterio</h2><p className="aprende-case-label">Tres casos ficticios con consecuencias ilustrativas. Conservamos las prácticas que ya hiciste.</p>{ready && location.lab === "calle" && <Suspense fallback={<p role="status" className="juego-cargando">Preparando La Calle Viva…</p>}><CalleVivaSimulator cuaderno={state.cuaderno} onUpdateCuaderno={updateCuaderno} /><ScrollTargetOnMount /></Suspense>}</div>
        <div id="lab-fundador" hidden={ready && location.lab !== "fundador"}>{ready && location.lab === "fundador" && <Suspense fallback={<p role="status" className="juego-cargando">Preparando el laboratorio…</p>}><LazyStrategyLab lab="fundador" raw={state.activities["fundador"]} onChange={(next) => setActivity("fundador", next)} onSave={(title, text) => saveEvidence("fundador", title, text)} /><ScrollTargetOnMount /></Suspense>}</div>
        <div id="lab-branding" hidden={ready && location.lab !== "branding"}>{ready && location.lab === "branding" && <Suspense fallback={<p role="status" className="juego-cargando">Preparando el laboratorio…</p>}><LazyStrategyLab lab="branding" raw={state.activities["branding"]} onChange={(next) => setActivity("branding", next)} onSave={(title, text) => saveEvidence("branding", title, text)} /><ScrollTargetOnMount /></Suspense>}</div>
      </section>
      <section id="academia" className="container aprende-space" hidden={isHidden("academia")} aria-labelledby="academia-heading"><div className="aprende-section-heading"><div><p className="aprende-kicker">Academia IA</p><h2 id="academia-heading">Usar IA también es aprender a decidir.</h2></div><p>Empieza por verificar una respuesta. Después aplica el criterio a un caso distinto.</p></div><nav className="aprende-subnav" aria-label="Dentro de Academia"><a href="#academia" aria-current={!location.resources ? "page" : undefined}>IA con criterio</a><a href="#rutas-aprendizaje" aria-current={location.resources ? "page" : undefined}>Rutas y cursos gratuitos</a></nav>
        <div hidden={ready && location.resources}>{ready && location.space === "academia" && !location.resources && <Suspense fallback={<p role="status" className="juego-cargando">Preparando la práctica de IA…</p>}><LazyIALabSection raw={state.activities["ia-criterio-v1"]} onChange={(next) => setActivity("ia-criterio-v1", next)} onSaveEvidence={(title, text) => saveEvidence("ia-criterio-v1", title, text)} onDownloadEvidence={(title, text) => downloadAprendeText("cidiks-ficha-ia.txt", `${title}\n\n${text}`)} /><ScrollTargetOnMount /></Suspense>}<JuegosCatalog place="academia" statuses={labStatus} activities={state.activities} /></div>
        <div hidden={ready && !location.resources}><AprendeResources cuaderno={state.cuaderno} updateCuaderno={updateCuaderno} /></div>
      </section>
      <div id="mi-espacio" className="container aprende-space" hidden={isHidden("mi-espacio")}>
        {ready && location.space === "mi-espacio" && <Suspense fallback={<p role="status" className="juego-cargando">Preparando tu espacio…</p>}><AprendeNotebook state={state} onUpdate={update} onSaveEvidence={(title, text) => saveEvidence("trabajo-libre", title, text)} onImport={acceptImport} onNavigate={navigate} /><ScrollTargetOnMount /></Suspense>}
        <div id="mi-cuaderno" className="aprende-section"><h3>Mi Cuaderno de Taller</h3><p>Conserva las rutas, lecturas y pasos que ya habías marcado en La Calle Viva.</p>{ready && location.space === "mi-espacio" && <Suspense fallback={<p role="status">Preparando tu cuaderno…</p>}><MiCuadernoPanel cuaderno={state.cuaderno} onUpdateCuaderno={updateCuaderno} onResetCuaderno={resetCuaderno} /><ScrollTargetOnMount /></Suspense>}</div>
      </div>
      <section className="container aprende-community-close"><div><p className="aprende-kicker">Conocimiento que circula</p><h2>Lo que aprendes puede ayudar a alguien más.</h2><p>Comparte una idea, ofrece un intercambio justo o explica lo que descubriste. Participar no te obliga a comprar ni a entregar tus datos.</p><div className="aprende-actions"><ShareButton label="Invitar a alguien a un reto" title="Un reto para pensar juntos" text="Tienes $0 y diez horas. ¿Qué harías? Prueba este reto gratuito y cuéntame qué decidiste." hash="#lab-empezar-cero" /><a href="/conocimiento/">Visitar la Sala de Lectura <span aria-hidden="true">↗</span></a></div></div><AprendeRaizSignature /></section><TallerStoneBand />
    </main><SiteFooter />
  </div>;
}
