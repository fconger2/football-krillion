import type { Answer, Prompt, RarityMode, Tier } from "../data/types";
import { hash } from "./rng";

export interface TierInfo { tier: Tier; label: string; min: number; max: number; emoji: string; color: string; blurb: string }

export const TIERS: Record<Tier, TierInfo> = {
  1: { tier: 1, label: "Household", min: 10, max: 20, emoji: "⬜", color: "var(--color-t1)", blurb: "The name everyone says first." },
  2: { tier: 2, label: "Familiar", min: 25, max: 45, emoji: "🟦", color: "var(--color-t2)", blurb: "Any Sunday regular gets there." },
  3: { tier: 3, label: "Solid", min: 50, max: 70, emoji: "🟨", color: "var(--color-t3)", blurb: "Good recall. You watch the late games." },
  4: { tier: 4, label: "Deep cut", min: 75, max: 95, emoji: "🟧", color: "var(--color-t4)", blurb: "You remember depth charts." },
  5: { tier: 5, label: "One in a Krillion", min: 100, max: 100, emoji: "💎", color: "var(--color-t5)", blurb: "The single rarest answer. One per prompt." },
};
export const TIER_ORDER: Tier[] = [1, 2, 3, 4, 5];
export const MISS_EMOJI = "⬛";

export type PickCounts = Record<string, number>;

/** Typical relative pick frequency for each record tier; used only for simulation. */
const WEIGHT: Record<Tier, number> = { 1: 100, 2: 38, 3: 14, 4: 5, 5: 1.6 };

/** Stand-in for real pick history: deterministic, roughly 10,000 picks per prompt. */
export function simulatePicks(prompt: Prompt): PickCounts {
  const raw = prompt.answers.map((a) => WEIGHT[a.tier] * (0.35 + (hash(`${prompt.id}:${a.id}`) / 4294967296) * 1.9));
  const sum = raw.reduce((x, y) => x + y, 0);
  return Object.fromEntries(prompt.answers.map((a, i) => [a.id, Math.round((raw[i] / sum) * 10_000)]));
}

export interface Rating { tier: Tier; points: number }
export type Ratings = Record<string, Rating>;

/** Tiers from popularity against an even split, so short and long lists behave alike. Rarest answer last. */
function crowdOrder(prompt: Prompt, picks: PickCounts): { id: string; tier: Tier }[] {
  // +1 smoothing: an answer with no history yet is rare, not undefined.
  const count = (id: string) => (picks[id] ?? 0) + 1;
  const total = prompt.answers.reduce((s, a) => s + count(a.id), 0);
  const order = prompt.answers.map((a, i) => ({ id: a.id, i })).sort((a, b) => count(b.id) - count(a.id) || a.i - b.i);
  return order.map(({ id }, i) => {
    const ratio = (count(id) / total) * order.length;
    return { id, tier: i === order.length - 1 ? 5 : ratio >= 2.4 ? 1 : ratio >= 1 ? 2 : ratio >= 0.4 ? 3 : 4 };
  });
}

/**
 * Points follow rarity answer by answer: inside a tier they climb from its minimum to its
 * maximum as answers get rarer. Only the single tier 5 answer is worth 100.
 */
export function rateAnswers(prompt: Prompt, mode: RarityMode, picks?: PickCounts): Ratings {
  const order = mode === "record" ? prompt.answers : crowdOrder(prompt, picks ?? simulatePicks(prompt));
  const out: Ratings = {};
  for (const t of TIER_ORDER) {
    const group = order.filter((a) => a.tier === t);
    const { min, max } = TIERS[t];
    group.forEach((a, i) => { out[a.id] = { tier: t, points: Math.round(min + (max - min) * (group.length === 1 ? 0.5 : i / (group.length - 1))) }; });
  }
  return out;
}
