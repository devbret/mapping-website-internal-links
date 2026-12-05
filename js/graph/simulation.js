export function createSimulation({ nodes, links, degreeById, width, height }) {
  return d3
    .forceSimulation(nodes)
    .force(
      "link",
      d3
        .forceLink(links)
        .id((d) => d.id)
        .distance(430)
        .strength(0.8),
    )
    .force("charge", d3.forceManyBody().strength(-300))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force(
      "collide",
      d3
        .forceCollide()
        .radius((d) => Math.max(10, (degreeById.get(d.id) || 1) + 6))
        .iterations(1),
    )
    .alphaDecay(0.03);
}
