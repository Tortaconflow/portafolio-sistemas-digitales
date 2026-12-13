import assert from "node:assert/strict";
import test from "node:test";
import {
  advanceIA, buildIAEvidence, canAdvanceIA, canReviewIATransfer, canSaveIASheet, createIAState,
  IA_CHOICES, IA_SCHOOL_ORIGINAL, normalizeIAState, replayIAChoice, revealIAChoice,
  type IAState,
} from "../../src/aprende-ia.ts";

function transferState(): IAState {
  return {
    ...createIAState(), step: 4, unlockedStep: 4,
    prediction: "Podría dar por acordado el viernes.",
    transfer: {
      claims: { free: "conservar", time: "proponer", room: "comprobar" },
      revision: "Proponemos un repaso sin cobro. Falta acordar horario y lugar.",
      reason: "P2 no confirma un aula, por eso quité aula 20.",
      changingEvidence: "Una confirmación del aula por la escuela.",
      reviewed: true, usedHelp: false,
    },
  };
}

test("la decisión necesita una razón; revelarla guarda el intento una sola vez", () => {
  const empty = { ...createIAState(), step: 2, unlockedStep: 2, choiceId: "matizar" as const };
  assert.equal(revealIAChoice(empty), empty);
  assert.equal(canAdvanceIA(empty), false);
  const revealed = revealIAChoice({ ...empty, reason: "Quiero evitar garantizar un resultado sin medición." });
  assert.equal(revealed.attempts.length, 1);
  assert.equal(revealIAChoice(revealed), revealed);
  assert.equal(canAdvanceIA(revealed), true);
  assert.equal(advanceIA(revealed).step, 3);
  assert.equal(revealed.finished, false);
});

test("todas las estrategias permiten aprender sin convertirse en aprobado automático", () => {
  for (const choice of IA_CHOICES) {
    const state = revealIAChoice({ ...createIAState(), step: 2, unlockedStep: 2, choiceId: choice.id, reason: "Mi razón inicial para comparar." });
    assert.equal(canAdvanceIA(state), true);
    assert.equal(advanceIA(state).finished, false);
    assert.ok(choice.explanation.length > 0);
    assert.ok(choice.condition.length > 0);
  }
  assert.equal(new Set(IA_CHOICES.map((choice) => choice.explanation)).size, 3);
});

test("probar otra estrategia conserva predicción, intentos y producto anterior", () => {
  const state = revealIAChoice({ ...transferState(), choiceId: "alcance", reason: "E1 permite explicar la maqueta." });
  state.sheet.revision = "Mi ficha propia que no debe perderse.";
  const replay = replayIAChoice(state);
  assert.equal(replay.step, 2);
  assert.equal(replay.choiceId, null);
  assert.equal(replay.reason, "");
  assert.equal(replay.revealed, false);
  assert.deepEqual(replay.attempts, state.attempts);
  assert.equal(replay.prediction, state.prediction);
  assert.deepEqual(replay.transfer, state.transfer);
  assert.deepEqual(replay.sheet, state.sheet);
  const second = revealIAChoice({ ...replay, choiceId: "medir", reason: "Ahora comparo para qué pregunta sirve medir." });
  assert.equal(second.attempts.length, 2);
  assert.equal(second.attempts[0].reason, "E1 permite explicar la maqueta.");
});

test("la recuperación permite pistas sin borrar el intento ni certificar dominio", () => {
  const state = { ...createIAState(), step: 3, unlockedStep: 3, exampleHidden: true, retrieval: "¿Qué se acordó? ¿De dónde sale la promesa?", usedHint: true };
  const next = advanceIA(state);
  assert.equal(next.step, 4);
  assert.equal(next.retrieval, state.retrieval);
  assert.equal(next.usedHint, true);
  assert.equal(next.finished, false);
  assert.equal(canAdvanceIA({ ...state, retrieval: "  " }), false);
});

test("el caso nuevo requiere texto y contraste, sin calificar por palabras clave", () => {
  const state = transferState();
  assert.equal(canReviewIATransfer(state), true);
  assert.equal(canAdvanceIA(state), true);
  assert.equal(canAdvanceIA({ ...state, transfer: { ...state.transfer, reviewed: false } }), false);
  assert.equal(canReviewIATransfer({ ...state, transfer: { ...state.transfer, reason: "" } }), false);
  assert.equal(canReviewIATransfer({ ...state, transfer: { ...state.transfer, claims: { ...state.transfer.claims, room: null } } }), false);
  // Written alternatives can use other wording. The facilitator/learner reviews their quality.
  assert.equal(canReviewIATransfer({ ...state, transfer: { ...state.transfer, reason: "Todavía no hay un espacio autorizado.", revision: "Estamos organizando la actividad; confirmaremos lugar y hora." } }), true);
});

test("crear la ficha recupera el caso nuevo y nunca reemplaza una ficha redactada", () => {
  const state = transferState();
  const next = advanceIA(state);
  assert.equal(next.step, 5);
  assert.equal(next.unlockedStep, 5);
  assert.equal(next.sheet.original, IA_SCHOOL_ORIGINAL);
  assert.equal(next.sheet.revision, state.transfer.revision);
  assert.equal(next.sheet.reason, state.transfer.reason);
  assert.equal(next.sheet.status, "pendiente-comprobar");
  assert.equal(canSaveIASheet(next), true);
  const own = { ...state, sheet: { ...state.sheet, question: "Mi pregunta propia" } };
  assert.equal(advanceIA(own).sheet.question, "Mi pregunta propia");
  assert.equal(advanceIA(own).sheet.original, "");
});

test("un respaldo conserva el recorrido, textos y todas las estrategias válidas", () => {
  let state = advanceIA(transferState());
  state = { ...state, attempts: [{ choiceId: "medir", reason: "Registro completo\ncon varias líneas." }], usedHint: true, finished: true };
  state.sheet.revision = "Texto largo conservado: " + "evidencia ".repeat(800);
  assert.deepEqual(normalizeIAState(JSON.parse(JSON.stringify(state))), state);
});

test("los estados dañados no permiten navegación fuera de rango ni entradas no reconocidas", () => {
  const input = {
    step: 99, unlockedStep: 2, choiceId: "inventada", revealed: true,
    prediction: "Conservar esta frase.", attempts: [{ choiceId: "alcance", reason: "Conservar también esta razón." }, { choiceId: "inventada", reason: "No corresponde" }],
    transfer: { claims: { free: { toString: null }, room: "conservar", time: "mañana" }, revision: "Conservar borrador" },
    sheet: { context: { toString: null }, decision: "inventada", revision: "Mi producto sigue aquí" },
  };
  const state = normalizeIAState(input);
  assert.equal(state.step, 2);
  assert.equal(state.choiceId, null);
  assert.equal(state.revealed, false);
  assert.equal(state.prediction, input.prediction);
  assert.equal(state.attempts.length, 1);
  assert.equal(state.transfer.claims.free, null);
  assert.equal(state.transfer.claims.time, null);
  assert.equal(state.transfer.revision, "Conservar borrador");
  assert.equal(state.sheet.revision, "Mi producto sigue aquí");
  assert.equal(state.sheet.context, "ficticio");
  for (const value of [null, undefined, [], "texto", 3]) assert.deepEqual(normalizeIAState(value), createIAState());
});

test("la ficha exportada incluye la razón, la ayuda y el límite de la revisión", () => {
  const state = advanceIA(transferState());
  state.usedHint = true;
  state.selfCheck.reasoning = "en-proceso";
  const output = buildIAEvidence(state);
  assert.ok(output.includes(state.transfer.reason));
  assert.ok(output.includes(state.transfer.changingEvidence));
  assert.ok(output.includes("Pista de recuerdo consultada: sí"));
  assert.ok(output.includes("justificación: en-proceso"));
  assert.ok(output.includes("No es una calificación automática ni un certificado"));
  assert.equal(canSaveIASheet({ ...state, sheet: { ...state.sheet, reason: " " } }), false);
});
