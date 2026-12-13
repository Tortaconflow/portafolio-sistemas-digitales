import assert from "node:assert/strict";
import test from "node:test";
import { chooseZero, createStrategyState, createZeroState, normalizeStrategyState, normalizeZeroState, replayStrategy, replayZero, zeroBalance, type ZeroState } from "../../src/aprende-games.ts";
import { ZERO_CAPITAL_TURNS } from "../../src/lab-zero-capital.ts";

const started = (): ZeroState => ({ ...createZeroState(), skill: "diseno" });
const nextTurn = (state: ZeroState): ZeroState => ({ ...state, revealed: false, finished: state.choices.length === ZERO_CAPITAL_TURNS.length });

test("no puede elegir sin habilidad, saltar de turno o confirmar dos veces", () => {
  const fresh = createZeroState();
  assert.equal(chooseZero(fresh, "trueque-justo"), fresh);
  const initial = started();
  assert.equal(chooseZero(initial, "diagnostico-breve"), initial);
  assert.equal(chooseZero(initial, "desconocida"), initial);
  const one = chooseZero(initial, "trueque-justo");
  assert.deepEqual(one.choices, ["trueque-justo"]);
  assert.equal(one.revealed, true);
  assert.equal(chooseZero(one, "trueque-justo"), one);
  assert.equal(chooseZero(one, "diagnostico-breve"), one);
  assert.deepEqual(zeroBalance(one.choices), { capital: 0, time: 6, trust: 45 });
});

test("el presupuesto bloquea trabajo que no cabe y admite una alternativa viable", () => {
  let state = started();
  state = nextTurn(chooseZero(state, "trueque-justo"));
  state = nextTurn(chooseZero(state, "diagnostico-breve"));
  assert.equal(zeroBalance(state.choices).time, 3);
  assert.equal(chooseZero(state, "aceptar-descuento"), state);
  const viable = chooseZero(state, "ajustar-alcance");
  assert.deepEqual(viable.choices, ["trueque-justo", "diagnostico-breve", "ajustar-alcance"]);
  assert.equal(zeroBalance(viable.choices).time, 1);
  assert.equal(chooseZero(nextTurn(viable), "ajustar-alcance").choices.length, 3);
});

test("las decisiones anteriores cambian qué estrategias se pueden pagar con tiempo", () => {
  let state = started();
  state = nextTurn(chooseZero(state, "esperar-perfecto"));
  state = nextTurn(chooseZero(state, "mensaje-masivo"));
  assert.equal(zeroBalance(state.choices).time, 5);
  const discounted = chooseZero(state, "aceptar-descuento");
  assert.equal(discounted.choices.length, 3);
  assert.equal(zeroBalance(discounted.choices).time, 0);
  assert.equal(zeroBalance(discounted.choices).capital, 120);
});

test("ninguna secuencia que acepta el motor produce horas negativas", () => {
  const completed: ZeroState[] = [];
  const visit = (state: ZeroState) => {
    const sum = zeroBalance(state.choices);
    assert.ok(sum.time >= 0, `Tiempo negativo en ${state.choices.join(", ")}`);
    assert.ok(sum.trust >= 0 && sum.trust <= 100);
    if (state.choices.length === ZERO_CAPITAL_TURNS.length) { completed.push(state); return; }
    const turn = ZERO_CAPITAL_TURNS[state.choices.length];
    for (const option of turn.choices) {
      const next = chooseZero(state, option.id);
      if (next !== state) visit(nextTurn(next));
    }
  };
  visit(started());
  assert.equal(completed.length, 5);
  assert.ok(new Set(completed.map((state) => JSON.stringify(zeroBalance(state.choices)))).size > 1);
});

test("reiniciar archiva el intento y la reflexión sin duplicar un reinicio vacío", () => {
  const initial = nextTurn(chooseZero(started(), "trueque-justo"));
  initial.reflection = "Puedo ofrecer una entrega de cuatro horas y acordar un intercambio justo.";
  const fresh = replayZero(initial);
  assert.equal(fresh.skill, null);
  assert.deepEqual(fresh.choices, []);
  assert.equal(fresh.attempts.length, 1);
  assert.deepEqual(fresh.attempts[0], { skill: "diseno", choices: ["trueque-justo"], reflection: initial.reflection });
  const repeated = replayZero(fresh);
  assert.equal(repeated.attempts.length, 1);
  initial.choices.push("diagnostico-breve");
  assert.deepEqual(fresh.attempts[0].choices, ["trueque-justo"]);
});

test("la normalización recupera solo el prefijo jugable y conserva el texto escrito", () => {
  const imported = normalizeZeroState({
    skill: "redaccion", choices: ["trueque-justo", "diagnostico-breve", "aceptar-descuento"],
    revealed: false, finished: false, reflection: "Mi nota sigue disponible.", attempts: [],
  });
  assert.deepEqual(imported.choices, ["trueque-justo", "diagnostico-breve"]);
  assert.equal(zeroBalance(imported.choices).time, 3);
  assert.equal(imported.reflection, "Mi nota sigue disponible.");
  const outOfOrder = normalizeZeroState({ skill: "organizacion", choices: ["trueque-justo", "ajustar-alcance", "diagnostico-breve"] });
  assert.deepEqual(outOfOrder.choices, ["trueque-justo"]);
  const noSkill = normalizeZeroState({ skill: "otra", choices: ["trueque-justo"], reflection: "Conservar." });
  assert.equal(noSkill.skill, null);
  assert.deepEqual(noSkill.choices, []);
  assert.equal(noSkill.reflection, "Conservar.");
});

test("un respaldo válido conserva el intento activo y su historial", () => {
  let state = nextTurn(chooseZero(started(), "esperar-perfecto"));
  state.reflection = "Mi primera observación.";
  state = replayZero(state);
  state = chooseZero({ ...state, skill: "organizacion" }, "trueque-justo");
  state.reflection = "Mi segundo borrador, todavía abierto.";
  assert.deepEqual(normalizeZeroState(JSON.parse(JSON.stringify(state))), state);
});

test("un recorrido completo recuperado siempre tiene una salida visible", () => {
  const completed = normalizeZeroState({ skill: "diseno", choices: ["trueque-justo", "diagnostico-breve", "ajustar-alcance"], revealed: false, finished: false });
  assert.equal(completed.finished, true, "Sin resultado abierto, tres decisiones deben abrir el cierre y no una pantalla vacía");
  const showingLastResult = normalizeZeroState({ skill: "diseno", choices: completed.choices, revealed: true, finished: false });
  assert.equal(showingLastResult.revealed, true);
  assert.equal(showingLastResult.finished, false);
});

test("una estrategia ajena al escenario no deja la pantalla sin decisiones", () => {
  const recovered = normalizeStrategyState({
    selectedId: "ya-no-existe", revealed: true,
    reason: "Mi razonamiento anterior sigue siendo mío.", reflection: "Y también esta reflexión.",
    explored: ["ya-no-existe", "conocida", "conocida"],
  }, ["conocida", "otra"]);
  assert.equal(recovered.selectedId, null);
  assert.equal(recovered.revealed, false);
  assert.deepEqual(recovered.explored, ["conocida"]);
  assert.equal(recovered.reason, "Mi razonamiento anterior sigue siendo mío.");
  assert.equal(recovered.reflection, "Y también esta reflexión.");
  assert.equal(normalizeStrategyState({ selectedId: null, revealed: true }).revealed, false);
});

test("repetir una estrategia archiva los textos antes de dejar escribir otros", () => {
  const before = {
    ...createStrategyState(), selectedId: "conocida", revealed: true,
    reason: "Esta era mi primera razón.", reflection: "Esta era mi primera aplicación.", explored: ["conocida"],
  };
  const replay = replayStrategy(before);
  assert.equal(replay.selectedId, null);
  assert.equal(replay.revealed, false);
  assert.equal(replay.reason, "");
  assert.equal(replay.reflection, "");
  assert.deepEqual(replay.explored, before.explored);
  assert.deepEqual(replay.attempts, [{ selectedId: "conocida", reason: before.reason, reflection: before.reflection }]);
  const emptyReplay = replayStrategy(replay);
  assert.equal(emptyReplay.attempts.length, 1);
  const second = replayStrategy({ ...replay, selectedId: "otra", reason: "Una razón nueva.", reflection: "Una aplicación diferente.", revealed: true });
  assert.equal(second.attempts.length, 2);
  assert.equal(second.attempts[0].reason, before.reason);
  assert.equal(second.attempts[1].reflection, "Una aplicación diferente.");
});

test("un respaldo de estrategia conserva textos y alternativas ya exploradas", () => {
  const state = replayStrategy({ ...createStrategyState(), selectedId: "conocida", revealed: true, reason: "Primera razón.", reflection: "Primer producto.", explored: ["conocida"] });
  const active = { ...state, selectedId: "otra", reason: "Borrador en curso", reflection: "Anotación con\nvarias líneas." };
  assert.deepEqual(normalizeStrategyState(JSON.parse(JSON.stringify(active)), ["conocida", "otra"]), active);
  const legacy = normalizeStrategyState({ selectedId: "conocida", revealed: true, reason: "Razón antigua", reflection: "Trabajo antiguo", explored: ["conocida"] }, ["conocida"]);
  assert.equal(legacy.reason, "Razón antigua");
  assert.equal(legacy.reflection, "Trabajo antiguo");
  assert.deepEqual(legacy.attempts, []);
});
