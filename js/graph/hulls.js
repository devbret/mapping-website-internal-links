import { issueScore, sectionHasIssues } from "./issues.js";

function groupKey(url) {
  const u = new URL(url);
  const seg = u.pathname.split("/").filter(Boolean)[0] || "/";
  return `${u.hostname}/${seg}`;
}

export function createHulls(container, nodes) {
  const issueExtent = d3.extent(nodes, (d) => issueScore(d));
  const colorByIssue = d3
    .scaleSequential(d3.interpolateTurbo)
    .domain([issueExtent[0] ?? 0, issueExtent[1] ?? 1]);

  const groups = d3.group(nodes, (d) => groupKey(d.id));
  const groupColor = d3.scaleOrdinal([...groups.keys()], d3.schemeTableau10);
  const hullLayer = container
    .insert("g", ":first-child")
    .attr("class", "hulls")
    .style("pointer-events", "none");

  function drawHulls() {
    const hullData = [...groups].map(([k, arr]) => {
      const visibleArr = arr.filter((d) => !d._filteredOut);

      const pts = d3.polygonHull(
        visibleArr
          .filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y))
          .map((d) => [d.x, d.y]),
      );

      return { k, pts, arr: visibleArr };
    });

    const path = hullLayer.selectAll("path").data(
      hullData.filter((h) => h.pts && h.pts.length > 2),
      (d) => d.k,
    );

    path
      .enter()
      .append("path")
      .attr("fill", (d) => colorByIssue(d3.max(d.arr, issueScore) ?? 0))
      .attr("fill-opacity", 0.06)
      .attr("stroke", (d) => groupColor(d.k))
      .attr("stroke-opacity", (d) => (sectionHasIssues(d.arr) ? 0.9 : 0.4))
      .attr("stroke-width", (d) => (sectionHasIssues(d.arr) ? 2.2 : 1.2))
      .merge(path)
      .attr("d", (d) => "M" + d.pts.join("L") + "Z");

    path.exit().remove();
  }

  return drawHulls;
}
