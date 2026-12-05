import { setSelectedNode } from "../selection.js";
import { highlightNeighborhood, highlightPath } from "./highlight.js";
import { getRootId, shortestPath } from "./paths.js";

export function createClickHandler({ nodes, links, adj, elements }) {
  return (event, d) => {
    setSelectedNode(d);

    const rootId = getRootId(nodes);
    const path = shortestPath(adj, d.id, rootId);

    if (path.length > 0) {
      highlightPath(elements, path);
    } else {
      highlightNeighborhood(elements, links, d.id);
    }

    if (typeof renderInspector === "function") renderInspector(d);
  };
}

export function openPageInNewTab(event, d) {
  window.open(d.id, "_blank");
}
