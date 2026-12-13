import assert from "node:assert/strict";
import test from "node:test";
import { INITIAL_SKILLS, type InitialSkillId } from "../../src/lab-zero-capital.ts";
import {
  advanceZeroJourney, chooseZeroJourney, createZeroJourney, getZeroEnding, getZeroHistory,
  getZeroLedger, getZeroScene, getZeroSelectedChoice, normalizeZeroJourney, replayZeroJourney,
  type ZeroJourneyState,
} from "../../src/aprende-zero-journey.ts";

const started = (skill: InitialSkillId = "diseno"): ZeroJourneyState => ({ ...createZeroJourney(), skill });
const play = (ids: string[], skill: InitialSkillId = "diseno"): ZeroJourneyState => ids.reduce((state, id) => {
  const selected = chooseZeroJourney(state, id);
  assert.notEqual(selected, state, `Debe poder elegir ${id} después de ${state.choices.join(", ")}`);
  return advanceZeroJourney(selected);
}, started(skill));

test("el recorrido exige habilidad, orden y lectura de la consecuencia antes de seguir", () => {
  const empty = createZeroJourney();
  assert.equal(chooseZeroJourney(empty, "trueque-impresiones"), empty);
  assert.equal(getZeroScene(empty), null);
  const initial = started();
  assert.equal(chooseZeroJourney(initial, "entregar-inicial"), initial);
  assert.equal(chooseZeroJourney(initial, "inexistente"), initial);
  assert.equal(advanceZeroJourney(initial), initial);
  const first = chooseZeroJourney(initial, "trueque-impresiones");
  assert.equal(getZeroScene(first)?.turn, 1);
  assert.equal(getZeroSelectedChoice(first)?.id, "trueque-impresiones");
  assert.equal(chooseZeroJourney(first, "mostrar-entrega"), first);
  const second = advanceZeroJourney(first);
  assert.equal(getZeroScene(second)?.turn, 2);
  assert.equal(getZeroSelectedChoice(second), null);
  assert.deepEqual(initial.choices, []);
});

test("un trueque cubre impresiones con entrega y horas, pero no crea efectivo", () => {
  const state = play(["trueque-impresiones"]);
  const balance = getZeroLedger(state);
  assert.equal(balance.cash, 0);
  assert.equal(balance.needCovered, true);
  assert.equal(balance.hours, 6);
  assert.equal(balance.hoursSpent, 4);
  assert.equal(balance.hoursReserved, 0);
  assert.deepEqual(balance.commitments, []);
  assert.equal(balance.evidence.length, 1);
  assert.match(getZeroHistory(state)[0].consequence, /haces la entrega y recibes tus impresiones/);
});

test("una muestra no se convierte en una entrega contratada ni en una necesidad cubierta", () => {
  const state = play(["muestra-propia"]);
  assert.equal(getZeroLedger(state).cash, 0);
  assert.equal(getZeroLedger(state).needCovered, false);
  assert.equal(getZeroScene(state)?.id, "desde-una-muestra");
  assert.match(getZeroScene(state)!.situation, /Aún no hay una entrega contratada/);
  assert.notEqual(getZeroScene(state)?.id, getZeroScene(play(["trueque-impresiones"]))?.id);
});

test("sin respuesta a la publicación no aparece un pedido ni opciones de cobrarlo", () => {
  const state = play(["muestra-propia", "publicar-permitido"]);
  const scene = getZeroScene(state)!;
  assert.equal(scene.id, "sin-acuerdo-todavia");
  assert.match(scene.situation, /no hay un pedido confirmado/);
  assert.ok(!scene.choices.some((choice) => choice.id === "entregar-inicial" || choice.id === "entregar-completo" || choice.id === "acordar-anticipo"));
  assert.equal(chooseZeroJourney(state, "entregar-inicial"), state);
  const closed = advanceZeroJourney(chooseZeroJourney(state, "cerrar-semana"));
  assert.equal(closed.finished, true);
  assert.equal(getZeroLedger(closed).cash, 0);
  assert.equal(getZeroLedger(closed).hours, 7);
  assert.equal(getZeroLedger(closed).needCovered, false);
  assert.deepEqual(getZeroLedger(closed).commitments, []);
  assert.match(getZeroEnding(closed).summary, /no mide tu valor/);
});

test("mostrar un trabajo consigue una conversación, y cobrar exige la entrega posterior", () => {
  const state = play(["trueque-impresiones", "mostrar-entrega"]);
  assert.equal(getZeroLedger(state).cash, 0);
  assert.equal(getZeroLedger(state).hours, 4);
  assert.match(getZeroHistory(state)[1].consequence, /Todavía no contrata ni paga/);
  assert.equal(chooseZeroJourney(state, "entregar-completo"), state, "Cinco horas no caben en cuatro");
  const delivered = play(["trueque-impresiones", "mostrar-entrega", "entregar-inicial"]);
  assert.equal(getZeroLedger(delivered).cash, 250);
  assert.equal(getZeroLedger(delivered).hours, 1);
  assert.equal(getZeroLedger(delivered).hoursSpent, 9);
  assert.equal(getZeroLedger(delivered).needCovered, true);
  assert.deepEqual(getZeroLedger(delivered).commitments, []);
  assert.match(getZeroHistory(delivered)[2].consequence, /produces, la revisan y se completa el pago/);
});

test("conservar horas habilita otra entrega sin asumir que las impresiones ya se pagaron", () => {
  const state = play(["muestra-propia", "escuchar-necesidad", "entregar-completo"]);
  const ledger = getZeroLedger(state);
  assert.equal(ledger.cash, 400);
  assert.equal(ledger.hours, 1);
  assert.equal(ledger.needCovered, false);
  assert.match(getZeroEnding(state).summary, /Las impresiones siguen pendientes/);
  assert.equal(getZeroEnding(state).id, "entrega-completa");
});

test("un anticipo reserva trabajo y registra obligación, saldo y horas por separado", () => {
  const state = play(["trueque-impresiones", "mostrar-entrega", "acordar-anticipo"]);
  const ledger = getZeroLedger(state);
  assert.equal(ledger.cash, 100);
  assert.equal(ledger.hours, 0);
  assert.equal(ledger.hoursSpent, 7);
  assert.equal(ledger.hoursReserved, 3);
  assert.equal(ledger.commitments.length, 1);
  assert.equal(ledger.commitments[0].advance, 100);
  assert.equal(ledger.commitments[0].hours, 3);
  assert.match(ledger.commitments[0].label, /\$150/);
  assert.equal(getZeroEnding(state).id, "anticipo");
  assert.match(getZeroEnding(state).summary, /Aún debes producir y revisar/);
  assert.match(getZeroEnding(state).summary, /\$150 restantes/);
  assert.equal(ledger.evidence.length, 1, "El anticipo no inventa una segunda entrega");
});

test("decir no deja un camino sin muestra y puede terminar en un intercambio distinto", () => {
  const state = play(["rechazar-difusion"]);
  assert.equal(getZeroScene(state)?.id, "despues-de-decir-no");
  assert.equal(getZeroLedger(state).evidence.length, 0);
  const proposal = play(["rechazar-difusion", "buscar-trueque"]);
  assert.equal(getZeroLedger(proposal).needCovered, false, "Consultar no equivale a recibir impresiones");
  const exchanged = play(["rechazar-difusion", "buscar-trueque", "completar-trueque"]);
  assert.equal(getZeroLedger(exchanged).needCovered, true);
  assert.equal(getZeroLedger(exchanged).cash, 0);
  assert.equal(getZeroLedger(exchanged).hours, 5);
  const declined = play(["rechazar-difusion", "buscar-trueque", "declinar-trueque"]);
  assert.equal(getZeroLedger(declined).needCovered, false);
  assert.equal(getZeroLedger(declined).hours, 8);
  assert.deepEqual(getZeroLedger(declined).commitments, []);
});

test("una consulta puede quedar sin confirmar y no reserva trabajo ni suma efectivo", () => {
  const state = play(["muestra-propia", "compartir-muestra", "pedir-acuerdo"]);
  assert.equal(getZeroLedger(state).cash, 0);
  assert.equal(getZeroLedger(state).hours, 6);
  assert.deepEqual(getZeroLedger(state).commitments, []);
  assert.equal(getZeroEnding(state).id, "propuesta-pendiente");
  assert.match(getZeroEnding(state).summary, /sin confirmar/);
  const alreadyExchanged = play(["trueque-impresiones", "abrir-consulta", "pedir-acuerdo"]);
  assert.equal(getZeroEnding(alreadyExchanged).id, "propuesta-pendiente", "Cubrir impresiones no oculta una propuesta sin confirmar");
  assert.match(getZeroEnding(alreadyExchanged).summary, /impresiones ya quedaron cubiertas/);
  assert.match(getZeroEnding(alreadyExchanged).summary, /propuesta sigue sin confirmar/);
});

test("las tres habilidades cambian el producto y la evidencia concreta", () => {
  const expected = { diseno: /precios legibles/, redaccion: /aviso breve/, organizacion: /ordenar pedidos/ };
  for (const skill of INITIAL_SKILLS) {
    const state = play(["trueque-impresiones"], skill.id);
    assert.match(getZeroHistory(state)[0].consequence, expected[skill.id]);
    assert.match(getZeroLedger(state).evidence[0], expected[skill.id]);
  }
});

test("todas las secuencias alcanzables respetan recursos, cobros y una salida digna", () => {
  const endings = new Set<string>();
  let completed = 0;
  for (const skill of INITIAL_SKILLS) {
    const walk = (state: ZeroJourneyState) => {
      const ledger = getZeroLedger(state);
      assert.ok(ledger.hours >= 0 && ledger.hours <= 10);
      assert.ok(ledger.cash >= 0);
      assert.equal(ledger.hours + ledger.hoursSpent + ledger.hoursReserved, 10);
      assert.equal(ledger.hoursReserved, ledger.commitments.reduce((sum, c) => sum + c.hours, 0));
      assert.ok(ledger.commitments.reduce((sum, c) => sum + c.advance, 0) <= ledger.cash);
      if (state.choices.length < 3) assert.equal(ledger.cash, 0, "Ninguna preparación o consulta se cobra");
      if (state.finished) {
        completed += 1;
        endings.add(getZeroEnding(state).id);
        assert.equal(state.choices.length, 3);
        assert.equal(getZeroScene(state), null);
        assert.equal(getZeroHistory(state).length, 3);
        if (ledger.cash > 0) assert.ok(["entregar-inicial", "entregar-completo", "entregar-piloto", "acordar-anticipo"].includes(state.choices[2]));
        assert.equal(chooseZeroJourney(state, "cerrar-semana"), state);
        return;
      }
      const scene = getZeroScene(state)!;
      assert.ok(scene.choices.some((choice) => choice.hours <= ledger.hours), "Ninguna ruta deja a la persona atrapada");
      if (scene.turn === 3) assert.ok(scene.choices.some((choice) => choice.hours === 0), "Se puede cerrar o declinar sin costo adicional");
      for (const choice of scene.choices) {
        const next = chooseZeroJourney(state, choice.id);
        if (choice.hours > ledger.hours) assert.equal(next, state);
        else walk(advanceZeroJourney(next));
      }
    };
    walk(started(skill.id));
  }
  assert.equal(completed, 78);
  assert.ok(endings.has("anticipo") && endings.has("necesidad-cubierta") && endings.has("propuesta-pendiente") && endings.has("limite"));
});

test("la recuperación conserva textos y solo acepta el prefijo causal y financiable", () => {
  const restored = normalizeZeroJourney({
    ...started(), choices: ["trueque-impresiones", "mostrar-entrega", "entregar-completo"],
    revealed: false, finished: true, reflection: "Mi nota\ncon dos líneas.",
  });
  assert.deepEqual(restored.choices, ["trueque-impresiones", "mostrar-entrega"]);
  assert.equal(restored.reflection, "Mi nota\ncon dos líneas.");
  assert.equal(restored.finished, false);
  assert.equal(getZeroLedger(restored).cash, 0);
  const outOfBranch = normalizeZeroJourney({ ...started(), choices: ["muestra-propia", "publicar-permitido", "entregar-inicial"], reflection: "Conservar también." });
  assert.deepEqual(outOfBranch.choices, ["muestra-propia", "publicar-permitido"]);
  assert.equal(outOfBranch.reflection, "Conservar también.");
  assert.equal(getZeroLedger({ skill: "diseno", choices: ["entregar-completo"] }).cash, 0);
  assert.deepEqual(normalizeZeroJourney([]), createZeroJourney());
  assert.deepEqual(normalizeZeroJourney(null), createZeroJourney());
});

test("recuperar tres decisiones abre el resultado o el cierre, sin permitir un cierre prematuro", () => {
  const path = ["muestra-propia", "publicar-permitido", "cerrar-semana"];
  const closing = normalizeZeroJourney({ ...started(), choices: path, finished: false, revealed: false });
  assert.equal(closing.finished, true);
  const feedback = normalizeZeroJourney({ ...started(), choices: path, finished: false, revealed: true });
  assert.equal(feedback.finished, false);
  assert.equal(getZeroScene(feedback)?.turn, 3);
  assert.equal(getZeroSelectedChoice(feedback)?.id, "cerrar-semana");
  assert.equal(advanceZeroJourney(feedback).finished, true);
  assert.equal(normalizeZeroJourney({ ...started(), choices: ["muestra-propia"], finished: true }).finished, false);
});

test("repetir conserva el historial y reflexión, sin mutar el intento anterior ni duplicar uno vacío", () => {
  const state = { ...play(["muestra-propia", "publicar-permitido", "cerrar-semana"]), reflection: "Mi acuerdo sería pequeño y con una revisión." };
  const next = replayZeroJourney(state);
  assert.equal(next.skill, null);
  assert.deepEqual(next.choices, []);
  assert.equal(next.attempts.length, 1);
  assert.deepEqual(next.attempts[0], { skill: "diseno", choices: state.choices, reflection: state.reflection });
  state.choices.push("alteración ajena");
  assert.equal(next.attempts[0].choices.length, 3);
  assert.equal(replayZeroJourney(next).attempts.length, 1);
  const draft = replayZeroJourney({ ...started("redaccion"), reflection: "Una reflexión aún sin decisiones." });
  assert.equal(draft.attempts[0].reflection, "Una reflexión aún sin decisiones.");
});

test("el respaldo JSON conserva anticipo, ruta y reflexiones al reconstruir, sin guardar saldos manipulables", () => {
  const first = { ...play(["rechazar-difusion", "buscar-trueque", "declinar-trueque"], "organizacion"), reflection: "No aceptaría una entrega abierta." };
  const reset = replayZeroJourney(first);
  const active = { ...play(["trueque-impresiones", "mostrar-entrega", "acordar-anticipo"], "redaccion"), reflection: "Quedan tres horas reservadas.", attempts: reset.attempts };
  assert.deepEqual(normalizeZeroJourney(JSON.parse(JSON.stringify(active))), active);
  assert.deepEqual(getZeroLedger(normalizeZeroJourney(JSON.parse(JSON.stringify(active)))), getZeroLedger(active));
  const forged = normalizeZeroJourney({ ...active, cash: 999999, hours: 1000 });
  assert.equal(getZeroLedger(forged).cash, 100);
  assert.equal(getZeroLedger(forged).hours, 0);
});

test("los intentos importados validan su ruta y conservan sus reflexiones", () => {
  const restored = normalizeZeroJourney({ ...createZeroJourney(), attempts: [
    { skill: "diseno", choices: ["muestra-propia", "entregar-completo"], reflection: "Una reflexión de un intento interrumpido." },
    { skill: "redaccion", choices: [], reflection: "Un borrador aún sin decisiones." },
    null,
  ] });
  assert.equal(restored.attempts.length, 2);
  assert.deepEqual(restored.attempts[0].choices, ["muestra-propia"]);
  assert.equal(restored.attempts[0].reflection, "Una reflexión de un intento interrumpido.");
  assert.equal(restored.attempts[1].reflection, "Un borrador aún sin decisiones.");
  const future = normalizeZeroJourney({ ...started(), version: 3, choices: ["trueque-impresiones"], reflection: "No reinterpretar este texto." });
  assert.equal(future.skill, null);
  assert.deepEqual(future.choices, []);
  assert.equal(future.reflection, "No reinterpretar este texto.");
});
