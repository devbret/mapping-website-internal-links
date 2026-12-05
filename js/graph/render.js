const RENDER_EPSILON_PX = 0.2;

function linkPath(d) {
  const sx = d.source.x,
    sy = d.source.y,
    tx = d.target.x,
    ty = d.target.y;
  const dx = tx - sx;
  const dy = ty - sy;
  const dr = Math.sqrt(dx * dx + dy * dy) * 0.6;
  return `M${sx},${sy}A${dr},${dr} 0 0,1 ${tx},${ty}`;
}

export function bindRendering({ simulation, canvas, elements, drawHulls }) {
  const { svg } = canvas;
  const { node, link, labels } = elements;
  let isSimulating = false;

  function render(full) {
    const eps = full ? -1 : RENDER_EPSILON_PX / canvas.getZoomScale();
    let anyMoved = false;

    node.each(function (d) {
      const moved =
        d._rx === undefined ||
        Math.abs(d.x - d._rx) >= eps ||
        Math.abs(d.y - d._ry) >= eps;
      d._moved = moved;
      if (!moved) return;
      anyMoved = true;
      d._rx = d.x;
      d._ry = d.y;
      this.setAttribute("cx", d.x);
      this.setAttribute("cy", d.y);
    });

    if (!anyMoved) return;

    link.each(function (l) {
      if (l.source._moved || l.target._moved) {
        this.setAttribute("d", linkPath(l));
      }
    });

    labels.each(function (d) {
      if (this.getAttribute("display") === "none") return;
      this.setAttribute("x", d.x + 10);
      this.setAttribute("y", d.y + 4);
    });

    drawHulls();
  }

  simulation.on("tick", () => {
    if (!isSimulating) {
      isSimulating = true;
      svg.classed("graph-at-rest", false);
    }
    render(false);
  });

  simulation.on("end", () => {
    render(true);
    isSimulating = false;
    svg.classed("graph-at-rest", true);
  });
}
