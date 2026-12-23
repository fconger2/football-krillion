import { CONFIG } from "../config";
import type { Answer, Prompt } from "../data/types";
import { normalize, toKey, withinOneEdit } from "./normalize";

export type MatchResult =
  | { type: "match"; answer: Answer; fuzzy: boolean }
  | { type: "ambiguous" }
  | { type: "none" };

interface Index {
  /** Full names and explicit aliases. */
  strong: Map<string, Set<string>>;
  /** Surnames, team nicknames, cities: accepted only when they point at one answer. */
  weak: Map<string, Set<string>>;
  byId: Map<string, Answer>;
}

const SUFFIX = /\s+(jr|sr|ii|iii|iv|v)\.?$/i;
const PARTICLES = new Set(["st", "van", "von", "de", "del", "la", "randle"]);

function surnameForms(name: string): string[] {
  const parts = name.replace(/\s*\(.*\)$/, "").replace(SUFFIX, "").split(/\s+/);
  if (parts.length < 2) return [];
  const last = parts[parts.length - 1];
  const before = normalize(parts[parts.length - 2]);
  if (parts.length > 2 && PARTICLES.has(before)) return [`${before} ${last}`];
  return [last];
}

const CITIES_TWO = /^(Green Bay|Kansas City|Las Vegas|Los Angeles|New England|New Orleans|New York|San Francisco|Tampa Bay)\s+(.*)$/;

function weakForms(prompt: Prompt, a: Answer): string[] {
  switch (prompt.answerKind) {
    case "player":
    case "coach":
      return surnameForms(a.name);
    case "team": {
      const two = CITIES_TWO.exec(a.name);
      if (two) return [two[1], two[2]];
      const i = a.name.indexOf(" ");
      return [a.name.slice(0, i), a.name.slice(i + 1)];
    }
    case "stadium":
      return [a.name.replace(/\s+(Stadium|Field)$/, "")];
    default:
      return [];
  }
}

const cache = new WeakMap<Prompt, Index>();

function indexOf(prompt: Prompt): Index {
  const hit = cache.get(prompt);
  if (hit) return hit;
  const strong = new Map<string, Set<string>>();
  const weak = new Map<string, Set<string>>();
  const put = (m: Map<string, Set<string>>, s: string, id: string) => {
    const k = toKey(s);
    if (k.length < 2) return;
    let set = m.get(k);
    if (!set) m.set(k, (set = new Set()));
    set.add(id);
  };
  for (const a of prompt.answers) {
    put(strong, a.name, a.id);
    put(strong, a.name.replace(SUFFIX, ""), a.id);
    a.aliases.forEach((s) => put(strong, s, a.id));
    weakForms(prompt, a).forEach((s) => put(weak, s, a.id));
  }
  const index = { strong, weak, byId: new Map(prompt.answers.map((a) => [a.id, a])) };
  cache.set(prompt, index);
  return index;
}

/**
 * Exact spellings always beat typos, and full names always beat surnames.
 * A spelling that fits several answers ("Manning") asks for more instead of guessing.
 */
export function matchAnswer(prompt: Prompt, input: string): MatchResult {
  const key = toKey(input);
  if (key.length < 2) return { type: "none" };
  const { strong, weak, byId } = indexOf(prompt);
  const resolve = (ids: Set<string>, fuzzy: boolean): MatchResult =>
    ids.size === 1 ? { type: "match", answer: byId.get([...ids][0])!, fuzzy } : { type: "ambiguous" };

  const s = strong.get(key);
  if (s) return resolve(s, false);
  const w = weak.get(key);
  if (w) return resolve(w, false);

  const { minLength, maxDistance } = CONFIG.typoTolerance;
  if (maxDistance < 1 || key.length < minLength - 1) return { type: "none" };
  for (const table of [strong, weak]) {
    const ids = new Set<string>();
    for (const [k, set] of table) {
      // Digits are never typos: "49ers" and "50 Cent" must be typed as they are.
      if (k.length >= minLength && !/\d/.test(k + key) && withinOneEdit(key, k)) set.forEach((id) => ids.add(id));
    }
    if (ids.size) return resolve(ids, true);
  }
  return { type: "none" };
}
