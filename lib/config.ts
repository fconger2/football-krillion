import type { RarityMode } from "./data/types";

/** Every value you are likely to change lives here. */
export const CONFIG = {
  /** Shown everywhere in the UI. See docs/APP_STORE.md before shipping under this name. */
  appName: "Football Krillion",
  tagline: "Seven prompts. Name the answer nobody else will.",
  /** Appended to shared results when set, e.g. "https://example.com". */
  siteUrl: "",
  /** Shown on /support and /privacy when set. The App Store requires a working contact. */
  supportEmail: "",

  roundsPerMatch: 7,
  secondsPerRound: 30,
  /** UTC date of match #1. */
  epoch: "2026-12-23",

  /**
   * "record": fixed tier per answer, from career records.
   * "crowd":  tier moves with how often an answer is picked (simulated until you add a backend).
   * Daily is locked to one mode so every player's score is comparable.
   */
  dailyRarity: "record" as RarityMode,
  practiceRarityDefault: "record" as RarityMode,

  typoTolerance: { minLength: 6, maxDistance: 1 },
};

export const MAX_SCORE = CONFIG.roundsPerMatch * 100;
