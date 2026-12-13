import type { CommunityMission } from "./comunidad-misiones.ts";

type MissionLab = CommunityMission["lab"];
type OfferLab = Extract<MissionLab, { kind: "offer-builder" }>;
type TimeLab = Extract<MissionLab, { kind: "time-lab" }>;
type ChannelLab = Extract<MissionLab, { kind: "channel-inspector" }>;

interface OfferLabState {
  kind: "offer-builder";
  activePieces: string[];
}

interface TimeLabState {
  kind: "time-lab";
  timesPerDay: number;
  minutesEach: number;
}

interface ChannelLabState {
  kind: "channel-inspector";
  fixedChannels: string[];
}

export type MissionLabState = OfferLabState | TimeLabState | ChannelLabState;

function selectedIds(value: unknown, allowedIds: string[], defaults: string[]): string[] {
  // An explicit empty selection is progress too; only a missing/invalid array uses defaults.
  if (!Array.isArray(value)) return [...defaults];
  const allowed = new Set(allowedIds);
  return [...new Set(value.filter((id): id is string => typeof id === "string" && allowed.has(id)))];
}

function selectedPreset(value: unknown, presets: number[], legacyDefault: number): number {
  if (typeof value === "number" && Number.isFinite(value) && presets.includes(value)) return value;
  return presets.includes(legacyDefault) ? legacyDefault : (presets[0] ?? legacyDefault);
}

export function normalizeMissionLabState(lab: OfferLab, value: unknown): OfferLabState;
export function normalizeMissionLabState(lab: TimeLab, value: unknown): TimeLabState;
export function normalizeMissionLabState(lab: ChannelLab, value: unknown): ChannelLabState;
export function normalizeMissionLabState(lab: MissionLab, value: unknown): MissionLabState;
/** Restore only values accepted by this mission; old v2 notebooks may have no lab state. */
export function normalizeMissionLabState(lab: MissionLab, value: unknown): MissionLabState {
  const candidate: Record<string, unknown> = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  // Accept an untagged partial record, but never import another lab kind's selections.
  const saved: Record<string, unknown> = candidate.kind === undefined || candidate.kind === lab.kind ? candidate : {};

  if (lab.kind === "offer-builder") {
    return {
      kind: lab.kind,
      activePieces: selectedIds(
        saved.activePieces,
        lab.pieces.map((piece) => piece.id),
        lab.pieces.filter((piece) => piece.defaultOn).map((piece) => piece.id),
      ),
    };
  }

  if (lab.kind === "time-lab") {
    return {
      kind: lab.kind,
      timesPerDay: selectedPreset(saved.timesPerDay, lab.presetsTimesPerDay, 18),
      minutesEach: selectedPreset(saved.minutesEach, lab.presetsMinutesEach, 6),
    };
  }

  return {
    kind: lab.kind,
    fixedChannels: selectedIds(saved.fixedChannels, lab.contradictions.map((item) => item.id), []),
  };
}
