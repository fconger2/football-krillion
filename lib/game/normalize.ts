const SPECIAL: Record<string, string> = { ø: "o", đ: "d", ð: "d", ł: "l", ß: "ss", æ: "ae", œ: "oe", ı: "i", þ: "th" };

/** Case-, accent- and punctuation-insensitive form. "Ja'Marr  CHASE" -> "jamarr chase" */
export function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[øđðłßæœıþ]/g, (c) => SPECIAL[c])
    .replace(/&/g, " and ")
    .replace(/['’‘`´.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Spacing never matters: "C J Stroud", "cj stroud" and "C.J. Stroud" share one key. */
export const toKey = (input: string): string => normalize(input).replace(/ /g, "");

/**
 * True when a and b are within one edit: insert, delete, substitute,
 * or swap two neighbouring letters. Linear time.
 */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

export const slugify = (s: string): string => normalize(s).replace(/ /g, "-");
