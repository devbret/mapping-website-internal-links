import { statusBucket, statusColor } from "../utils/status.js";
import { ARROW_URL } from "./arrowheads.js";
import { hasIssues } from "./issues.js";

export function createLinks(container, links) {
  return container
    .append("g")
    .attr("class", "links")
    .selectAll("path")
    .data(links)
    .enter()
    .append("path")
    .attr("class", "link")
    .attr("stroke", "#999")
    .attr("stroke-opacity", 0.6)
    .attr("fill", "none")
    .attr("marker-end", ARROW_URL)
    .style("pointer-events", "none");
}

export function createNodes(container, nodes, sizing) {
  return container
    .append("g")
    .attr("class", "nodes")
    .selectAll("circle")
    .data(nodes)
    .enter()
    .append("circle")
    .attr("r", (d) => sizing.radius(d))
    .attr("fill", (d) => statusColor(statusBucket(d.status_code)))
    .attr("stroke", (d) => (hasIssues(d) ? "#ef4444" : "black"))
    .attr("stroke-width", (d) => (hasIssues(d) ? 2.5 : 1.5));
}

export function createLabels(container, nodes) {
  return container
    .append("g")
    .attr("class", "labels")
    .selectAll("text")
    .data(nodes)
    .enter()
    .append("text")
    .attr("class", "node-label")
    .attr("font-size", 10)
    .attr("pointer-events", "none")
    .attr("display", "none")
    .text((d) => d.title || new URL(d.id).pathname);
}
