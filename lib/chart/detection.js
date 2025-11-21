// ✔️ 2) detection.js
// Handles:
// detect chart type
// findExact
// findFuzzy
// detect explicit/fuzzy columns
// extractCompareTokens

// lib/chart/detection.js
import { sampleValues, isNumericSample } from "./normalize";

/**
 * Column finding helpers and prompt parsing.
 * Kept logic equivalent to original, but factored and named clearly.
 */

export function findExact(columns, tokens) {
  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  for (const c of columns) if (tokenSet.has(c.toLowerCase())) return c;
  return null;
}

export function findFuzzy(columns, tokens) {
  const lowerAll = tokens.join(" ").toLowerCase();
  // try column substrings
  for (const c of columns) {
    const lc = c.toLowerCase();
    if (lowerAll.includes(lc)) return c;
  }
  // try tokens contained in column name
  for (const c of columns) {
    const lc = c.toLowerCase();
    for (const t of tokens) {
      if (t.length > 2 && lc.includes(t)) return c;
    }
  }
  return null;
}

export function extractCompareTokens(prompt) {
  // match patterns like "compare north vs south", "north vs south", "compare A and B"
  const rx = /(compare\s+)?(.+?)\s+(?:vs|versus|and)\s+(.+)/i;
  const m = prompt.match(rx);
  if (!m) return null;
  // clean words
  const rawA = m[2]
    .replace(/\b(region|sales|sales\.|sale|region\.)\b/ig, "")
    .replace(/[^\w\s-]/g, "")
    .trim();
  const rawB = m[3]
    .replace(/\b(region|sales|sales\.|sale|region\.)\b/ig, "")
    .replace(/[^\w\s-]/g, "")
    .trim();
  if (!rawA || !rawB) return null;
  return [rawA.toLowerCase(), rawB.toLowerCase()];
}

/**
 * Detect common semantic columns from a set of column names.
 * Returns an object with likely candidates (may be null).
 */
export function detectCommonColumns(columns, rows) {
  const getSample = (c) => sampleValues(rows, c, 12);

  const salesCol = columns.find((c) => /salesamount|sales|amount|total|value/i.test(c)) || null;
  const dateCol = columns.find((c) => /date|orderdate|created|timestamp|time/i.test(c)) || null;
  const categoryCol = columns.find((c) => /category|cat|type|segment/i.test(c)) || null;
  const regionCol = columns.find((c) => /region|state|area|zone/i.test(c)) || null;
  const genderCol = columns.find((c) => /gender/i.test(c)) || null;
  const indexLike = columns.find((c) => /(^id$|index$|id$)/i.test(c)) || null;

  return { salesCol, dateCol, categoryCol, regionCol, genderCol, indexLike, getSample };
}
