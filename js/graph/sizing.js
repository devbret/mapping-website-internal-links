export function createNodeSizing(degreeById) {
  const sizeModes = {
    degree: (d) => Math.max(6, Math.min(26, (degreeById.get(d.id) || 1) * 1.4)),
    words: (d) => Math.max(6, Math.sqrt(d.word_count || 0) * 0.4 + 6),
    speed: (d) => Math.max(6, 24 - Math.min(20, (d.response_time || 0) * 4)),
    ttfb: (d) => Math.max(6, 24 - Math.min(20, (d.ttfb || 0) * 8)),
  };
  sizeModes.hub = (d) =>
    Math.max(6, Math.log1p((d.in_degree || 0) + (d.out_degree || 0)) * 6);
  let sizeMode = "degree";

  return {
    radius: (d) => sizeModes[sizeMode](d),
    getMode: () => sizeMode,
    setMode: (mode) => {
      sizeMode = mode;
    },
  };
}
