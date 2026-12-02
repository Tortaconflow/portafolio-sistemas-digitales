import { test } from "node:test";
import assert from "node:assert/strict";
import { EDUCATION_ARTICLES } from "../../src/education.ts";
import { COMMUNITY_MISSIONS } from "../../src/comunidad-misiones.ts";
import { verifiedResources } from "../../src/comunidad-recursos.ts";
import { labMissionIssues, visibleBlocks, MOMENTS, type LabBlock, type LabMission, type MediaBlock } from "../../src/laboratorio/bloques.ts";
import { MISION_LIKES } from "../../src/laboratorio/mision-likes.ts";

const known = {
  missions: COMMUNITY_MISSIONS.map((m) => m.id),
  guides: EDUCATION_ARTICLES.map((a) => a.slug),
  courses: verifiedResources().map((r) => r.id),
};
const issues = (mission: LabMission) => labMissionIssues(mission, known);
const has = (mission: LabMission, text: string) => issues(mission).some((i) => i.includes(text));
const replace = (kind: LabBlock["kind"], patch: (b: never) => LabBlock): LabMission => ({
  ...MISION_LIKES,
  blocks: MISION_LIKES.blocks.map((b) => (b.kind === kind ? patch(b as never) : b)),
});

test("la misión piloto cumple el contrato del laboratorio", () => {
  assert.deepEqual(issues(MISION_LIKES), []);
});

test("conserva el objetivo pedagógico de la misión de control y su guía", () => {
  const control = COMMUNITY_MISSIONS.find((m) => m.id === MISION_LIKES.controlMissionId)!;
  const grow = MISION_LIKES.blocks.find((b) => b.kind === "crece")!;
  assert.equal(grow.kind === "crece" && grow.skill, control.skill);
  assert.equal(grow.kind === "crece" && grow.guideSlug, control.guideSlug);
});

test("las cifras del escenario son las del experimento y se declaran ficticias", () => {
  const scene = MISION_LIKES.blocks.find((b) => b.kind === "escena")!;
  assert.ok(scene.kind === "escena");
  assert.deepEqual([scene.post.reactions, scene.post.commentCount, scene.post.orders], [86, 12, 0]);
  assert.match(MISION_LIKES.simulationNotice, /ficticio/i);
  assert.match(MISION_LIKES.simulationNotice, /no es un caso de cliente/i);
});

test("tres estrategias, ninguna presentada como universalmente correcta", () => {
  const decision = MISION_LIKES.blocks.find((b) => b.kind === "decision")!;
  assert.ok(decision.kind === "decision");
  assert.deepEqual(decision.options.map((o) => o.id), ["publicar-mas", "mejorar-informacion", "pagina-web"]);
  assert.ok(decision.priority.conditions.length >= 2);
  assert.match(decision.priority.whenOtherWins, /Si /);
  // Ninguna estrategia promete pedidos: el efecto en el pedido siempre es incierto.
  for (const option of decision.options) assert.equal(option.effects.pedido, "incierto");
});

test("el recorrido tiene las seis etapas pedidas, en orden", () => {
  const funnel = MISION_LIKES.blocks.find((b) => b.kind === "embudo")!;
  assert.ok(funnel.kind === "embudo");
  assert.deepEqual(funnel.stages.map((s) => s.label), ["Atención", "Interés", "Confianza", "Información", "Contacto", "Pedido"]);
});

test("el reto cubre los seis puntos pedidos y sirve con negocio o con una idea", () => {
  const challenge = MISION_LIKES.blocks.find((b) => b.kind === "reto")!;
  assert.ok(challenge.kind === "reto");
  assert.deepEqual(challenge.checklist.map((c) => c.id), ["descripcion", "precio", "caracteristicas", "entrega", "contacto", "proceso"]);
  assert.deepEqual(challenge.modes.map((m) => m.id), ["negocio", "idea"]);
});

test("los medios planeados no se muestran; la misión funciona sin video", () => {
  assert.ok(MISION_LIKES.blocks.some((b) => b.kind === "medio" && b.status === "planeado"));
  assert.ok(visibleBlocks(MISION_LIKES).every((b) => b.kind !== "medio"));
  assert.deepEqual([...new Set(visibleBlocks(MISION_LIKES).map((b) => b.moment))], MOMENTS.map((m) => m.id));
});

test("el validador exige subtítulos, transcripción, peso, duración y consentimiento en los medios", () => {
  const media = (patch: Partial<MediaBlock>) => replace("medio", (b: MediaBlock) => ({ ...b, ...patch }));
  assert.ok(has(media({ status: "disponible" }), "archivo y subtítulos"));
  assert.ok(has(media({ status: "disponible", src: "/v.mp4", captions: "/v.vtt" }), "peso"));
  assert.ok(has(media({ status: "disponible", src: "/v.mp4", captions: "/v.vtt", sizeKb: 900, consent: "pendiente" }), "consentimiento"));
  assert.deepEqual(issues(media({ status: "disponible", src: "/v.mp4", captions: "/v.vtt", sizeKb: 900, consent: "firmado" })), []);
  assert.ok(has(media({ durationSec: 90 }), "15 a 40"));
  assert.ok(has(media({ transcript: "" }), "transcripción"));
});

test("el validador protege la secuencia pedagógica", () => {
  // Decisión antes que explicación.
  const blocks = [...MISION_LIKES.blocks];
  const decisionAt = blocks.findIndex((b) => b.kind === "decision");
  const [decision] = blocks.splice(decisionAt, 1);
  blocks.splice(blocks.findIndex((b) => b.kind === "comparador") + 1, 0, decision);
  assert.ok(has({ ...MISION_LIKES, blocks }, "fuera de orden"));
  assert.ok(has({ ...MISION_LIKES, blocks: MISION_LIKES.blocks.filter((b) => b.kind !== "crece") }, 'falta el momento "crece"'));
  assert.ok(has({ ...MISION_LIKES, simulationNotice: "" }, "aviso de simulación"));
  assert.ok(has({ ...MISION_LIKES, controlMissionId: "no-existe" }, "control"));
});

test("el validador exige consecuencias completas y condiciones de prioridad", () => {
  assert.ok(
    has(
      replace("decision", (b: Extract<LabBlock, { kind: "decision" }>) => ({
        ...b,
        options: b.options.map((o, i) => (i ? o : { ...o, consequence: { ...o.consequence, limit: "" } })),
      })),
      "beneficio, límite",
    ),
  );
  assert.ok(has(replace("decision", (b: Extract<LabBlock, { kind: "decision" }>) => ({ ...b, priority: { ...b.priority, conditions: [] } })), "condiciones"));
  assert.ok(has(replace("decision", (b: Extract<LabBlock, { kind: "decision" }>) => ({ ...b, priority: { ...b.priority, optionId: "x" } })), "inexistente"));
  assert.ok(
    has(
      replace("comparador", (b: Extract<LabBlock, { kind: "comparador" }>) => ({ ...b, questions: b.questions.map((q) => ({ ...q, answers: ["sí", "sí"] as const })) })),
      "sin respuesta",
    ),
  );
  assert.ok(has(replace("crece", (b: Extract<LabBlock, { kind: "crece" }>) => ({ ...b, courseIds: ["no-existe"] })), "curso inexistente"));
});
