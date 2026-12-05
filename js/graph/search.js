import { showNodeEmptyState } from "../scorecard/node-scorecard.js";
import { getSelectedNode, setSelectedNode } from "../selection.js";
import { clearHighlight } from "./highlight.js";
import { idOf } from "./model.js";

function matchesQuery(d, keywords) {
  const hay = (d.search_text || d.text_content || "").toLowerCase();
  if (!hay) return false;
  return keywords.every((kw) => hay.includes(kw));
}

export function setupSearch({ nodes, elements, drawHulls }) {
  const { node, link, labels } = elements;

  const searchInput = document.getElementById("node-search");
  const clearBtn = document.getElementById("node-search-clear");
  const searchStatus = document.getElementById("search-status");

  if (!searchInput) return;

  nodes.forEach((n) => (n._filteredOut = false));

  function applyFilter(query) {
    const keywords = query
      .toLowerCase()
      .split(/\s+/)
      .map((k) => k.trim())
      .filter(Boolean);

    if (keywords.length === 0) {
      nodes.forEach((n) => (n._filteredOut = false));

      node.style("display", null).style("pointer-events", null);
      labels.style("display", "none");
      link.style("display", null);

      drawHulls();
      clearHighlight(elements);
      if (searchStatus) searchStatus.textContent = "";
      return;
    }

    const keepSet = new Set(
      nodes.filter((n) => matchesQuery(n, keywords)).map((n) => n.id),
    );

    if (searchStatus) {
      searchStatus.textContent = `${keepSet.size} node${
        keepSet.size === 1 ? "" : "s"
      } match`;
    }

    nodes.forEach((n) => (n._filteredOut = !keepSet.has(n.id)));

    node
      .style("display", (d) => (keepSet.has(d.id) ? null : "none"))
      .style("pointer-events", (d) => (keepSet.has(d.id) ? null : "none"));

    labels.style("display", (d) => (keepSet.has(d.id) ? null : "none"));

    link.style("display", (l) => {
      const s = idOf(l.source);
      const t = idOf(l.target);
      return keepSet.has(s) && keepSet.has(t) ? null : "none";
    });

    drawHulls();

    const selected = getSelectedNode();
    if (selected && !keepSet.has(selected.id)) {
      setSelectedNode(null);
      clearHighlight(elements);
      showNodeEmptyState();
    }
  }

  let debounceTimer = null;
  searchInput.addEventListener("input", (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      applyFilter(e.target.value || "");
    }, 120);
  });

  clearBtn?.addEventListener("click", () => {
    searchInput.value = "";
    applyFilter("");
    searchInput.focus();
  });

  window.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      document.activeElement !== searchInput &&
      !document.body.classList.contains("dashboard-open")
    ) {
      e.preventDefault();
      searchInput.focus();
    }
  });
}
