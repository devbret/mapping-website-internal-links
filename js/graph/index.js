import { defineArrowMarker } from "./arrowheads.js";
import { createCanvas } from "./canvas.js";
import { createClickHandler, openPageInNewTab } from "./click.js";
import { createDragBehavior } from "./drag.js";
import { createLabels, createLinks, createNodes } from "./elements.js";
import { clearHighlight } from "./highlight.js";
import { setupHotkeys } from "./hotkeys.js";
import { createHoverHandlers } from "./hover.js";
import { createHulls } from "./hulls.js";
import { createLegend } from "./legend.js";
import { buildAdjacency, buildGraphData, countDegrees } from "./model.js";
import { bindRendering } from "./render.js";
import { setupResize } from "./resize.js";
import { setupSearch } from "./search.js";
import { createSimulation } from "./simulation.js";
import { createNodeSizing } from "./sizing.js";

function renderGraph(site_structure) {
  if (!site_structure || Object.keys(site_structure).length === 0) {
    console.warn("links.json is empty or invalid. Cannot render graph.");
    d3.select("#graph-view")
      .append("p")
      .text("No crawl data available to display.");
    return;
  }

  const { nodes, links } = buildGraphData(site_structure);

  if (nodes.length === 0) {
    console.warn("No nodes to display in the graph.");
    return;
  }

  const degreeById = countDegrees(links);

  const width = window.innerWidth;
  const height = window.innerHeight;

  const canvas = createCanvas(width, height);
  defineArrowMarker(canvas.svg);

  const sizing = createNodeSizing(degreeById);

  const link = createLinks(canvas.container, links);
  const node = createNodes(canvas.container, nodes, sizing);
  const labels = createLabels(canvas.container, nodes);
  const elements = { link, node, labels };

  const adj = buildAdjacency(nodes, links);
  const drawHulls = createHulls(canvas.container, nodes);

  const simulation = createSimulation({
    nodes,
    links,
    degreeById,
    width,
    height,
  });
  bindRendering({ simulation, canvas, elements, drawHulls });

  const dragState = { isDragging: false };
  const hover = createHoverHandlers({ links, elements, dragState });

  node
    .on("mouseover", hover.mouseover)
    .on("mouseout", hover.mouseout)
    .on("dblclick", openPageInNewTab)
    .call(
      createDragBehavior({ simulation, dragState, mouseout: hover.mouseout }),
    )
    .on("click", createClickHandler({ nodes, links, adj, elements }));

  setupSearch({ nodes, elements, drawHulls });
  setupResize(canvas.svg, simulation);

  function applySizeMode() {
    node.attr("r", (d) => sizing.radius(d));
    simulation.alpha(0.2).restart();
    updateActiveLegend();
  }

  const updateActiveLegend = createLegend({
    getSizeMode: sizing.getMode,
    onSelectMode: (mode) => {
      sizing.setMode(mode);
      applySizeMode();
    },
  });

  setupHotkeys({
    sizing,
    applySizeMode,
    clearHighlight: () => clearHighlight(elements),
  });
}

export function initGraph() {
  d3.json("links.json")
    .then(renderGraph)
    .catch(function (error) {
      console.error("Error loading or processing links.json:", error);
      d3.select("#graph-view")
        .append("p")
        .text(
          "Could not load or process crawl data. Check the console for errors.",
        );
    });
}
