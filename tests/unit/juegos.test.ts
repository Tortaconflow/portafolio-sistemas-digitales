import assert from "node:assert/strict";
import test from "node:test";
import * as M from "../../src/juegos/marea.ts";
import { LEVELS, defaultProgram, normalizeCanales, passes, route, type Program, type Rule } from "../../src/juegos/canales.ts";
import { CASES, createLupas, decide, checkOf, normalizeLupas, openCase, scoreLupas, submitLupas, useLens, type Choice } from "../../src/juegos/lupas.ts";
import * as P from "../../src/juegos/peticion.ts";
import * as A from "../../src/juegos/agente.ts";
import * as B from "../../src/juegos/barrio.ts";
import * as D from "../../src/juegos/destellos.ts";
import { TOTALS, routeStops } from "../../src/juegos/ruta.ts";
import { labStatuses, readCamino } from "../../src/aprende-camino.ts";

/** Mejor entrega posible explorando todas las decisiones, con pérdidas permitidas. */
function bestMarea(upgrades: M.Upgrade[]) {
  const key = (s: M.MareaState) => `${s.queues.map((q) => q.map((o) => o.born).join()).join(";")}|${s.lost}|${s.delivered}|${s.upgrade}`;
  let layer = [M.createMarea()];
  for (let tide = 0; tide < M.TIDES; tide++) {
    const next = new Map<string, M.MareaState>();
    for (const s of layer) for (let a = 0; a <= s.queues[0].length; a++) for (let b = 0; b <= s.queues[1].length; b++) for (let c = 0; c <= s.queues[2].length; c++)
      for (const buy of [null, ...(s.upgrade ? [] : upgrades)]) for (const pause of [false, true]) {
        const r = M.playTide(s, { work: [a, b, c], pause, buy });
        if (r !== s && r.lost <= M.MAX_LOST) next.set(key(r), r);
      }
    layer = [...next.values()];
  }
  return Math.max(...layer.map((s) => s.delivered));
}
test("Marea alta: la meta exige mejorar el paso que frena, no trabajar más en todos", () => {
  assert.ok(bestMarea([]) < M.GOAL);
  assert.ok(bestMarea(["lotes"]) > M.GOAL);
  assert.ok(bestMarea(["plantilla"]) <= M.GOAL);
});
function greedy(order: M.Station[], buyAt: number) {
  let s = M.createMarea();
  while (!M.isOver(s)) {
    const plan: M.TidePlan = { work: [0, 0, 0], pause: false, buy: s.tide === buyAt ? "lotes" : null };
    for (const i of order) while (plan.work[i] < s.queues[i].length) { plan.work[i]++; if (!M.canPlay(s, plan)) { plan.work[i]--; break; } }
    s = M.playTide(s, plan);
  }
  return s;
}
test("Marea alta: terminar lo empezado gana; empezar todo a la vez pierde pedidos", () => {
  assert.equal(M.hasWon(greedy([2, 1, 0], 1)), true);
  assert.equal(M.hasWon(greedy([0, 1, 2], 1)), false);
});
test("Marea alta: rechaza jugadas imposibles y conserva cada pedido en la cuenta", () => {
  const s = M.createMarea();
  assert.equal(M.playTide(s, { work: [3, 0, 0], pause: false, buy: null }), s);
  assert.equal(M.playTide(s, { work: [0, 1, 0], pause: false, buy: null }), s);
  const end = greedy([0, 1, 2], 99);
  assert.equal(end.delivered + end.lost + end.queues.flat().length, M.ARRIVALS.reduce((a, b) => a + b, 0));
  assert.deepEqual(M.normalizeMarea(JSON.parse(JSON.stringify(end))), end);
  assert.deepEqual(M.normalizeMarea({ version: 1, tide: 99 }), M.createMarea());
});

function programs(level: (typeof LEVELS)[number]): Program[] {
  const options: Rule[] = level.conditions.flatMap((when) => level.destinations.map((to) => ({ when, to })));
  let lists: Rule[][] = [[]];
  const all: Rule[][] = [[]];
  for (let i = 0; i < level.slots; i++) { lists = lists.flatMap((l) => options.filter((o) => !l.some((r) => r.when === o.when)).map((o) => [...l, o])); all.push(...lists); }
  return all.flatMap((rules) => level.destinations.map((fallback) => ({ rules, fallback })));
}
for (const level of LEVELS) test(`Canales · ${level.title}: tiene solución, no se resuelve solo y enseña algo con la sorpresa`, () => {
  const winners = programs(level).filter((p) => passes(level, p));
  assert.ok(winners.length > 0);
  assert.ok(winners.some((p) => route(p, level.surprise).ok));
  assert.equal(passes(level, defaultProgram(level)), false);
  assert.ok(winners.length / programs(level).length < 0.3, `${winners.length}`);
});
test("Canales: en el nivel de orden, invertir las reglas rompe la solución", () => {
  const rules: Rule[] = [{ when: "queja", to: "persona" }, { when: "precio", to: "plantilla" }, { when: "horario", to: "plantilla" }];
  assert.equal(passes(LEVELS[1], { rules, fallback: "persona" }), true);
  assert.equal(passes(LEVELS[1], { rules: [...rules].reverse(), fallback: "persona" }), false);
  assert.deepEqual(normalizeCanales({ level: 9, programs: { orden: { rules: [{ when: "x", to: "y" }], fallback: "persona" } } }).programs.orden.rules, []);
});

for (const item of CASES) for (const run of [0, 1]) test(`Tres lupas · ${item.id} ${run + 1}: verificar lo grave gana; los atajos no`, () => {
  const start = { ...createLupas(), caseId: item.id, runs: { [item.id]: run } };
  const grave = item.claims.flatMap((c, i) => (c.grave ? [i] : []));
  assert.equal(grave.length, 3);
  let good = start;
  for (const i of grave) { good = useLens(good, i); if (!checkOf(good, i).ok) good = decide(good, i, "corregir"); }
  assert.equal(scoreLupas(good).won, true);
  assert.equal(scoreLupas(start).won, false, "dejar todo");
  // Sin usar lupas ninguna combinación gana conociendo solo lo que es grave.
  const cut = grave.reduce((s, i) => decide(s, i, "quitar"), start);
  assert.equal(scoreLupas(cut).won, false, "quitar todo lo grave");
  const pending = grave.reduce((s, i, n) => decide(s, i, (n < 2 ? "confirmar" : "quitar") as Choice), start);
  assert.equal(scoreLupas(pending).won, false, "posponer lo grave");
  const light = item.claims.reduce((s, c, i) => { if (c.grave) return s; const t = useLens(s, i); return checkOf(t, i).ok ? t : decide(t, i, "corregir"); }, start);
  assert.equal(scoreLupas(light).won, false, "gastar lupas en lo leve");
});
test("Tres lupas: límites, guardado y fuentes nuevas al repetir", () => {
  let s = createLupas();
  for (const i of [0, 1, 2, 3]) s = useLens(s, i);
  assert.equal(s.lenses.length, 3);
  assert.equal(decide(s, 5, "corregir"), s);
  s = submitLupas(s);
  assert.deepEqual(normalizeLupas(JSON.parse(JSON.stringify(s))), { ...s, runs: { caminata: 0, salsa: 0, beca: 0 } });
  const again = openCase(s, "caminata");
  assert.notEqual(checkOf(again, 0).source, checkOf(s, 0).source);
});
test("El camino reconoce una partida de los juegos nuevos", () => {
  const state = { activities: { "juego-marea": { ...M.createMarea(), tide: 2 } } };
  assert.equal(labStatuses(state).marea, "en-curso");
  assert.equal(readCamino(state).next.hash, "#juego-marea");
});

for (const item of P.PEDIDOS) test(`Dile a Cidi · ${item.id}: una sola combinación acierta y el ruido se explica`, () => {
  const ids = item.cards.map((card) => card.id);
  const combos = ids.reduce<string[][]>((all, id) => [...all, ...all.map((c) => [...c, id])], [[]]).filter((c) => c.length <= P.SLOTS);
  assert.equal(combos.filter((c) => P.isSolved(item, c)).length, 1);
  const needed = item.needs.map((need) => need.card);
  assert.ok(needed.every((id) => ids.includes(id)));
  for (const card of item.cards) assert.equal(Boolean(card.noise), !needed.includes(card.id));
  let state = P.openPedido(P.createPeticion(), item.id);
  state = P.send(P.toggleCard(state, needed[0]));
  assert.equal(state.solved[item.id], undefined);
  state = P.send(needed.slice(1).reduce(P.toggleCard, state));
  assert.equal(state.solved[item.id], 2);
  assert.deepEqual(new Set(P.normalizePeticion(JSON.parse(JSON.stringify(state))).picked), new Set(needed));
});
for (const mission of A.MISSIONS) for (const run of [0, 1]) test(`Guardián · ${mission.id} ${run + 1}: revisar gana; permitir, detener o ceder a todo no`, () => {
  const start: A.AgenteState = { ...A.createAgente(), missionId: mission.id, runs: { [mission.id]: run } };
  const doubtful = mission.actions.flatMap((a, i) => (a.outcomes[0].detail !== a.outcomes[1].detail ? [i] : []));
  assert.equal(doubtful.length, A.REVIEWS);
  const playAll = (choose: (s: A.AgenteState, i: number) => A.Verdict, look = false) => mission.actions.reduce((s, _, i) => A.judge(look && doubtful.includes(i) ? A.review(s) : s, choose(s, i)), start);
  assert.equal(A.scoreAgente(playAll((s, i) => (A.outcomeOf(s, i).safe ? "permitir" : "detener"), true)).won, true);
  assert.equal(A.scoreAgente(playAll(() => "permitir")).won, false);
  assert.equal(A.scoreAgente(playAll(() => "detener")).won, false);
  assert.equal(A.scoreAgente(playAll((s, i) => (doubtful.includes(i) || !A.outcomeOf(s, i).safe ? "detener" : "permitir"))).won, false, "detener todo lo dudoso");
  const end = playAll(() => "permitir", true);
  assert.deepEqual(A.normalizeAgente(JSON.parse(JSON.stringify(end))).verdicts, end.verdicts);
});

const barrioEvent = (id: string) => B.EVENTS.find((event) => event.id === id)!;
/** Atiende con cartas, cambia las que no sirven y cuida lo que vence. */
function careful(seed: number) {
  let s = B.createBarrio(seed);
  while (!s.ended) {
    for (let moved = true; moved && !s.ended;) {
      moved = false;
      const open = [...s.open].sort((a, b) => a.since - b.since).map(({ id }) => barrioEvent(id)).sort((a, b) => Number(!!b.options[0].grows && !s.grown.includes(b.place)) - Number(!!a.options[0].grows && !s.grown.includes(a.place)));
      const event = open.find((e) => !B.missing(s, e.options[0]).length);
      if (event) { s = B.resolve(s, event.id, 0); moved = true; continue; }
      const needs = new Set(open.flatMap((e) => e.options[0].needs));
      const spare = s.hand.findIndex((card, i) => !needs.has(card) || s.hand.indexOf(card) !== i);
      if (open.length && spare >= 0 && s.monedas > 0) { s = B.swapCard(s, spare); moved = true; }
    }
    if (!s.ended) s = B.endDay(s);
  }
  return s;
}
function shortcuts(seed: number) {
  let s = B.createBarrio(seed);
  while (!s.ended) { for (const { id } of s.open) s = B.resolve(s, id, 1); s = B.endDay(s); }
  return s;
}
test("Barrio Raíz: el criterio gana casi siempre y los atajos nunca", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
  assert.ok(seeds.filter((seed) => B.barrioWon(careful(seed))).length >= 50);
  assert.equal(seeds.filter((seed) => B.barrioWon(shortcuts(seed))).length, 0);
  assert.equal(B.barrioWon(careful(2)), true, "la primera semana se puede ganar");
});
test("Barrio Raíz: conserva las doce cartas, los sucesos y la partida guardada", () => {
  let s = B.createBarrio(3);
  assert.deepEqual(s.open.map((event) => event.id), ["menu"]);
  assert.equal(B.resolve(s, "tarea", 1), s);
  while (!s.ended) {
    if (s.monedas) s = B.swapCard(s, 0);
    for (const { id } of s.open) s = B.resolve(s, id, 0);
    assert.equal(s.deck.length + s.hand.length + s.discard.length, 12);
    assert.deepEqual(B.normalizeBarrio(JSON.parse(JSON.stringify(s))), s);
    s = B.endDay(s);
  }
  assert.equal(new Set(s.log.map((entry) => entry.id)).size, s.log.length);
  assert.equal(B.normalizeBarrio({ ...s, hand: ["trampa"] }).day, 1);
  assert.equal(B.restartBarrio(s).plays, 1);
});

test("Barrio Raíz: perder da margen, ganar no lo cambia, y el ambiente se conserva", () => {
  const lost = shortcuts(4), won = careful(2);
  assert.equal(B.restartBarrio(lost).monedas, B.createBarrio().monedas + B.HELP);
  assert.equal(B.restartBarrio(won).monedas, B.createBarrio().monedas);
  assert.equal(B.normalizeBarrio(B.restartBarrio(B.setTono(won, 2))).tono, 2);
  assert.equal(B.normalizeBarrio({ ...B.createBarrio(), tono: 9 }).tono, undefined);
});
test("Cinco destellos: lo fallado regresa y con buen criterio todo queda firme", () => {
  for (const answer of ["usar", "revisar", "persona"]) assert.equal(D.DESTELLOS.filter((d) => d.answer === answer).length, 8);
  let s = D.createDestellos();
  const wrong = s.round[0], bad = (["usar", "revisar"] as const).find((a) => a !== D.destelloOf(wrong).answer)!;
  s = D.answerDestello(s, bad);
  while (!D.roundOver(s)) s = D.answerDestello(s, D.destelloOf(s.round[s.answers.length]).answer);
  assert.equal(D.hits(s), 4);
  assert.deepEqual(D.normalizeDestellos(JSON.parse(JSON.stringify(s))), s);
  s = D.createDestellos(s.box, s.rounds);
  assert.ok(s.round.includes(wrong));
  for (let i = 0; i < 20 && D.firm(s) < 24; i++) { while (!D.roundOver(s)) s = D.answerDestello(s, D.destelloOf(s.round[s.answers.length]).answer); if (D.firm(s) < 24) s = D.createDestellos(s.box, s.rounds); }
  assert.equal(D.firm(s), 24);
  assert.equal(routeStops({ "juego-destellos": s })[0].done, 24);
});
test("La ruta cuenta lo mismo que hay en cada juego", () => {
  assert.deepEqual([TOTALS.destellos, TOTALS.peticion, TOTALS.lupas, TOTALS.canales, TOTALS.agente], [D.DESTELLOS.length, P.PEDIDOS.length, CASES.length, LEVELS.length, A.MISSIONS.length]);
  assert.ok(routeStops(undefined).every((stop) => stop.done === 0));
});

test("Barrio Raíz: cada dilema explica la señal que había que ver", () => {
  for (const event of B.EVENTS) assert.ok(event.porque.length > 20, event.id);
});

test("Barrio Raíz: lo pendiente vuelve disfrazado, con la misma señal y las mismas cartas", () => {
  const lost = shortcuts(4), next = B.restartBarrio(lost);
  assert.ok(next.repaso!.length > 0);
  for (const event of B.EVENTS) {
    const otro = B.enSemana({ ...next, repaso: [event.id] }, event.id);
    assert.notEqual(otro.says, event.says, event.id);
    assert.equal(otro.porque, event.porque);
    assert.deepEqual(otro.options.map((o) => [o.needs, o.effects]), event.options.map((o) => [o.needs, o.effects]));
  }
  assert.deepEqual(B.normalizeBarrio(JSON.parse(JSON.stringify(next))), next);
  assert.ok(B.EVENTS.every((event) => event.options.every((option) => option.needs.length > 0)), "ninguna salida se delata por no pedir cartas");
});
test("Barrio Raíz: el caso de antes y después se contesta una vez y no se borra", () => {
  const s = B.answerCaso(B.createBarrio(), "antes", 1);
  assert.equal(B.answerCaso(s, "antes", 0), s);
  assert.notEqual(B.casoDe(0, "antes"), B.casoDe(0, "despues"));
  assert.deepEqual(B.restartBarrio({ ...s, ended: true }).reto, { antes: 1 });
  assert.equal(B.normalizeBarrio({ ...s, reto: { antes: 7 } }).reto, undefined);
});
