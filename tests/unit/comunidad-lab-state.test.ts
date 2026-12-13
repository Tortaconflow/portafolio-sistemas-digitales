import assert from "node:assert/strict";
import { test } from "node:test";
import { COMMUNITY_MISSIONS } from "../../src/comunidad-misiones.ts";
import { normalizeMissionLabState } from "../../src/comunidad-lab-state.ts";

const [offerMission, timeMission, channelMission] = COMMUNITY_MISSIONS;
const offer = offerMission.lab;
const time = timeMission.lab;
const channels = channelMission.lab;

if (offer.kind !== "offer-builder" || time.kind !== "time-lab" || channels.kind !== "channel-inspector") {
  throw new Error("Las tres misiones de esta regresión deben conservar sus tipos de laboratorio.");
}

test("un cuaderno v2 anterior sin lab conserva los valores iniciales de las tres prácticas", () => {
  const legacy = JSON.parse(JSON.stringify({
    missions: { [offerMission.id]: { decisionId: "aclarar-oferta", solved: true } },
  }));

  assert.deepEqual(normalizeMissionLabState(offer, legacy.missions[offerMission.id].lab), {
    kind: "offer-builder", activePieces: ["foto-oficio"],
  });
  assert.deepEqual(normalizeMissionLabState(time, undefined), {
    kind: "time-lab", timesPerDay: 18, minutesEach: 6,
  });
  assert.deepEqual(normalizeMissionLabState(channels, undefined), {
    kind: "channel-inspector", fixedChannels: [],
  });
  assert.deepEqual(legacy.missions[offerMission.id], { decisionId: "aclarar-oferta", solved: true });
});

test("el progreso serializado restaura cada laboratorio sin mezclar las tres misiones", () => {
  const before = {
    missions: {
      [offerMission.id]: {
        decisionId: "aclarar-oferta",
        solved: true,
        lab: { kind: "offer-builder", activePieces: ["precio-visible"] },
      },
      [timeMission.id]: { lab: { kind: "time-lab", timesPerDay: 12, minutesEach: 10 } },
      [channelMission.id]: { lab: { kind: "channel-inspector", fixedChannels: ["horario", "contacto"] } },
    },
  };
  const restored = JSON.parse(JSON.stringify(before));

  for (const mission of COMMUNITY_MISSIONS) {
    assert.deepEqual(
      normalizeMissionLabState(mission.lab, restored.missions[mission.id].lab),
      before.missions[mission.id].lab,
      mission.id,
    );
  }
  assert.deepEqual(restored, before, "restaurar la práctica no debe modificar decisiones ni criterio resuelto");

  const changed = normalizeMissionLabState(offer, restored.missions[offerMission.id].lab);
  changed.activePieces.push("foto-oficio");
  assert.deepEqual(restored, before, "las selecciones restauradas no comparten el array guardado");
  assert.equal(normalizeMissionLabState(time, restored.missions[timeMission.id].lab).timesPerDay, 12);
});

test("quitar todas las selecciones se conserva como vacío explícito después de serializar", () => {
  const emptyOffer = JSON.parse(JSON.stringify({ kind: "offer-builder", activePieces: [] }));
  const emptyChannels = JSON.parse(JSON.stringify({ kind: "channel-inspector", fixedChannels: [] }));
  assert.deepEqual(normalizeMissionLabState(offer, emptyOffer).activePieces, []);
  assert.deepEqual(normalizeMissionLabState(channels, emptyChannels).fixedChannels, []);
});

test("los identificadores ajenos o repetidos no alteran los contadores de la práctica", () => {
  assert.deepEqual(normalizeMissionLabState(offer, {
    activePieces: ["precio-visible", "precio-visible", "horario", 12, null, "foto-oficio", "__proto__"],
  }), { kind: "offer-builder", activePieces: ["precio-visible", "foto-oficio"] });
  assert.deepEqual(normalizeMissionLabState(channels, {
    fixedChannels: ["contacto", "contacto", "foto-oficio", false, "horario"],
  }), { kind: "channel-inspector", fixedChannels: ["contacto", "horario"] });
  assert.deepEqual(normalizeMissionLabState(offer, { activePieces: ["identificador-antiguo"] }).activePieces, []);
});

test("los valores corruptos y los presets inválidos vuelven a valores admitidos por la misión", () => {
  for (const raw of [null, false, 42, "estado roto", [], ["foto-oficio"]]) {
    assert.deepEqual(normalizeMissionLabState(offer, raw).activePieces, ["foto-oficio"]);
    assert.deepEqual(normalizeMissionLabState(time, raw), { kind: "time-lab", timesPerDay: 18, minutesEach: 6 });
    assert.deepEqual(normalizeMissionLabState(channels, raw).fixedChannels, []);
  }
  for (const timesPerDay of [NaN, Infinity, -1, 0, 12.5, 13, "12", {}, []]) {
    assert.deepEqual(normalizeMissionLabState(time, { timesPerDay, minutesEach: 10 }), {
      kind: "time-lab", timesPerDay: 18, minutesEach: 10,
    });
  }
  assert.deepEqual(normalizeMissionLabState(time, { timesPerDay: 12, minutesEach: "10" }), {
    kind: "time-lab", timesPerDay: 12, minutesEach: 6,
  });
  assert.deepEqual(normalizeMissionLabState({
    ...time, presetsTimesPerDay: [7, 11], presetsMinutesEach: [2, 8],
  }, {}), { kind: "time-lab", timesPerDay: 7, minutesEach: 2 });
});

test("un estado etiquetado para otro tipo de laboratorio no se aplica a la misión", () => {
  assert.deepEqual(normalizeMissionLabState(offer, {
    kind: "channel-inspector", activePieces: ["precio-visible"], fixedChannels: ["horario"],
  }), { kind: "offer-builder", activePieces: ["foto-oficio"] });
  assert.deepEqual(normalizeMissionLabState(time, {
    kind: "offer-builder", timesPerDay: 12, minutesEach: 10,
  }), { kind: "time-lab", timesPerDay: 18, minutesEach: 6 });
  assert.deepEqual(normalizeMissionLabState(channels, {
    kind: "time-lab", fixedChannels: ["horario"],
  }), { kind: "channel-inspector", fixedChannels: [] });
});

