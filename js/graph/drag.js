export function createDragBehavior({ simulation, dragState, mouseout }) {
  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    dragState.isDragging = true;
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    dragState.isDragging = false;
    d.fx = null;
    d.fy = null;

    const src = event.sourceEvent;
    const under =
      src && Number.isFinite(src.clientX)
        ? document.elementFromPoint(src.clientX, src.clientY)
        : null;
    if (under !== this) mouseout.call(this, event, d);
  }

  return d3
    .drag()
    .on("start", dragstarted)
    .on("drag", dragged)
    .on("end", dragended);
}
