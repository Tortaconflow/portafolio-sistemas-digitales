import type { CuadernoState } from "./ComunidadMission.tsx";

/** One new key; historical applications keep ownership of their original keys. */
export const APRENDE_STORAGE_KEY = "cidiks_aprende_integrado_v1";
export const APRENDE_BACKUP_FORMAT = "cidiks-aprende-backup";
export const MAX_BACKUP_BYTES = 2_000_000;
export const LEGACY_APRENDE_KEYS = [
  "cidiks_cuaderno_taller_v2",
  "cidiks_mi_espacio_v1",
  "cidiks_aprende_progress_v1",
  "cidiks-aprende-v1",
  "cidiks-laboratorio-v1",
] as const;

export interface ArchivedNote {
  id: string;
  title: string;
  text: string;
  source: string;
  createdAt: string;
}

export interface LearningEvidence {
  id: string;
  activityId: string;
  title: string;
  text: string;
  createdAt: string;
}

export interface ActivityArchive {
  id: string;
  activityId: string;
  data: unknown;
  source: string;
  archivedAt: string;
}

export interface LegacySnapshot {
  key: string;
  raw: string;
  capturedAt: string;
}

export interface SavedLearningResource {
  id: string;
  title: string;
  institution: string;
}

export interface AprendeState {
  version: 1;
  savedCardIds: string[];
  savedResources: SavedLearningResource[];
  notes: string;
  archivedNotes: ArchivedNote[];
  completedLabs: string[];
  evidence: LearningEvidence[];
  /** Each activity validates its own gameplay state when it reads this JSON. */
  activities: Record<string, unknown>;
  activityArchives: ActivityArchive[];
  cuaderno: CuadernoState;
  /** Exact historical bytes, including malformed JSON, for recovery/export. */
  legacySnapshots: LegacySnapshot[];
}

export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface LoadAprendeResult {
  state: AprendeState;
  warnings: string[];
  storageAvailable: boolean;
}

export interface ImportSummary {
  savedCards: number;
  savedResources: number;
  notes: number;
  evidence: number;
  activities: number;
  archivedActivities: number;
  snapshots: number;
  source: "integrado" | "mi-espacio" | "aprende-historico" | "laboratorio-historico" | "cuaderno";
}

export type AprendeImportPreview =
  | { ok: true; state: AprendeState; summary: ImportSummary; warnings: string[] }
  | { ok: false; error: string };

const MAX_ITEMS = 1_000;
const MAX_TEXT = 100_000;
const MAX_RAW_BYTES = 512_000;
const DANGEROUS_KEYS = new Set(["__proto__", "prototype", "constructor"]);
const ROUTES = new Set(["empezar-a-vender", "organizar-mi-negocio", "mejorar-mi-presencia-digital"]);
const STATE_FIELDS = new Set([
  "version", "savedCardIds", "savedResources", "notes", "archivedNotes", "completedLabs", "evidence",
  "activities", "activityArchives", "cuaderno", "legacySnapshots",
]);

const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const short = (value: unknown, max = 240): value is string => typeof value === "string" && value.length <= max;
const identifier = (value: unknown): value is string => short(value, 180) && value.length > 0 && !DANGEROUS_KEYS.has(value);
const date = (value: unknown): value is string => short(value, 64) && Number.isFinite(Date.parse(value));
const list = <T>(value: unknown, test: (entry: unknown) => entry is T): value is T[] =>
  Array.isArray(value) && value.length <= MAX_ITEMS && value.every(test);
const ids = (value: unknown): value is string[] => list(value, identifier);
const bytes = (value: string) => new TextEncoder().encode(value).byteLength;
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
const nowIso = () => new Date().toISOString();

/** Bound recursion and reject prototype keys before any data is merged. */
function safeJson(value: unknown, depth = 0, seen = new Set<object>(), budget = { nodes: 0 }): boolean {
  if (depth > 20 || ++budget.nodes > 60_000) return false;
  if (value === null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= MAX_BACKUP_BYTES;
  if (typeof value !== "object" || seen.has(value)) return false;
  seen.add(value);
  let valid: boolean;
  if (Array.isArray(value)) {
    valid = value.length <= 5_000 && value.every((item) => safeJson(item, depth + 1, seen, budget));
  } else if (record(value)) {
    valid = Object.keys(value).length <= MAX_ITEMS && Object.entries(value).every(
      ([key, item]) => !DANGEROUS_KEYS.has(key) && key.length <= 240 && safeJson(item, depth + 1, seen, budget),
    );
  } else valid = false;
  seen.delete(value);
  return valid;
}

function validLab(value: unknown): boolean {
  if (!record(value)) return false;
  if (value.kind === "offer-builder") return ids(value.activePieces);
  if (value.kind === "channel-inspector") return ids(value.fixedChannels);
  return value.kind === "time-lab"
    && typeof value.timesPerDay === "number" && Number.isFinite(value.timesPerDay)
    && typeof value.minutesEach === "number" && Number.isFinite(value.minutesEach);
}

function validCuaderno(value: unknown): value is CuadernoState {
  if (!record(value) || !short(value.giro) || !ROUTES.has(String(value.focusRouteId))
    || !ids(value.readGuides) || !ids(value.completedSteps) || !record(value.missions)) return false;
  return Object.entries(value.missions).length <= MAX_ITEMS && Object.entries(value.missions).every(
    ([id, mission]) => identifier(id) && record(mission)
      && (mission.decisionId === undefined || identifier(mission.decisionId))
      && (mission.retrievalId === undefined || identifier(mission.retrievalId))
      && (mission.solved === undefined || typeof mission.solved === "boolean")
      && (mission.lab === undefined || validLab(mission.lab)),
  );
}

const validNote = (v: unknown): v is ArchivedNote => record(v) && identifier(v.id) && short(v.title)
  && short(v.text, MAX_TEXT) && short(v.source) && date(v.createdAt);
const validEvidence = (v: unknown): v is LearningEvidence => record(v) && identifier(v.id) && identifier(v.activityId)
  && short(v.title) && short(v.text, MAX_TEXT) && date(v.createdAt);
const validResource = (v: unknown): v is SavedLearningResource => record(v) && identifier(v.id)
  && short(v.title, 500) && short(v.institution, 500);
const validArchive = (v: unknown): v is ActivityArchive => record(v) && identifier(v.id) && identifier(v.activityId)
  && short(v.source) && date(v.archivedAt) && safeJson(v.data);
const validSnapshot = (v: unknown): v is LegacySnapshot => record(v) && short(v.key)
  && typeof v.raw === "string" && bytes(v.raw) <= MAX_RAW_BYTES && date(v.capturedAt);

export function isAprendeState(value: unknown): value is AprendeState {
  return safeJson(value) && record(value) && value.version === 1
    && Object.keys(value).every((key) => STATE_FIELDS.has(key))
    && ids(value.savedCardIds) && list(value.savedResources, validResource)
    && short(value.notes, MAX_TEXT) && list(value.archivedNotes, validNote)
    && ids(value.completedLabs) && list(value.evidence, validEvidence)
    && record(value.activities) && Object.keys(value.activities).every(identifier)
    && list(value.activityArchives, validArchive) && validCuaderno(value.cuaderno)
    && list(value.legacySnapshots, validSnapshot) && value.legacySnapshots.length <= 100;
}

export function createAprendeState(): AprendeState {
  return {
    version: 1, savedCardIds: [], savedResources: [], notes: "", archivedNotes: [],
    completedLabs: [], evidence: [], activities: {}, activityArchives: [], legacySnapshots: [],
    cuaderno: { giro: "Taller o artesanía", focusRouteId: "empezar-a-vender", readGuides: [], completedSteps: [], missions: {} },
  };
}

function storageOrBrowser(storage?: StoragePort): StoragePort | undefined {
  if (storage) return storage;
  try { return typeof window === "undefined" ? undefined : window.localStorage; } catch { return undefined; }
}

function uniqueId(prefix: string, entries: { id: string }[]): string {
  let suffix = 1;
  while (entries.some((entry) => entry.id === `${prefix}-${suffix}`)) suffix += 1;
  return `${prefix}-${suffix}`;
}

function archiveNote(state: AprendeState, text: string, title: string, source: string, at: string): void {
  if (!text || text === state.notes || state.archivedNotes.some((note) => note.text === text)) return;
  state.archivedNotes.push({ id: uniqueId("nota-recuperada", state.archivedNotes), title, text, source, createdAt: at });
}

function archiveActivity(state: AprendeState, activityId: string, data: unknown, source: string, at: string): void {
  if (state.activityArchives.some((item) => item.activityId === activityId && equal(item.data, data))) return;
  state.activityArchives.push({ id: uniqueId("intento-recuperado", state.activityArchives), activityId, data: copy(data), source, archivedAt: at });
}

function addSnapshot(state: AprendeState, key: string, raw: string, at: string, warnings: string[]): boolean {
  if (state.legacySnapshots.some((snapshot) => snapshot.key === key && snapshot.raw === raw)) return false;
  if (bytes(raw) > MAX_RAW_BYTES || state.legacySnapshots.length >= 100) {
    warnings.push(`No se pudo incluir una copia de ${key} por su tamaño o por el límite de versiones. El original sigue en este navegador.`);
    return false;
  }
  state.legacySnapshots.push({ key, raw, capturedAt: at });
  return true;
}

function mergeCuaderno(state: AprendeState, incoming: CuadernoState, source: string, at: string): void {
  const current = state.cuaderno;
  if (equal(incoming, createAprendeState().cuaderno)) return;
  if (equal(current, createAprendeState().cuaderno)) { state.cuaderno = copy(incoming); return; }
  if (!equal(current, incoming)) archiveActivity(state, "cuaderno-taller", incoming, source, at);
  current.readGuides = union(current.readGuides, incoming.readGuides);
  current.completedSteps = union(current.completedSteps, incoming.completedSteps);
  for (const [id, mission] of Object.entries(incoming.missions)) {
    if (!Object.hasOwn(current.missions, id)) current.missions[id] = copy(mission);
    // Keep the current answer active; the full incoming notebook is archived above.
  }
}

function applyLegacy(state: AprendeState, key: string, parsed: Record<string, unknown>, at: string, warnings: string[]): void {
  if (key === "cidiks_mi_espacio_v1") {
    if (!ids(parsed.savedCardIds) || !short(parsed.notes, MAX_TEXT) || !ids(parsed.completedLabs)) {
      warnings.push("Mi espacio anterior contiene campos no reconocidos. Se recuperan los campos compatibles y se conserva la copia original completa.");
    }
    if (ids(parsed.savedCardIds)) state.savedCardIds = union(state.savedCardIds, parsed.savedCardIds);
    if (short(parsed.notes, MAX_TEXT)) {
      if (!state.notes) state.notes = parsed.notes;
      else archiveNote(state, parsed.notes, "Notas de Mi espacio anterior", key, at);
    }
    if (ids(parsed.completedLabs)) state.completedLabs = union(state.completedLabs, parsed.completedLabs);
    return;
  }
  if (key === "cidiks_cuaderno_taller_v2") {
    if (validCuaderno(parsed)) mergeCuaderno(state, parsed, key, at);
    else warnings.push("El cuaderno anterior tiene una estructura no reconocida. Se conserva su copia original para recuperarlo sin borrar datos.");
    return;
  }
  if (key === "cidiks_aprende_progress_v1") {
    let unrecognized = false;
    for (const [id, progress] of Object.entries(parsed)) {
      if (!identifier(id) || !record(progress)) { unrecognized = true; continue; }
      if (typeof progress.step !== "number" || typeof progress.completed !== "boolean") unrecognized = true;
      const activityId = `legado-aprende:${id}`;
      if (!identifier(activityId)) continue;
      if (!Object.hasOwn(state.activities, activityId)) state.activities[activityId] = copy(progress);
      else if (!equal(state.activities[activityId], progress)) archiveActivity(state, activityId, progress, key, at);
    }
    if (unrecognized) warnings.push("Parte del avance editorial anterior se conserva como registro histórico; no se interpreta como un reto nuevo completado.");
    return;
  }
  if (parsed.v !== 1) {
    warnings.push(`Se guardó ${key} como copia histórica; su versión no se transforma automáticamente.`);
    return;
  }
  if (record(parsed.notes)) {
    for (const [id, text] of Object.entries(parsed.notes)) {
      if (short(text, MAX_TEXT)) archiveNote(state, text, `Nota anterior · ${id}`.slice(0, 240), key, at);
    }
  }
  if (Array.isArray(parsed.saved)) {
    for (const resource of parsed.saved) {
      if (!validResource(resource)) continue;
      if (!state.savedResources.some((item) => equal(item, resource))) state.savedResources.push(copy(resource));
    }
  }
  if (record(parsed.missions)) {
    for (const [id, progress] of Object.entries(parsed.missions)) {
      if (!identifier(id) || !record(progress)) continue;
      const activityId = `${key === "cidiks-laboratorio-v1" ? "legado-laboratorio" : "legado-mision"}:${id}`;
      if (!identifier(activityId)) continue;
      if (!Object.hasOwn(state.activities, activityId)) state.activities[activityId] = copy(progress);
      else if (!equal(state.activities[activityId], progress)) archiveActivity(state, activityId, progress, key, at);
      if (record(progress.fields)) {
        const fields = Object.entries(progress.fields).filter(([, value]) => typeof value === "string" && value.length > 0);
        const text = fields.map(([name, value]) => `${name}: ${String(value)}`).join("\n");
        if (text.length <= MAX_TEXT) archiveNote(state, text, `Borrador anterior · ${id}`.slice(0, 240), key, at);
      }
    }
  }
}

/** Pure recovery: no key is written or removed; unrecognized bytes stay in snapshots. */
export function recoverLegacyAprende(
  current: AprendeState,
  sources: Record<string, string | null>,
  at = nowIso(),
): { state: AprendeState; warnings: string[] } {
  const state = copy(current);
  const warnings: string[] = [];
  for (const key of LEGACY_APRENDE_KEYS) {
    const raw = sources[key];
    if (raw === null || raw === undefined) continue;
    const captured = addSnapshot(state, key, raw, at, warnings);
    if (!captured) continue;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!safeJson(parsed) || !record(parsed)) {
        warnings.push(`Se conservó ${key} sin interpretarlo porque su estructura no es compatible.`);
        continue;
      }
      applyLegacy(state, key, parsed, at, warnings);
    } catch {
      warnings.push(`Se conservó una copia del contenido dañado de ${key}; el original no se modificó.`);
    }
  }
  return { state, warnings };
}

export function loadAprendeState(storage?: StoragePort, at = nowIso()): LoadAprendeResult {
  const port = storageOrBrowser(storage);
  if (!port) return { state: createAprendeState(), warnings: ["El navegador no permite guardar. Puedes practicar y descargar tu respaldo durante esta sesión."], storageAvailable: false };
  let state = createAprendeState();
  const warnings: string[] = [];
  const sources: Record<string, string | null> = {};
  try {
    const raw = port.getItem(APRENDE_STORAGE_KEY);
    if (raw !== null) {
      try {
        const candidate: unknown = JSON.parse(raw);
        if (!isAprendeState(candidate)) throw new Error("Invalid state");
        state = copy(candidate);
      } catch {
        addSnapshot(state, APRENDE_STORAGE_KEY, raw, at, warnings);
        warnings.push("El cuaderno integrado no se pudo interpretar. Se conserva su contenido para recuperación; no se borraron las versiones anteriores.");
      }
    }
    for (const key of LEGACY_APRENDE_KEYS) sources[key] = port.getItem(key);
  } catch {
    return { state, warnings: [...warnings, "No se pudo leer el almacenamiento del navegador. El trabajo de esta sesión todavía no está guardado."], storageAvailable: false };
  }
  const recovered = recoverLegacyAprende(state, sources, at);
  return { state: recovered.state, warnings: [...warnings, ...recovered.warnings], storageAvailable: true };
}

export function saveAprendeState(state: AprendeState, storage?: StoragePort): { ok: true } | { ok: false; error: string } {
  const port = storageOrBrowser(storage);
  if (!port) return { ok: false, error: "El navegador no permite guardar. Descarga un respaldo antes de cerrar." };
  try {
    if (!isAprendeState(state)) return { ok: false, error: "No se guardó: el cuaderno contiene datos incompatibles o demasiado extensos. Se conserva la versión anterior." };
    const text = JSON.stringify(state);
    if (bytes(text) > MAX_BACKUP_BYTES) return { ok: false, error: "El cuaderno excede el límite de 2 MB. La versión anterior sigue guardada; descarga un respaldo de lo que puedas conservar." };
    const prior = port.getItem(APRENDE_STORAGE_KEY);
    if (prior !== null) {
      let priorValid = false;
      try {
        const parsed: unknown = JSON.parse(prior);
        priorValid = isAprendeState(parsed);
        if (!priorValid && record(parsed) && Object.hasOwn(parsed, "version")) {
          return { ok: false, error: "El navegador conserva un cuaderno de otra versión o estructura. No se reemplazó; descarga el respaldo de esta sesión para conservar también tu trabajo nuevo." };
        }
      } catch { /* Preserve malformed bytes below. */ }
      if (!priorValid && !state.legacySnapshots.some((item) => item.key === APRENDE_STORAGE_KEY && item.raw === prior)) {
        return { ok: false, error: "No se reemplazó el cuaderno anterior porque aún no existe una copia recuperable de su contenido." };
      }
    }
    port.setItem(APRENDE_STORAGE_KEY, text);
    return { ok: true };
  } catch {
    return { ok: false, error: "No se pudo guardar en este navegador. Tu trabajo sigue abierto: descarga un respaldo antes de cerrar." };
  }
}

function assertExportable(state: AprendeState): void {
  if (!isAprendeState(state)) throw new Error("El cuaderno contiene datos incompatibles; no se creó un respaldo incompleto.");
}

/** Include historical keys that may have changed in another older page since load. */
export function createAprendeBackup(state: AprendeState, storage?: StoragePort, at = nowIso()): string {
  assertExportable(state);
  let snapshot = copy(state);
  const port = storageOrBrowser(storage);
  if (port) {
    const sources: Record<string, string | null> = {};
    try { for (const key of LEGACY_APRENDE_KEYS) sources[key] = port.getItem(key); } catch {
      throw new Error("No se pudieron leer todas las versiones anteriores. Reintenta para no exportar un respaldo que parezca completo.");
    }
    const recovered = recoverLegacyAprende(snapshot, sources, at);
    const missing = Object.entries(sources).some(([key, raw]) => raw !== null
      && !recovered.state.legacySnapshots.some((item) => item.key === key && item.raw === raw));
    if (missing) throw new Error("Hay una versión anterior demasiado grande para incluirla. Su original permanece en el navegador; no se creó un respaldo incompleto.");
    snapshot = recovered.state;
  }
  assertExportable(snapshot);
  const backup = JSON.stringify({ format: APRENDE_BACKUP_FORMAT, version: 1, exportedAt: at, state: snapshot }, null, 2);
  if (bytes(backup) > MAX_BACKUP_BYTES) throw new Error("El respaldo supera 2 MB. Conserva esta sesión: no se modificó ni borró ningún dato.");
  return backup;
}

/** Non-destructive union. Local work remains active; incoming conflicts remain visible as archives. */
export function mergeAprendeStates(current: AprendeState, incoming: AprendeState, at = nowIso()): AprendeState {
  if (!isAprendeState(current) || !isAprendeState(incoming)) throw new Error("No se pueden combinar cuadernos con formato incompatible.");
  const next = copy(current);
  next.savedCardIds = union(next.savedCardIds, incoming.savedCardIds);
  next.completedLabs = union(next.completedLabs, incoming.completedLabs);
  if (!next.notes) next.notes = incoming.notes;
  else archiveNote(next, incoming.notes, "Notas de respaldo importado", "respaldo", at);
  for (const note of incoming.archivedNotes) {
    if (note.text === next.notes || next.archivedNotes.some((item) => item.text === note.text)) continue;
    next.archivedNotes.push({ ...copy(note), id: next.archivedNotes.some((item) => item.id === note.id) ? uniqueId("nota-importada", next.archivedNotes) : note.id });
  }
  for (const resource of incoming.savedResources) if (!next.savedResources.some((item) => equal(item, resource))) next.savedResources.push(copy(resource));
  for (const evidence of incoming.evidence) {
    if (next.evidence.some((item) => item.activityId === evidence.activityId && item.title === evidence.title && item.text === evidence.text)) continue;
    next.evidence.push({ ...copy(evidence), id: next.evidence.some((item) => item.id === evidence.id) ? uniqueId("evidencia-importada", next.evidence) : evidence.id });
  }
  for (const [id, data] of Object.entries(incoming.activities)) {
    if (!Object.hasOwn(next.activities, id)) next.activities[id] = copy(data);
    else if (!equal(next.activities[id], data)) archiveActivity(next, id, data, "respaldo importado", at);
  }
  for (const archive of incoming.activityArchives) {
    if (!next.activityArchives.some((item) => item.activityId === archive.activityId && equal(item.data, archive.data))) {
      next.activityArchives.push({ ...copy(archive), id: next.activityArchives.some((item) => item.id === archive.id) ? uniqueId("intento-importado", next.activityArchives) : archive.id });
    }
  }
  mergeCuaderno(next, incoming.cuaderno, "respaldo importado", at);
  for (const snapshot of incoming.legacySnapshots) {
    if (!next.legacySnapshots.some((item) => item.key === snapshot.key && item.raw === snapshot.raw)) next.legacySnapshots.push(copy(snapshot));
  }
  assertExportable(next);
  if (bytes(JSON.stringify(next)) > MAX_BACKUP_BYTES) throw new Error("La combinación supera el límite de 2 MB; no se importó ni reemplazó ningún dato.");
  return next;
}

/** Preview only: caller must show the summary and request an explicit import action. */
export function previewAprendeImport(text: string, current: AprendeState, at = nowIso()): AprendeImportPreview {
  if (typeof text !== "string" || bytes(text) > MAX_BACKUP_BYTES) return { ok: false, error: "El archivo debe ser JSON y pesar como máximo 2 MB." };
  try {
    const parsed: unknown = JSON.parse(text);
    if (!safeJson(parsed) || !record(parsed)) return { ok: false, error: "El archivo contiene una estructura no permitida. Tu cuaderno no cambió." };
    let incoming: AprendeState;
    let source: ImportSummary["source"];
    let warnings: string[] = [];
    if (Object.hasOwn(parsed, "format")) {
      if (parsed.format !== APRENDE_BACKUP_FORMAT || parsed.version !== 1 || !date(parsed.exportedAt) || !isAprendeState(parsed.state)) {
        return { ok: false, error: "No es un respaldo compatible de CÍDIKS Aprende v1. No se cambió tu cuaderno." };
      }
      incoming = parsed.state;
      source = "integrado";
    } else if (isAprendeState(parsed)) {
      incoming = parsed;
      source = "integrado";
    } else {
      if (Object.hasOwn(parsed, "version")) return { ok: false, error: "La versión del respaldo integrado no es compatible. Tu cuaderno no cambió." };
      let legacyKey: typeof LEGACY_APRENDE_KEYS[number];
      if (ids(parsed.savedCardIds) && short(parsed.notes, MAX_TEXT) && ids(parsed.completedLabs)) {
        legacyKey = "cidiks_mi_espacio_v1"; source = "mi-espacio";
      } else if (validCuaderno(parsed)) {
        legacyKey = "cidiks_cuaderno_taller_v2"; source = "cuaderno";
      } else if (parsed.v === 1 && record(parsed.missions) && record(parsed.notes) && Array.isArray(parsed.saved)) {
        legacyKey = "cidiks-aprende-v1"; source = "aprende-historico";
      } else if (parsed.v === 1 && record(parsed.missions) && !Object.hasOwn(parsed, "notes")) {
        legacyKey = "cidiks-laboratorio-v1"; source = "laboratorio-historico";
      } else return { ok: false, error: "El JSON no tiene un formato de respaldo de Aprende reconocido. Tu cuaderno no cambió." };
      const recovered = recoverLegacyAprende(createAprendeState(), { [legacyKey]: text }, at);
      if (!recovered.state.legacySnapshots.some((item) => item.key === legacyKey && item.raw === text)) {
        return { ok: false, error: "Este respaldo histórico es demasiado grande para conservar íntegro. No se importó." };
      }
      incoming = recovered.state;
      warnings = recovered.warnings;
    }
    const state = mergeAprendeStates(current, incoming, at);
    return {
      ok: true, state, warnings,
      summary: {
        source, savedCards: incoming.savedCardIds.length, savedResources: incoming.savedResources.length,
        notes: incoming.archivedNotes.length + (incoming.notes ? 1 : 0), evidence: incoming.evidence.length,
        activities: Object.keys(incoming.activities).length, archivedActivities: incoming.activityArchives.length,
        snapshots: incoming.legacySnapshots.length,
      },
    };
  } catch (error) {
    return { ok: false, error: error instanceof SyntaxError ? "No se pudo leer el JSON. Tu cuaderno no cambió." : error instanceof Error ? error.message : "No se pudo combinar el respaldo. Tu cuaderno no cambió." };
  }
}
