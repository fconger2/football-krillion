import generated from "./generated.json";
import { CURATED } from "./curated";
import { COLLEGES, PEOPLE, TEAMS } from "./aliases";
import type { Answer, AnswerKind, Prompt, Tier } from "./types";
import { slugify } from "../game/normalize";

interface GeneratedPrompt extends Omit<Prompt, "answers"> { answers: { name: string; tier: Tier; note?: string }[] }

function nicknames(kind: AnswerKind, name: string): string[] {
  const table = kind === "team" ? TEAMS : kind === "college" ? COLLEGES : kind === "player" || kind === "coach" ? PEOPLE : {};
  return table[name] ?? [];
}

const make = (kind: AnswerKind, name: string, tier: Tier, aliases: string[], note?: string): Answer => ({
  id: slugify(name), name, tier, aliases: [...aliases, ...nicknames(kind, name)], ...(note ? { note } : {}),
});

const curated: Prompt[] = CURATED.map(({ tiers, ...p }) => ({
  ...p,
  answers: ([1, 2, 3, 4, 5] as Tier[]).flatMap((t) =>
    tiers[t].split(",").map((entry) => {
      const [name, ...aliases] = entry.split("|").map((s) => s.trim());
      return make(p.answerKind, name, t, aliases);
    }),
  ),
}));

const computed: Prompt[] = (generated.prompts as GeneratedPrompt[]).map((p) => ({
  ...p, answers: p.answers.map((a) => make(p.answerKind, a.name, a.tier, [], a.note)),
}));

export const PROMPTS: Prompt[] = [...curated, ...computed];
