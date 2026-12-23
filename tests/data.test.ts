import { describe, expect, it } from "vitest";
import { PROMPTS } from "../lib/data";
import { matchAnswer } from "../lib/game/match";
import { rateAnswers, TIERS } from "../lib/game/scoring";
import games from "./super-bowls.fixture.json";

const names = (id: string) => new Set(PROMPTS.find((p) => p.id === id)!.answers.map((a) => a.name));

describe("dataset", () => {
  it("has a deep, unique deck", () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(25);
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
    console.log(PROMPTS.length, "prompts,", PROMPTS.reduce((n, p) => n + p.answers.length, 0), "answers");
  });
  it.each(PROMPTS.map((p) => [p.id, p] as const))("%s is well formed", (_, p) => {
    expect(new Set(p.answers.map((a) => a.id)).size).toBe(p.answers.length);
    expect(p.answers.every((a) => a.name && a.tier >= 1 && a.tier <= 5)).toBe(true);
    expect(p.answers.some((a) => a.tier === 1)).toBe(true);
    expect(p.answers.filter((a) => a.tier === 5)).toHaveLength(1);
    expect(p.answers.map((a) => a.tier)).toEqual(p.answers.map((a) => a.tier).sort());
    for (const mode of ["record", "crowd"] as const) {
      const r = Object.values(rateAnswers(p, mode));
      expect(r).toHaveLength(p.answers.length);
      expect(r.filter((x) => x.points === 100), mode).toHaveLength(1);
      expect(r.filter((x) => x.tier === 5), mode).toHaveLength(1);
      expect(r.every((x) => x.points >= TIERS[x.tier].min && x.points <= TIERS[x.tier].max)).toBe(true);
    }
  });
  it.each(PROMPTS.map((p) => [p.id, p] as const))("%s: every full name locks its own answer", (_, p) => {
    for (const a of p.answers) {
      for (const typed of [a.name, a.name.toUpperCase(), a.name.replace(/[.'’-]/g, " ")]) {
        const r = matchAnswer(p, typed);
        expect(r.type === "match" && r.answer.name, typed).toBe(a.name);
      }
      for (const alias of a.aliases) expect(matchAnswer(p, alias).type, `${p.id}: ${alias}`).not.toBe("none");
    }
  });
});

describe("curated Super Bowl lists agree with the game records (1999 on)", () => {
  it("quarterbacks and coaches", () => {
    for (const g of games) {
      const home = g.homeScore > g.awayScore;
      expect(names("sb-winning-qb")).toContain(home ? g.homeQb : g.awayQb);
      expect(names("sb-losing-qb")).toContain(home ? g.awayQb : g.homeQb);
      expect(names("sb-winning-coach")).toContain(home ? g.homeCoach : g.awayCoach);
    }
  });
  it("stadiums", () => {
    const p = PROMPTS.find((x) => x.id === "sb-stadiums")!;
    for (const g of games) expect(matchAnswer(p, g.stadium).type, g.stadium).toBe("match");
  });
  it("all 32 teams either have a ring or do not", () => {
    const ring = names("teams-ring"), none = names("teams-no-ring");
    expect(ring.size).toBe(20);
    expect(none.size).toBe(12);
    expect(new Set([...ring, ...none]).size).toBe(32);
  });
});
