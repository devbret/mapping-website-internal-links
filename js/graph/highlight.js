import { ARROW_URL, restoreAllArrowheads } from "./arrowheads.js";
import { idOf } from "./model.js";

export function highlightPath({ node, link }, pathIds) {
  if (!Array.isArray(pathIds) || pathIds.length === 0) return;

  const pathSet = new Set(pathIds);
  const edgeSet = new Set();
  for (let i = 0; i < pathIds.length - 1; i++) {
    const a = pathIds[i],
      b = pathIds[i + 1];
    edgeSet.add(a + "→" + b);
    edgeSet.add(b + "→" + a);
  }

  node
    .classed("highlight", (d) => pathSet.has(d.id))
    .classed("dimmed", (d) => !pathSet.has(d.id));

  link
    .classed("highlight", (l) =>
      edgeSet.has(idOf(l.source) + "→" + idOf(l.target)),
    )
    .classed(
      "dimmed",
      (l) => !edgeSet.has(idOf(l.source) + "→" + idOf(l.target)),
    );

  link.attr("marker-end", (l) =>
    edgeSet.has(idOf(l.source) + "→" + idOf(l.target)) ? ARROW_URL : null,
  );
}

function neighborsOf(links, id) {
  const set = new Set([id]);
  links.forEach((l) => {
    const s = idOf(l.source);
    const t = idOf(l.target);
    if (s === id) set.add(t);
    if (t === id) set.add(s);
  });
  return set;
}

export function highlightNeighborhood({ node, link }, links, id) {
  const keep = neighborsOf(links, id);
  node.classed("dimmed", (d) => !keep.has(d.id));
  link.classed(
    "dimmed",
    (l) => !(keep.has(idOf(l.source)) && keep.has(idOf(l.target))),
  );
  node.classed("highlight", (d) => keep.has(d.id));
  link.classed(
    "highlight",
    (l) => keep.has(idOf(l.source)) && keep.has(idOf(l.target)),
  );
}

export function clearHighlight({ node, link }) {
  node.classed("dimmed", false).classed("highlight", false);
  link.classed("dimmed", false).classed("highlight", false);
  restoreAllArrowheads(link);
}
