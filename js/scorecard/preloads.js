export function countPreloadKinds(linkRelArr) {
  const out = { preload: 0, prefetch: 0, preconnect: 0 };
  if (!Array.isArray(linkRelArr)) return out;
  linkRelArr.forEach((e) => {
    const rel = (e.rel || "").toLowerCase();
    if (rel.includes("preload")) out.preload++;
    if (rel.includes("prefetch")) out.prefetch++;
    if (rel.includes("preconnect")) out.preconnect++;
  });
  return out;
}
