import { CONFIG } from "../config";
import type { RarityMode } from "../data/types";
import { previousDateKey } from "./daily";
import { totalScore, type MatchState } from "./engine";

export interface Stats {
  streak: number;
  bestStreak: number;
  lastCompleted: string | null;
  played: number;
  totalPoints: number;
  bestDaily: number;
  practicePlayed: number;
  bestPractice: number;
  /** Count of rounds by tier; index 0 is a miss. */
  tiers: number[];
}
export interface Settings { practiceRarity: RarityMode; haptics: boolean }
export interface Save { version: 1; daily: MatchState | null; stats: Stats; settings: Settings; recentPractice: string[] }

const KEY = "football-krillion";

export const emptySave = (): Save => ({
  version: 1, daily: null, recentPractice: [],
  stats: { streak: 0, bestStreak: 0, lastCompleted: null, played: 0, totalPoints: 0, bestDaily: 0, practicePlayed: 0, bestPractice: 0, tiers: [0, 0, 0, 0, 0, 0] },
  settings: { practiceRarity: CONFIG.practiceRarityDefault, haptics: true },
});

function validMatch(m: MatchState | null | undefined): m is MatchState {
  return !!m && m.mode === "daily" && typeof m.dateKey === "string" && Array.isArray(m.promptIds) &&
    m.promptIds.length === CONFIG.roundsPerMatch && Array.isArray(m.results) && m.results.length <= m.promptIds.length &&
    Array.isArray(m.tries) && ["ready", "playing", "reveal", "done"].includes(m.phase) &&
    (m.phase !== "playing" || typeof m.deadline === "number");
}

export function parseSave(raw: string | null): Save {
  const base = emptySave();
  if (!raw) return base;
  try {
    const d = JSON.parse(raw) as Partial<Save> | null;
    if (!d || d.version !== 1) return base;
    const stats = { ...base.stats, ...d.stats };
    if (!Array.isArray(stats.tiers) || stats.tiers.length !== 6) stats.tiers = base.stats.tiers;
    return {
      version: 1, daily: validMatch(d.daily) ? d.daily : null, stats,
      settings: { ...base.settings, ...d.settings },
      recentPractice: Array.isArray(d.recentPractice) ? d.recentPractice : [],
    };
  } catch {
    return base;
  }
}

/** localStorage can be missing or full (private mode, embedded views); the game still runs without it. */
export function loadSave(): Save {
  try { return parseSave(window.localStorage.getItem(KEY)); } catch { return emptySave(); }
}
export function writeSave(s: Save): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* play on without saving */ }
}

/** Folds a finished match into the stats. Counting the same daily twice is impossible. */
export function recordMatch(stats: Stats, m: MatchState): Stats {
  const score = totalScore(m);
  if (m.mode === "practice") return { ...stats, practicePlayed: stats.practicePlayed + 1, bestPractice: Math.max(stats.bestPractice, score) };
  if (stats.lastCompleted && stats.lastCompleted >= m.dateKey) return stats;
  const streak = stats.lastCompleted === previousDateKey(m.dateKey) ? stats.streak + 1 : 1;
  const tiers = [...stats.tiers];
  m.results.forEach((r) => tiers[r.tier ?? 0]++);
  return {
    ...stats, streak, bestStreak: Math.max(stats.bestStreak, streak), lastCompleted: m.dateKey,
    played: stats.played + 1, totalPoints: stats.totalPoints + score, bestDaily: Math.max(stats.bestDaily, score), tiers,
  };
}

/** A streak stays alive through the day after the last completed match. */
export function liveStreak(stats: Stats, today: string): number {
  return stats.lastCompleted && stats.lastCompleted >= previousDateKey(today) ? stats.streak : 0;
}
