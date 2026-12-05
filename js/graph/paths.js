export function getRootId(nodes) {
  const depth0 = nodes.find((n) => (n.depth ?? 0) === 0);
  if (depth0) return depth0.id;
  return nodes
    .slice()
    .sort(
      (a, b) => new URL(a.id).pathname.length - new URL(b.id).pathname.length,
    )[0].id;
}

export function shortestPath(adj, srcId, dstId) {
  if (srcId === dstId) return [srcId];
  const q = [srcId];
  const prev = new Map([[srcId, null]]);
  while (q.length) {
    const v = q.shift();
    for (const nb of adj.get(v) || []) {
      if (!prev.has(nb)) {
        prev.set(nb, v);
        if (nb === dstId) {
          const out = [dstId];
          for (let cur = v; cur != null; cur = prev.get(cur)) out.push(cur);
          return out.reverse();
        }
        q.push(nb);
      }
    }
  }
  return [];
}
