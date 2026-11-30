import type { Slide } from "./data";

export interface CoverageResult {
  covered: Slide[];
  missing: Slide[];
}

/** Lowercase, collapse whitespace and punctuation to single spaces. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(haystack: string, phrase: string): boolean {
  const needle = normalize(phrase);
  if (!needle) return false;
  return ` ${haystack} `.includes(` ${needle} `);
}

/**
 * Deterministic coverage check — plain code, NOT AI.
 *
 * A slide counts as covered only if the caption actually names it:
 * its full title appears in the caption, or at least two of its
 * distinctive keywords appear. Anything else is missing.
 */
export function computeCoverage(caption: string, slides: Slide[]): CoverageResult {
  const normalizedCaption = normalize(caption);
  const covered: Slide[] = [];
  const missing: Slide[] = [];

  for (const slide of slides) {
    const titleHit = containsPhrase(normalizedCaption, slide.title);
    const keywordHits = slide.keywords.filter((k) => containsPhrase(normalizedCaption, k)).length;
    if (titleHit || keywordHits >= 2) {
      covered.push(slide);
    } else {
      missing.push(slide);
    }
  }

  return { covered, missing };
}
