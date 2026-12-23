/** Data contract. Everything the game knows about its content goes through these types. */
export type Tier = 1 | 2 | 3 | 4 | 5;
export type AnswerKind = "player" | "coach" | "team" | "college" | "stadium" | "country" | "performer";

export interface Answer {
  /** Stable within a prompt: slug of the canonical name. */
  id: string;
  name: string;
  /** Record-based rarity. Exactly one answer per prompt is tier 5. Answers are listed most obvious first. */
  tier: Tier;
  aliases: string[];
  /** Shown in the review drawer, e.g. "2007, 2011". */
  note?: string;
}

export interface Prompt {
  id: string;
  category: string;
  answerKind: AnswerKind;
  text: string;
  hint?: string;
  answers: Answer[];
}

export type RarityMode = "record" | "crowd";
