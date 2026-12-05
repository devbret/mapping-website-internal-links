const legendModes = [
  { key: "1", mode: "degree", label: "Degree" },
  { key: "2", mode: "words", label: "Words" },
  { key: "3", mode: "speed", label: "Response" },
  { key: "4", mode: "ttfb", label: "TTFB" },
  { key: "5", mode: "hub", label: "Hubs" },
];

export function createLegend({ getSizeMode, onSelectMode }) {
  const legend = d3
    .select("#graph-view")
    .append("div")
    .attr("id", "hotkey-legend")
    .attr("class", "legend-box");

  legend.append("h4").text("Graph Controls");

  const modeGroup = legend
    .append("div")
    .attr("class", "mode-group")
    .attr("role", "group")
    .attr("aria-label", "Size nodes by");

  legendModes.forEach((m) => {
    const btn = modeGroup
      .append("button")
      .attr("type", "button")
      .attr("class", "mode-btn")
      .attr("data-mode", m.mode)
      .attr("title", `Press ${m.key} to size nodes by ${m.label.toLowerCase()}`)
      .on("click", function () {
        onSelectMode(this.getAttribute("data-mode"));
      });
    btn.append("span").attr("class", "key-hint").text(m.key);
    btn.append("span").attr("class", "mode-label").text(m.label);
  });

  const shortcuts = legend.append("div").attr("class", "legend-shortcuts");
  shortcuts
    .append("span")
    .html(`<span class="key-hint">Click</span> Route home`);
  shortcuts
    .append("span")
    .html(`<span class="key-hint">Esc</span> Clear highlight`);

  function updateActiveLegend() {
    modeGroup.selectAll(".mode-btn").classed("active", function () {
      return this.getAttribute("data-mode") === getSizeMode();
    });
  }

  updateActiveLegend();

  return updateActiveLegend;
}
