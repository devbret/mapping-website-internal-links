export function createCanvas(width, height) {
  const svg = d3
    .select("#graph-view")
    .append("svg")
    .attr("width", width)
    .attr("height", height);

  const container = svg.append("g");

  let zoomScale = 1;
  const zoomHandler = d3.zoom().on("zoom", (event) => {
    container.attr("transform", event.transform);
    zoomScale = event.transform.k;
  });
  svg.call(zoomHandler).call(zoomHandler.transform, d3.zoomIdentity);

  return {
    svg,
    container,
    getZoomScale: () => zoomScale,
  };
}
