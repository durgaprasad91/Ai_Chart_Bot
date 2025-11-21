// ✔️ 3) aggregation.js
// Handles:
// category group
// value sums
// time series grouping
// compare A vs B grouping


// lib/chart/aggregation.js
import { normalize, parseDateSafe, formatDate } from "./normalize";

/**
 * Aggregation helpers: sum by category, group by date, compare tokens.
 * Behavior kept same as original file.
 */

export function sumByCategory(rows, catCol, valueCol) {
  const agg = {};
  const rowCounts = {};
  for (const r of rows) {
    const key = normalize(r[catCol]) || "Unknown";
    const v = Number(r[valueCol]) || 0;
    agg[key] = (agg[key] || 0) + v;
    rowCounts[key] = (rowCounts[key] || 0) + 1;
  }
  const series = Object.entries(agg).map(([name, value]) => ({
    name,
    value,
    rows: rowCounts[name] || 0
  })).sort((a, b) => b.value - a.value);
  return { series, agg, rowCounts };
}

export function groupByDate(rows, dateCol, measureCol) {
  const grouped = {};
  for (const r of rows) {
    const d = parseDateSafe(r[dateCol]);
    const key = d ? formatDate(d) : normalize(r[dateCol]) || "Unknown";
    grouped[key] = (grouped[key] || 0) + (Number(r[measureCol]) || 0);
  }
  const labels = Object.keys(grouped);
  const values = labels.map(l => grouped[l]);
  return { labels, values, grouped };
}

/**
 * Compare A vs B tokens inside a categorical column; sums values.
 * Returns { sums: {A, B}, rowsCount: {A, B} } or null if no data found.
 */
export function compareTokens(rows, catCol, valueCol, A, B) {
  const sums = { [A]: 0, [B]: 0 };
  const rowsCount = { [A]: 0, [B]: 0 };

  for (const r of rows) {
    const cell = normalize(r[catCol]).toLowerCase();
    const v = Number(r[valueCol]) || 0;
    if (!cell) continue;
    if (cell.includes(A)) { sums[A] += v; rowsCount[A] += 1; }
    if (cell.includes(B)) { sums[B] += v; rowsCount[B] += 1; }
  }

  // stricter word match if both zero
  if (sums[A] === 0 && sums[B] === 0) {
    for (const r of rows) {
      const cellWords = normalize(r[catCol]).toLowerCase().split(/\s+/);
      const v = Number(r[valueCol]) || 0;
      if (cellWords.includes(A)) { sums[A] += v; rowsCount[A] += 1; }
      if (cellWords.includes(B)) { sums[B] += v; rowsCount[B] += 1; }
    }
  }

  return { sums, rowsCount };
}
