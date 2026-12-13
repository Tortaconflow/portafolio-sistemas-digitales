import test from "node:test";
import assert from "node:assert/strict";
import {
  APRENDE_STORAGE_KEY,
  APRENDE_BACKUP_FORMAT,
  MAX_BACKUP_BYTES,
  createAprendeState,
  createAprendeBackup,
  isAprendeState,
  loadAprendeState,
  mergeAprendeStates,
  previewAprendeImport,
  recoverLegacyAprende,
  saveAprendeState,
  type AprendeState,
  type StoragePort,
} from "../../src/aprende-storage.ts";

const AT = "2026-12-13T07:00:00.000Z";

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  const writes: string[] = [];
  const port: StoragePort = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); writes.push(key); },
  };
  return { port, data, writes };
}

function withDraft(text: string): AprendeState {
  return { ...createAprendeState(), notes: text };
}

test("recovers all five historical schemas without writing or removing their originals", () => {
  const cuaderno = createAprendeState().cuaderno;
  cuaderno.missions["tiempo"] = { decisionId: "b", lab: { kind: "time-lab", timesPerDay: 12, minutesEach: 6 } };
  const old = {
    cidiks_cuaderno_taller_v2: JSON.stringify(cuaderno),
    cidiks_mi_espacio_v1: JSON.stringify({ savedCardIds: ["kaizen"], notes: "Mi primera idea", completedLabs: ["fundador"] }),
    cidiks_aprende_progress_v1: JSON.stringify({ oferta: { step: 4, decisionId: "b", checkedItems: [], completed: false, updatedAt: AT } }),
    "cidiks-aprende-v1": JSON.stringify({ v: 1, missions: { ventas: { level: "practicada", choice: 1 } }, notes: { oferta: "Conservar esta oferta" }, saved: [{ id: "curso-1", title: "Mi curso", institution: "Institución" }] }),
    "cidiks-laboratorio-v1": JSON.stringify({ v: 1, missions: { negocio: { screen: 3, fields: { producto: "Pan", precio: "$25" }, explored: ["b"], level: "explorada" } } }),
  };
  const memory = memoryStorage(old);
  const result = loadAprendeState(memory.port, AT);
  assert.equal(result.storageAvailable, true);
  assert.equal(result.state.notes, "Mi primera idea");
  assert.deepEqual(result.state.savedCardIds, ["kaizen"]);
  assert.deepEqual(result.state.completedLabs, ["fundador"]);
  assert.equal(result.state.savedResources[0].title, "Mi curso");
  assert.deepEqual(result.state.cuaderno.missions.tiempo.lab, { kind: "time-lab", timesPerDay: 12, minutesEach: 6 });
  assert.equal((result.state.activities["legado-aprende:oferta"] as { step: number }).step, 4);
  assert.equal((result.state.activities["legado-mision:ventas"] as { level: string }).level, "practicada");
  assert.equal((result.state.activities["legado-laboratorio:negocio"] as { screen: number }).screen, 3);
  assert.ok(result.state.archivedNotes.some((note) => note.text === "Conservar esta oferta"));
  assert.ok(result.state.archivedNotes.some((note) => note.text === "producto: Pan\nprecio: $25"));
  assert.equal(result.state.legacySnapshots.length, 5);
  assert.deepEqual(Object.fromEntries(memory.data), old);
  assert.deepEqual(memory.writes, []);
  assert.equal(isAprendeState(result.state), true);
});

test("recovery is idempotent and does not resurrect cards a learner later unsaved", () => {
  const sources = { cidiks_mi_espacio_v1: JSON.stringify({ savedCardIds: ["card-a"], notes: "Nota vieja", completedLabs: [] }) };
  const initial = recoverLegacyAprende(createAprendeState(), sources, AT).state;
  const updated = { ...initial, savedCardIds: [], notes: "Nota nueva" };
  const recovered = recoverLegacyAprende(updated, sources, AT).state;
  assert.deepEqual(recovered.savedCardIds, []);
  assert.equal(recovered.notes, "Nota nueva");
  assert.equal(recovered.legacySnapshots.length, 1);
  assert.equal(recovered.archivedNotes.length, 0);
});

test("malformed and unsafe historical values are retained as exact raw snapshots", () => {
  const broken = '{"notes": no válido';
  const unsafe = '{"v":1,"missions":{"__proto__":{"polluted":true}}}';
  const result = recoverLegacyAprende(createAprendeState(), { cidiks_mi_espacio_v1: broken, "cidiks-laboratorio-v1": unsafe }, AT);
  assert.equal(result.state.legacySnapshots[0].raw, broken);
  assert.equal(result.state.legacySnapshots[1].raw, unsafe);
  assert.equal(result.warnings.length, 2);
  assert.equal(({} as { polluted?: boolean }).polluted, undefined);
  assert.deepEqual(result.state.activities, {});
  const restored = previewAprendeImport(createAprendeBackup(result.state, undefined, AT), createAprendeState(), AT);
  assert.equal(restored.ok, true);
  if (restored.ok) assert.equal(restored.state.legacySnapshots[1].raw, unsafe);
});

test("unknown historical fields stay in raw recovery with an explicit warning", () => {
  const raw = JSON.stringify({ customNotes: "No descartar", savedCardIds: ["a"] });
  const result = recoverLegacyAprende(createAprendeState(), { cidiks_mi_espacio_v1: raw }, AT);
  assert.deepEqual(result.state.savedCardIds, ["a"]);
  assert.equal(result.state.legacySnapshots[0].raw, raw);
  assert.ok(result.warnings.some((warning) => /campos no reconocidos/.test(warning)));
});

test("integrated backup round trip preserves free work, opaque gameplay, empty lab choices and historical bytes", () => {
  const state = withDraft("Primera línea\nSegunda línea — ñ 🌱");
  state.activities["ia-criterio-v1"] = { step: 3, answers: { why: "No hay fecha acordada" }, attempts: [{ decision: "a", result: 2 }] };
  state.cuaderno.missions.oferta = { lab: { kind: "offer-builder", activePieces: [] }, solved: false };
  state.evidence.push({ id: "e-1", activityId: "ia-criterio-v1", title: "Mi ficha", text: "Propuesta sujeta a confirmación", createdAt: AT });
  state.legacySnapshots.push({ key: "cidiks-aprende-v1", raw: '{"datoDesconocido":"conservar"}', capturedAt: AT });
  const text = createAprendeBackup(state, undefined, AT);
  const result = previewAprendeImport(text, createAprendeState(), AT);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.state, state);
  assert.equal(result.summary.notes, 1);
  assert.equal(result.summary.activities, 1);
  assert.equal(result.summary.evidence, 1);
});

test("import preview merges without mutating inputs or overwriting conflicting work", () => {
  const local = withDraft("Redacción local");
  local.savedCardIds = ["a"];
  local.activities["fundador"] = { selected: "consolidar", round: 2 };
  local.evidence = [{ id: "e-1", activityId: "fundador", title: "Mi decisión", text: "Versión local", createdAt: AT }];
  local.cuaderno.missions.oferta = { decisionId: "a", lab: { kind: "offer-builder", activePieces: [] } };
  const imported = withDraft("Redacción desde otro dispositivo");
  imported.savedCardIds = ["b"];
  imported.activities["fundador"] = { selected: "expandir", round: 3 };
  imported.evidence = [{ id: "e-1", activityId: "fundador", title: "Mi decisión", text: "Versión importada", createdAt: AT }];
  imported.cuaderno.missions.oferta = { decisionId: "c", lab: { kind: "offer-builder", activePieces: ["precio"] } };
  imported.cuaderno.readGuides = ["guia-1"];
  const before = JSON.stringify(local);
  const result = previewAprendeImport(createAprendeBackup(imported, undefined, AT), local, AT);
  assert.equal(JSON.stringify(local), before);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.state.notes, "Redacción local");
  assert.equal(result.state.archivedNotes[0].text, "Redacción desde otro dispositivo");
  assert.deepEqual(result.state.savedCardIds, ["a", "b"]);
  assert.deepEqual(result.state.activities.fundador, { selected: "consolidar", round: 2 });
  assert.ok(result.state.activityArchives.some((item) => item.activityId === "fundador" && (item.data as { selected: string }).selected === "expandir"));
  assert.equal(result.state.evidence.length, 2);
  assert.notEqual(result.state.evidence[0].id, result.state.evidence[1].id);
  assert.equal(result.state.cuaderno.missions.oferta.decisionId, "a");
  assert.deepEqual(result.state.cuaderno.missions.oferta.lab, { kind: "offer-builder", activePieces: [] });
  assert.deepEqual(result.state.cuaderno.readGuides, ["guia-1"]);
  assert.ok(result.state.activityArchives.some((item) => item.activityId === "cuaderno-taller"));
  const twice = mergeAprendeStates(result.state, imported, AT);
  assert.equal(twice.evidence.length, 2);
  assert.equal(twice.archivedNotes.length, 1);
  assert.equal(twice.activityArchives.length, result.state.activityArchives.length);
});

test("older Mi espacio JSON can be staged and preserves the local text as active", () => {
  const raw = JSON.stringify({ savedCardIds: ["idea-2"], notes: "Nota anterior", completedLabs: ["branding"] });
  const current = withDraft("Nota de hoy");
  const result = previewAprendeImport(raw, current, AT);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.summary.source, "mi-espacio");
  assert.equal(result.state.notes, "Nota de hoy");
  assert.equal(result.state.archivedNotes[0].text, "Nota anterior");
  assert.equal(result.state.legacySnapshots[0].raw, raw);
  assert.deepEqual(result.state.completedLabs, ["branding"]);
  assert.equal(current.archivedNotes.length, 0);
});

test("invalid JSON, future versions, nested prototype keys and over-limit UTF-8 imports are rejected", () => {
  const state = withDraft("Conservar");
  const before = JSON.stringify(state);
  const future = JSON.stringify({ format: APRENDE_BACKUP_FORMAT, version: 2, exportedAt: AT, state });
  const rawFuture = JSON.stringify({ ...state, version: 2 });
  const unknownIntegrated = JSON.stringify({ ...state, unknownNewCollection: ["No descartar sin revisión"] });
  const poisoned = createAprendeBackup(state, undefined, AT).replace('"activities": {}', '"activities": {"ia":{"__proto__":{"polluted":true}}}');
  const excessive = '"' + "🌱".repeat(Math.ceil(MAX_BACKUP_BYTES / 4)) + '"';
  let deep: unknown = {};
  for (let i = 0; i < 24; i++) deep = { nested: deep };
  for (const text of ["{broken", future, rawFuture, unknownIntegrated, poisoned, excessive, JSON.stringify(deep), '{"unrelated":true}']) {
    const result = previewAprendeImport(text, state, AT);
    assert.equal(result.ok, false, `unexpectedly accepted ${text.slice(0, 70)}`);
    assert.equal(JSON.stringify(state), before);
  }
  assert.equal(({} as { polluted?: boolean }).polluted, undefined);
});

test("loading cannot overwrite a broken integrated key without capturing its exact original", () => {
  const original = "broken integrated data ñ";
  const memory = memoryStorage({ [APRENDE_STORAGE_KEY]: original });
  const refused = saveAprendeState(createAprendeState(), memory.port);
  assert.equal(refused.ok, false);
  assert.equal(memory.data.get(APRENDE_STORAGE_KEY), original);
  const recovered = loadAprendeState(memory.port, AT);
  assert.equal(recovered.state.legacySnapshots[0].raw, original);
  assert.equal(memory.data.get(APRENDE_STORAGE_KEY), original);
  assert.equal(saveAprendeState(recovered.state, memory.port).ok, true);
  assert.deepEqual(memory.writes, [APRENDE_STORAGE_KEY]);
  const reread = loadAprendeState(memory.port, AT);
  assert.equal(reread.state.legacySnapshots[0].raw, original);
});

test("save failure exposes an error and keeps the prior stored notebook intact", () => {
  const old = JSON.stringify(withDraft("Guardado antes"));
  const memory = memoryStorage({ [APRENDE_STORAGE_KEY]: old });
  const blocked: StoragePort = { getItem: memory.port.getItem, setItem: () => { throw new Error("QuotaExceededError"); } };
  const result = saveAprendeState(withDraft("Texto aún en memoria"), blocked);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /respaldo/);
  assert.equal(memory.data.get(APRENDE_STORAGE_KEY), old);
  assert.equal(memory.writes.length, 0);
  const readBlocked: StoragePort = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => {} };
  assert.equal(loadAprendeState(readBlocked, AT).storageAvailable, false);
  assert.throws(() => createAprendeBackup(createAprendeState(), readBlocked, AT), /versiones anteriores/);
});

test("an older client never downgrades a versioned notebook it cannot understand", () => {
  const future = JSON.stringify({ ...createAprendeState(), version: 2, newWork: "Conservar" });
  const memory = memoryStorage({ [APRENDE_STORAGE_KEY]: future });
  const loaded = loadAprendeState(memory.port, AT);
  assert.equal(loaded.state.legacySnapshots[0].raw, future);
  loaded.state.notes = "Trabajo nuevo en sesión";
  const saved = saveAprendeState(loaded.state, memory.port);
  assert.equal(saved.ok, false);
  assert.equal(memory.data.get(APRENDE_STORAGE_KEY), future);
  const backup = JSON.parse(createAprendeBackup(loaded.state, memory.port, AT)) as { state: AprendeState };
  assert.equal(backup.state.notes, "Trabajo nuevo en sesión");
  assert.equal(backup.state.legacySnapshots[0].raw, future);
  assert.deepEqual(memory.writes, []);
});

test("backup refreshes changed legacy data while preserving current active answers", () => {
  const legacyA = JSON.stringify({ savedCardIds: ["a"], notes: "Vieja A", completedLabs: [] });
  const memory = memoryStorage({ cidiks_mi_espacio_v1: legacyA });
  const loaded = loadAprendeState(memory.port, AT).state;
  loaded.notes = "Mi trabajo actual";
  const legacyB = JSON.stringify({ savedCardIds: ["b"], notes: "Vieja B", completedLabs: [] });
  memory.data.set("cidiks_mi_espacio_v1", legacyB);
  const backup = JSON.parse(createAprendeBackup(loaded, memory.port, AT)) as { state: AprendeState };
  assert.equal(backup.state.notes, "Mi trabajo actual");
  assert.deepEqual(backup.state.savedCardIds, ["a", "b"]);
  assert.equal(backup.state.archivedNotes[0].text, "Vieja B");
  assert.equal(backup.state.legacySnapshots.length, 2);
  assert.equal(memory.data.get("cidiks_mi_espacio_v1"), legacyB);
  assert.equal(memory.writes.length, 0);
});

test("oversized historical originals stay untouched and a backup never silently omits them", () => {
  const raw = JSON.stringify({ notes: "x".repeat(520_000), savedCardIds: [], completedLabs: [] });
  const memory = memoryStorage({ cidiks_mi_espacio_v1: raw });
  const result = loadAprendeState(memory.port, AT);
  assert.ok(result.warnings.some((warning) => /tamaño/.test(warning)));
  assert.equal(memory.data.get("cidiks_mi_espacio_v1"), raw);
  assert.throws(() => createAprendeBackup(result.state, memory.port, AT), /demasiado grande/);
  assert.equal(memory.writes.length, 0);
});

test("a learner's latest edits can be retained by recomputing an import at acceptance", () => {
  const incoming = withDraft("Notas de otro equipo");
  const text = createAprendeBackup(incoming, undefined, AT);
  const initial = withDraft("Texto al abrir el archivo");
  const preview = previewAprendeImport(text, initial, AT);
  assert.equal(preview.ok, true);
  const edited = { ...initial, notes: "Texto escrito después de ver la vista previa" };
  const atAcceptance = previewAprendeImport(text, edited, AT);
  assert.equal(atAcceptance.ok, true);
  if (atAcceptance.ok) {
    assert.equal(atAcceptance.state.notes, edited.notes);
    assert.equal(atAcceptance.state.archivedNotes[0].text, incoming.notes);
  }
});
