import { test } from "node:test";
import assert from "node:assert/strict";
import { EDUCATION_ARTICLES } from "../../src/education.ts";
import { COMMUNITY_ROUTES } from "../../src/comunidad.ts";
import {
  COMMUNITY_MISSIONS,
  communityMissionIssues,
  missionNumber,
  missionsForRoute,
  orderedMissions,
} from "../../src/comunidad-misiones.ts";

test("las misiones reales cumplen las reglas editoriales", () => {
  assert.deepEqual(communityMissionIssues(), []);
});

test("cada guía existente tiene exactamente una misión, en su ruta y orden", () => {
  assert.equal(COMMUNITY_MISSIONS.length, EDUCATION_ARTICLES.length);
  for (const route of COMMUNITY_ROUTES)
    assert.deepEqual(missionsForRoute(route.id).map((m) => m.guideSlug), route.guideSlugs);
  assert.deepEqual(orderedMissions().map(missionNumber), ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
});

test("cada decisión tiene una única mejor opción y retroalimentación para todas", () => {
  for (const mission of COMMUNITY_MISSIONS) {
    assert.equal(mission.decision.options.filter((o) => o.quality === "mejor").length, 1, mission.id);
    for (const option of mission.decision.options) assert.ok(option.feedback.length >= 40, mission.id);
  }
});

test("los ejemplos conservan las etiquetas de su guía (hipotético o relatado)", () => {
  for (const mission of COMMUNITY_MISSIONS) {
    const guide = EDUCATION_ARTICLES.find((a) => a.slug === mission.guideSlug)!;
    if (/hipotético/i.test(guide.practicalExample)) assert.match(mission.example.label, /hipotético/i, mission.id);
    if (/relatada por el fundador/i.test(guide.practicalExample)) assert.match(mission.example.label, /relatada por el fundador/i, mission.id);
  }
});

test("la misión de cuentas pide no escribir contraseñas", () => {
  const mission = COMMUNITY_MISSIONS.find((m) => m.id === "quien-controla-tus-cuentas")!;
  assert.match(mission.apply.prompt, /No escribas contraseñas/);
});

test("el validador detecta misiones incoherentes", () => {
  const [first, ...rest] = COMMUNITY_MISSIONS;
  const issues = communityMissionIssues([
    { ...first, guideSlug: "no-existe", decision: { ...first.decision, options: first.decision.options.map((o) => ({ ...o, quality: "parcial" as const })) } },
    ...rest,
  ]);
  assert.ok(issues.some((i) => i.includes("no existe")));
  assert.ok(issues.some((i) => i.includes('exactamente una opción "mejor"')));
  assert.ok(issues.some((i) => i.includes("no tiene misión")));
  assert.ok(communityMissionIssues([{ ...first, idea: "x".repeat(400) }, ...rest]).some((i) => i.includes("340")));
});
