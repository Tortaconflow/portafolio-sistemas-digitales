/** Lee el trabajo guardado y propone un siguiente paso. No califica ni certifica. */
export type CaminoStatus = "nuevo" | "en-curso" | "recorrido";
export interface CaminoStage { id: "jugar" | "comprobar" | "crear" | "aplicar"; title: string; detail: string; hash: string; status: CaminoStatus }
export interface CaminoNext { title: string; detail: string; hash: string; action: string }
export interface Camino { stages: CaminoStage[]; next: CaminoNext; started: boolean }
export type LabId = "cero" | "calle" | "fundador" | "branding";
export const LAB_HASH: Record<LabId, string> = { cero: "#lab-empezar-cero", calle: "#calle-viva", fundador: "#lab-fundador", branding: "#lab-branding" };
export const STATUS_LABEL: Record<CaminoStatus, string> = { nuevo: "Por empezar", "en-curso": "En curso", recorrido: "Recorrido" };

type Box = Record<string, unknown>;
const box = (value: unknown): Box => (value && typeof value === "object" && !Array.isArray(value) ? (value as Box) : {});
const size = (value: unknown) => (Array.isArray(value) ? value.length : 0);
const status = (done: boolean, started: boolean): CaminoStatus => (done ? "recorrido" : started ? "en-curso" : "nuevo");

export function labStatuses(state: unknown): Record<LabId, CaminoStatus> {
  const root = box(state), activities = box(root.activities), cuaderno = box(root.cuaderno);
  const cero = box(activities["empezar-cero-v2"]);
  const missions = Object.values(box(cuaderno.missions)).map(box);
  const strategy = (id: string) => {
    const lab = box(activities[id]);
    return status(size(lab.explored) > 0, Boolean(lab.selectedId || lab.reason));
  };
  return {
    cero: status(cero.finished === true || size(cero.attempts) > 0, Boolean(cero.skill)),
    calle: status(missions.some((m) => m.solved === true), missions.length > 0),
    fundador: strategy("fundador"),
    branding: strategy("branding"),
  };
}

export function readCamino(state: unknown): Camino {
  const root = box(state), activities = box(root.activities), cuaderno = box(root.cuaderno);
  const labs = labStatuses(state);
  const ids = Object.keys(labs) as LabId[];
  const openLab = ids.find((id) => labs[id] === "en-curso");
  const ia = box(activities["ia-criterio-v1"]);
  const stages: CaminoStage[] = [
    { id: "jugar", title: "Juega un reto", detail: "Decide y mira qué cambia.", hash: openLab ? LAB_HASH[openLab] : LAB_HASH.cero, status: status(ids.some((id) => labs[id] === "recorrido"), Boolean(openLab)) },
    { id: "comprobar", title: "Comprueba a la IA", detail: "Revisa una respuesta antes de usarla.", hash: "#academia", status: status(ia.finished === true, Boolean(ia.prediction) || Number(ia.step) > 0) },
    { id: "crear", title: "Guarda algo tuyo", detail: "Un plan, una ficha o un acuerdo.", hash: "#mi-espacio", status: status(size(root.evidence) > 0, Boolean(root.notes)) },
    { id: "aplicar", title: "Llévalo a tu realidad", detail: "Sigue una ruta con pasos reales.", hash: "#rutas-aprendizaje", status: status(size(cuaderno.completedSteps) > 0, size(cuaderno.readGuides) > 0) },
  ];
  const started = stages.some((stage) => stage.status !== "nuevo");
  const target = stages.find((stage) => stage.status === "en-curso") ?? stages.find((stage) => stage.status === "nuevo");
  const next: CaminoNext = target
    ? { title: target.title, detail: target.detail, hash: target.hash, action: target.status === "en-curso" ? "Continuar donde me quedé" : started ? "Dar el siguiente paso" : "Empezar aquí" }
    : { title: "Explícaselo a alguien", detail: "Comparte un trabajo y pregunta si se entiende sin tu ayuda.", hash: "#mi-espacio", action: "Elegir un trabajo" };
  return { stages, next, started };
}
