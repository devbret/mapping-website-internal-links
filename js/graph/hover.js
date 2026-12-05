import { renderNodeScorecard } from "../scorecard/node-scorecard.js";
import { setSelectedNode } from "../selection.js";
import { GREEN_FADE_OPACITY, isGreen } from "../utils/status.js";
import { showArrowheadsForNeighbors } from "./arrowheads.js";
import { clearHighlight } from "./highlight.js";

export function createHoverHandlers({ links, elements, dragState }) {
  const { node, link, labels } = elements;

  function mouseover(event, d) {
    if (dragState.isDragging) return;

    d3.select(this).raise();

    const claudeDiv = document.querySelector("#claude-analysis-section");
    const claudeOutput = document.querySelector("#claude-analysis-output");
    if (claudeDiv && claudeOutput) {
      claudeDiv.style.display = "block";
      claudeOutput.innerHTML = "";
    }

    setSelectedNode(d);

    const connectedLinks = links.filter(
      (l) =>
        (l.source.id || l.source) === d.id ||
        (l.target.id || l.target) === d.id,
    ).length;

    renderNodeScorecard(d, connectedLinks);

    d3.select(this).style("cursor", "pointer");
    labels
      .filter((l) => l === d)
      .attr("display", null)
      .attr("x", d.x + 10)
      .attr("y", d.y + 4);

    node.classed("dimmed", true);
    link.classed("dimmed", true);
    node
      .filter(
        (n) =>
          n === d ||
          links.some(
            (l) =>
              ((l.source.id || l.source) === d.id &&
                (l.target.id || l.target) === n.id) ||
              ((l.target.id || l.target) === d.id &&
                (l.source.id || l.source) === n.id),
          ),
      )
      .classed("dimmed", false)
      .classed("highlight", true);
    link
      .filter(
        (l) =>
          (l.source.id || l.source) === d.id ||
          (l.target.id || l.target) === d.id,
      )
      .classed("dimmed", false)
      .classed("highlight", true);

    if (isGreen(d)) {
      node.each(function (n) {
        if (n !== d && isGreen(n))
          d3.select(this).style("opacity", GREEN_FADE_OPACITY);
      });
    }

    showArrowheadsForNeighbors(link, d.id);
  }

  function mouseout(event, d) {
    if (dragState.isDragging) return;

    d3.select(this).style("cursor", "auto");
    labels.filter((l) => l === d).attr("display", "none");

    clearHighlight(elements);

    node.filter((n) => isGreen(n)).style("opacity", null);
  }

  return { mouseover, mouseout };
}
