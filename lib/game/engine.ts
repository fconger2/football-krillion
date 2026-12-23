import { CONFIG } from "../config";
import type { RarityMode, Tier } from "../data/types";

/** Pure match state machine: ready -> playing -> reveal -> playing ... -> done. No React, no clock, no storage. */
export interface RoundResult {
  promptId: string;
  answerId: string | null;
  tier: Tier | null;
  points: number;
  tries: number;
}

export interface MatchState {
  mode: "daily" | "practice";
  /** UTC date the match belongs to; it does not change if midnight passes mid-match. */
  dateKey: string;
  rarity: RarityMode;
  promptIds: string[];
  phase: "ready" | "playing" | "reveal" | "done";
  /** Epoch ms when the current round ends. Absolute, so reloading cannot buy time. */
  deadline: number | null;
  tries: string[];
  results: RoundResult[];
}

export type MatchAction =
  | { type: "start"; now: number }
  | { type: "miss"; input: string }
  | { type: "lock"; answerId: string; tier: Tier; points: number; now: number }
  | { type: "timeout" }
  | { type: "next"; now: number };

export const newMatch = (m: Pick<MatchState, "mode" | "dateKey" | "rarity" | "promptIds">): MatchState => ({
  ...m, phase: "ready", deadline: null, tries: [], results: [],
});

export const roundIndex = (s: MatchState): number =>
  s.phase === "reveal" || s.phase === "done" ? s.results.length - 1 : s.results.length;
export const totalScore = (s: MatchState): number => s.results.reduce((n, r) => n + r.points, 0);

const beginRound = (s: MatchState, now: number): MatchState => ({
  ...s, phase: "playing", deadline: now + CONFIG.secondsPerRound * 1000, tries: [],
});
const endRound = (s: MatchState, answerId: string | null, tier: Tier | null, points: number): MatchState => ({
  ...s, phase: "reveal", deadline: null,
  results: [...s.results, {
    promptId: s.promptIds[s.results.length], answerId, tier,
    points, tries: s.tries.length + (answerId ? 1 : 0),
  }],
});

export function matchReducer(s: MatchState, a: MatchAction): MatchState {
  switch (a.type) {
    case "start":
      return s.phase === "ready" ? beginRound(s, a.now) : s;
    case "miss":
      return s.phase === "playing" ? { ...s, tries: [...s.tries, a.input] } : s;
    case "lock":
      if (s.phase !== "playing" || s.deadline === null) return s;
      return a.now <= s.deadline ? endRound(s, a.answerId, a.tier, a.points) : endRound(s, null, null, 0);
    case "timeout":
      return s.phase === "playing" ? endRound(s, null, null, 0) : s;
    case "next":
      if (s.phase !== "reveal") return s;
      return s.results.length >= s.promptIds.length ? { ...s, phase: "done" } : beginRound(s, a.now);
  }
}
