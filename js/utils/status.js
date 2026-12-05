export const statusColor = d3
  .scaleOrdinal()
  .domain(["2xx", "3xx", "4xx", "5xx", "other"])
  .range(["aqua", "#f59e0b", "#ef4444", "#a855f7", "#64748b"]);

export function statusBucket(code) {
  if (!code) return "other";
  const s = String(code);
  const head = +s[0];
  return { 2: "2xx", 3: "3xx", 4: "4xx", 5: "5xx" }[head] || "other";
}

export const isGreen = (d) => statusBucket(d.status_code) === "2xx";
export const GREEN_FADE_OPACITY = 0.25;
