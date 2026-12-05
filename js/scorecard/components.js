export function scSection(root, title) {
  const s = root.append("div").attr("class", "sc-section");
  s.append("div").attr("class", "sc-section-title").text(title);
  return s;
}

export function scTile(grid, label, value) {
  const tile = grid.append("div").attr("class", "sc-tile");
  tile.append("div").attr("class", "sc-tile-value").text(value);
  tile.append("div").attr("class", "sc-tile-label").text(label);
}

export function scChip(parent, text, cls) {
  parent
    .append("span")
    .attr("class", `sc-chip${cls ? " " + cls : ""}`)
    .text(text);
}

export function scBoolChip(parent, label, ok) {
  scChip(
    parent,
    `${ok ? "\u2713" : "\u2715"} ${label}`,
    ok ? "sc-chip-good" : "sc-chip-bad",
  );
}

export function scCountChip(parent, label, count) {
  scChip(
    parent,
    `${count > 0 ? "\u2715" : "\u2713"} ${label} \u00b7 ${count}`,
    count > 0 ? "sc-chip-bad" : "sc-chip-good",
  );
}

export function scKv(parent, key, value) {
  const row = parent.append("div").attr("class", "sc-kv");
  row.append("span").attr("class", "sc-kv-key").text(key);
  row.append("span").attr("class", "sc-kv-value").text(value);
}

export function scBar(parent, label, value, max, valueText) {
  const row = parent.append("div").attr("class", "sc-meter");
  row.append("span").attr("class", "sc-meter-label").text(label);
  row
    .append("span")
    .attr("class", "sc-meter-track")
    .append("span")
    .attr("class", "sc-meter-fill")
    .style(
      "width",
      max > 0 && value > 0
        ? `${Math.max(3, Math.round((value / max) * 100))}%`
        : "0",
    )
    .style("background-color", "#0077cc");
  row
    .append("span")
    .attr("class", "sc-meter-value")
    .text(valueText ?? String(value));
}

export function scSplitBar(parent, aLabel, aValue, bLabel, bValue) {
  const totalValue = aValue + bValue;
  if (totalValue === 0) return;
  const aPct = (aValue / totalValue) * 100;
  const split = parent.append("div").attr("class", "sc-split");
  split
    .append("span")
    .style("width", `${aPct}%`)
    .style("background-color", "#0077cc");
  split
    .append("span")
    .style("width", `${100 - aPct}%`)
    .style("background-color", "#eda100");
  const legend = parent.append("div").attr("class", "sc-split-legend");
  [
    [aLabel, aValue, "#0077cc"],
    [bLabel, bValue, "#eda100"],
  ].forEach(([label, value, color]) => {
    const item = legend.append("span");
    item.append("i").attr("class", "sc-dot").style("background-color", color);
    item.append("span").text(`${label} ${value.toLocaleString()}`);
  });
}
