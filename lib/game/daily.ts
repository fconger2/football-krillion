import { CONFIG } from "../config";
import { rng, shuffle } from "./rng";

const DAY = 86_400_000;

/** The match date is always UTC, so the whole world shares one board. */
export const dateKeyOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const dayIndex = (dateKey: string): number => Math.round((Date.parse(`${dateKey}T00:00:00Z`) - Date.parse(`${CONFIG.epoch}T00:00:00Z`)) / DAY);
export const matchNumber = (dateKey: string): number => dayIndex(dateKey) + 1;
export const previousDateKey = (dateKey: string): string => dateKeyOf(Date.parse(`${dateKey}T00:00:00Z`) - DAY);
export const msUntilNextMatch = (now: number): number => DAY - (now % DAY);

interface Entry { id: string; category: string }

/** Deals one half of the deck into days, spreading each category across them. */
function deal(half: Entry[], days: number, seed: string): string[][] {
  const random = rng(seed);
  const need = days * CONFIG.roundsPerMatch;
  const chosen = shuffle(half, random).slice(0, need);
  const cats = shuffle([...new Set(chosen.map((e) => e.category))], random);
  chosen.sort((a, b) => cats.indexOf(a.category) - cats.indexOf(b.category));
  const out: string[][] = Array.from({ length: days }, () => []);
  chosen.forEach((e, i) => out[i % days].push(e.id));
  return out.map((d) => shuffle(d, random));
}

/**
 * Deterministic board for a date. The deck is split into two fixed halves that take
 * turns, so no prompt can appear on two consecutive days, even across reshuffles.
 */
export function dailyPromptIds(deck: readonly Entry[], dateKey: string): string[] {
  const sorted = [...deck].sort((a, b) => (a.id < b.id ? -1 : 1));
  const halves = [sorted.filter((_, i) => i % 2 === 0), sorted.filter((_, i) => i % 2 === 1)];
  const days = halves.map((h) => Math.floor(h.length / CONFIG.roundsPerMatch));
  if (days[0] < 1 || days[1] < 1) throw new Error("The deck needs at least two matches' worth of prompts.");
  const cycleLength = days[0] + days[1];
  const d = dayIndex(dateKey);
  const cycle = Math.floor(d / cycleLength);
  const pos = d - cycle * cycleLength;
  const h = pos < days[0] ? 0 : 1;
  return deal(halves[h], days[h], `daily:${cycle}:${h}`)[h ? pos - days[0] : pos];
}
