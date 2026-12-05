export function fmtSec(v) {
  if (typeof v !== "number" || !isFinite(v)) return "N/A";
  return `${v.toFixed(3)} seconds`;
}

export function numOrNA(v) {
  return Number.isFinite(v) ? v : "N/A";
}

export function yesNo(v) {
  return v ? "✓" : "✗";
}
