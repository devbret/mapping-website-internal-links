import { idOf } from "./model.js";

export const ARROW_URL = "url(#arrow)";

export function defineArrowMarker(svg) {
  const defs = svg.append("defs");
  defs
    .append("marker")
    .attr("id", "arrow")
    .attr("viewBox", "0 -5 10 10")
    .attr("refX", 18)
    .attr("refY", 0)
    .attr("markerWidth", 6)
    .attr("markerHeight", 6)
    .attr("orient", "auto")
    .append("path")
    .attr("d", "M0,-5L10,0L0,5")
    .attr("fill", "magenta");
}

export function showArrowheadsForNeighbors(link, nodeId) {
  link.attr("marker-end", (l) =>
    idOf(l.source) === nodeId || idOf(l.target) === nodeId ? ARROW_URL : null,
  );
}

export function restoreAllArrowheads(link) {
  link.attr("marker-end", ARROW_URL);
}
