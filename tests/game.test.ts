import { describe, expect, it } from "vitest";
import { CONFIG } from "../lib/config";
import { PROMPTS } from "../lib/data";
import type { Prompt } from "../lib/data/types";
import { dailyPromptIds, dateKeyOf, matchNumber } from "../lib/game/daily";
import { matchReducer, newMatch, totalScore, type MatchState } from "../lib/game/engine";
import { matchAnswer } from "../lib/game/match";
import { normalize, withinOneEdit } from "../lib/game/normalize";
import { rateAnswers, simulatePicks } from "../lib/game/scoring";
import { shareText } from "../lib/game/share";
import { emptySave, liveStreak, parseSave, recordMatch } from "../lib/game/storage";

const P = (id: string): Prompt => PROMPTS.find((p) => p.id === id)!;
const hit = (id: string, s: string) => { const r = matchAnswer(P(id), s); return r.type === "match" ? r.answer.name : r.type; };

describe("matching", () => {
  it("ignores case, accents and punctuation", () => {
    expect(normalize("  JA’MARR  Chasé ")).toBe("jamarr chase");
    expect(hit("halftime", "beyonce")).toBe("Beyoncé");
    expect(hit("rec-1500", "jamarr chase")).toBe("Ja'Marr Chase");
    expect(hit("sacks-16", "jj watt")).toBe("J.J. Watt");
    expect(hit("sacks-16", "j j watt")).toBe("J.J. Watt");
  });
  it("accepts surnames only when they are unambiguous", () => {
    expect(hit("sb-winning-qb", "mahomes")).toBe("Patrick Mahomes");
    expect(hit("sb-winning-qb", "Manning")).toBe("ambiguous");
    expect(hit("sb-winning-qb", "Eli Manning")).toBe("Eli Manning");
    expect(hit("sacks-16", "watt")).toBe("ambiguous");
    expect(hit("rec-1500", "St. Brown")).toBe("Amon-Ra St. Brown");
    expect(hit("rec-1500", "Brown")).toBe("Antonio Brown");
  });
  it("accepts nicknames, abbreviations, old team and stadium names", () => {
    expect(hit("heisman", "RG3")).toBe("Robert Griffin III");
    expect(hit("teams-ring", "niners")).toBe("San Francisco 49ers");
    expect(hit("teams-ring", "New York")).toBe("ambiguous");
    expect(hit("teams-no-ring", "san diego")).toBe("Los Angeles Chargers");
    expect(hit("fitzpatrick-teams", "st louis")).toBe("Los Angeles Rams");
    expect(hit("sb-stadiums", "joe robbie")).toBe("Hard Rock Stadium");
    expect(hit("college-first-round-qb", "Miami of Ohio")).toBe("Miami (OH)");
  });
  it("forgives one typo in names of six letters or more, and no more", () => {
    expect(hit("sb-winning-qb", "Mahommes")).toBe("Patrick Mahomes");
    expect(hit("sb-winning-qb", "Mahoems")).toBe("Patrick Mahomes");
    expect(hit("sb-winning-qb", "Mahomis")).toBe("Patrick Mahomes");
    expect(hit("sb-winning-qb", "Mahamis")).toBe("none");
    expect(hit("sb-winning-qb", "Brees")).toBe("Drew Brees");
    expect(hit("sb-winning-qb", "Breez")).toBe("none");
    expect(withinOneEdit("abc", "acb")).toBe(true);
    expect(withinOneEdit("abc", "cba")).toBe(false);
  });
  it("rejects wrong and empty input", () => {
    for (const s of ["", " ", "a", "Jared Allen", "Lionel Messi"]) expect(hit("sb-winning-qb", s)).toBe("none");
  });
});

describe("daily board", () => {
  const start = Date.parse(`${CONFIG.epoch}T00:00:00Z`);
  const day = (i: number) => dateKeyOf(start + i * 86_400_000);
  it("is deterministic, independent of deck order, and numbered from the epoch", () => {
    expect(dailyPromptIds(PROMPTS, day(3))).toEqual(dailyPromptIds([...PROMPTS].reverse(), day(3)));
    expect(matchNumber(CONFIG.epoch)).toBe(1);
    expect(dateKeyOf(start + 86_399_999)).toBe(CONFIG.epoch);
  });
  it("never repeats a prompt within a day or on consecutive days, over three years", () => {
    let prev: string[] = [];
    const seen = new Set<string>();
    for (let i = -10; i < 1095; i++) {
      const ids = dailyPromptIds(PROMPTS, day(i));
      expect(new Set(ids).size).toBe(7);
      expect(ids.some((id) => prev.includes(id))).toBe(false);
      ids.forEach((id) => seen.add(id));
      prev = ids;
    }
    expect(seen.size).toBe(PROMPTS.length);
  });
});

const fresh = (mode: MatchState["mode"] = "daily", dateKey = "2026-12-23") =>
  newMatch({ mode, dateKey, rarity: "record", promptIds: PROMPTS.slice(0, 7).map((p) => p.id) });

describe("match engine", () => {
  it("plays seven rounds and adds up", () => {
    let s = matchReducer(fresh(), { type: "start", now: 0 });
    for (let i = 0; i < 7; i++) {
      const now = i * 1000;
      s = matchReducer(s, { type: "miss", input: "x" });
      s = matchReducer(s, i === 6 ? { type: "timeout" } : { type: "lock", answerId: "a", tier: 5, points: 100, now });
      expect(s.phase).toBe("reveal");
      s = matchReducer(s, { type: "next", now });
    }
    expect(s.phase).toBe("done");
    expect(totalScore(s)).toBe(600);
    expect(shareText(s, 3)).toBe("🏈 Football Krillion #1\n600/700\n💎💎💎💎💎💎⬛\n🔥 3-day streak");
  });
  it("locks once and refuses answers after the deadline", () => {
    let s = matchReducer(fresh(), { type: "start", now: 0 });
    const late = matchReducer(s, { type: "lock", answerId: "a", tier: 5, points: 100, now: CONFIG.secondsPerRound * 1000 + 1 });
    expect(late.results[0].points).toBe(0);
    s = matchReducer(s, { type: "lock", answerId: "a", tier: 1, points: 12, now: 1 });
    expect(matchReducer(s, { type: "lock", answerId: "b", tier: 5, points: 100, now: 2 })).toBe(s);
    expect(matchReducer(s, { type: "timeout" })).toBe(s);
  });
});

describe("streaks and storage", () => {
  const done = (d: string): MatchState => ({ ...fresh("daily", d), phase: "done" });
  it("counts consecutive UTC days, once each, across a year boundary", () => {
    let st = recordMatch(emptySave().stats, done("2026-12-31"));
    st = recordMatch(st, done("2026-12-31"));
    expect([st.streak, st.played]).toEqual([1, 1]);
    st = recordMatch(st, done("2027-01-01"));
    expect(st.streak).toBe(2);
    expect(liveStreak(st, "2027-01-02")).toBe(2);
    expect(liveStreak(st, "2027-01-03")).toBe(0);
    st = recordMatch(st, done("2027-01-05"));
    expect([st.streak, st.bestStreak]).toEqual([1, 2]);
  });
  it("survives corrupt saves", () => {
    for (const raw of [null, "", "{", "null", "[]", '{"version":1,"daily":{"mode":"daily"}}']) expect(parseSave(raw).daily).toBeNull();
  });
});

describe("crowd rarity", () => {
  it("reaches every tier overall and moves with real counts", () => {
    const seen = new Set(PROMPTS.flatMap((p) => Object.values(rateAnswers(p, "crowd", simulatePicks(p))).map((r) => r.tier)));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5]);
    const p = P("teams-ring");
    const rare = p.answers[0].id;
    const picks = Object.fromEntries(p.answers.map((a) => [a.id, a.id === rare ? 0 : 500]));
    expect(rateAnswers(p, "crowd", picks)[rare]).toEqual({ tier: 5, points: 100 });
  });
  it("pays more for each rarer answer", () => {
    const p = P("sb-mvp");
    const pts = p.answers.map((a) => rateAnswers(p, "record")[a.id].points);
    expect(pts).toEqual([...pts].sort((a, b) => a - b));
    expect(new Set(pts).size).toBeGreaterThan(25);
  });
});
