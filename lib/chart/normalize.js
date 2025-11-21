// ✔️ 1) normalize.js
// Handles:
// normalize strings
// sampleValues
// isNumericSample
// parseDateSafe
// formatDate

// lib/chart/normalize.js
export function normalize(v) {
  if (v === null || v === undefined) return "";
  return String(v).trim();
}

export function sampleValues(rows, col, n = 10) {
  const out = [];
  for (let i = 0; i < rows.length && out.length < n; i++) {
    const v = rows[i][col];
    if (v !== undefined) out.push(v);
  }
  return out;
}

export function isNumericSample(vals) {
  for (const v of vals) {
    if (v === null || v === undefined || v === "") continue;
    if (typeof v === "number") return true;
    // Number('') is 0 but we filtered empty above
    if (!Number.isNaN(Number(v))) return true;
  }
  return false;
}

export function parseDateSafe(s) {
  if (!s) return null;
  const d = new Date(s);
  if (isNaN(d.getTime())) return null;
  return d;
}

export function formatDate(d) {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
