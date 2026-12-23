import { CONFIG } from "../config";
import { matchNumber } from "./daily";
import { totalScore, type MatchState } from "./engine";
import { MISS_EMOJI, TIERS } from "./scoring";

export const emojiRow = (s: MatchState): string => s.results.map((r) => (r.tier ? TIERS[r.tier].emoji : MISS_EMOJI)).join("");

/** Tiers and score only: no prompt text, no answers. */
export function shareText(s: MatchState, streak: number): string {
  const max = s.promptIds.length * TIERS[5].max;
  const title = s.mode === "daily" ? `${CONFIG.appName} #${matchNumber(s.dateKey)}` : `${CONFIG.appName} practice`;
  const lines = [`🏈 ${title}`, `${totalScore(s)}/${max}`, emojiRow(s)];
  if (s.mode === "daily" && streak > 1) lines.push(`🔥 ${streak}-day streak`);
  if (CONFIG.siteUrl) lines.push(CONFIG.siteUrl);
  return lines.join("\n");
}
