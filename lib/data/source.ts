import { CONFIG } from "../config";
import { dailyPromptIds, matchNumber } from "../game/daily";
import type { MatchState } from "../game/engine";
import { shuffle } from "../game/rng";
import { simulatePicks, type PickCounts } from "../game/scoring";
import { PROMPTS } from "./index";
import type { Prompt } from "./types";

export interface Board { dateKey: string; matchNumber: number; prompts: Prompt[] }

/**
 * The only door between the game and its data. The UI never imports the dataset directly,
 * so a remote implementation (docs/API.md, db/schema.sql) can replace this one file.
 */
export interface GameDataSource {
  getDailyBoard(dateKey: string): Promise<Board>;
  /** Unlimited boards. `avoid` lists recently seen prompt ids, oldest first. */
  getPracticeBoard(avoid: string[]): Promise<Prompt[]>;
  /** Used to resume a saved match. Rejects if any prompt no longer exists. */
  getPrompts(ids: string[]): Promise<Prompt[]>;
  /** Historical picks per answer id, for crowd rarity. */
  getPickCounts(promptId: string): Promise<PickCounts>;
  /** Called once when a match ends. */
  submitRun(run: MatchState): Promise<void>;
}

const byId = new Map(PROMPTS.map((p) => [p.id, p]));
const pick = (ids: string[]): Prompt[] =>
  ids.map((id) => {
    const p = byId.get(id);
    if (!p) throw new Error(`Unknown prompt: ${id}`);
    return p;
  });

export const localSource: GameDataSource = {
  async getDailyBoard(dateKey) {
    return { dateKey, matchNumber: matchNumber(dateKey), prompts: pick(dailyPromptIds(PROMPTS, dateKey)) };
  },
  async getPracticeBoard(avoid) {
    const n = CONFIG.roundsPerMatch;
    const recent = new Set(avoid.slice(-(PROMPTS.length - n)));
    return shuffle(PROMPTS.filter((p) => !recent.has(p.id)), Math.random).slice(0, n);
  },
  async getPrompts(ids) { return pick(ids); },
  async getPickCounts(id) { return simulatePicks(pick([id])[0]); },
  async submitRun() { /* nothing leaves the device */ },
};

export const source: GameDataSource = localSource;
