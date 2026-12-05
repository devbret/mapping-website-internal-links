import { escapeHtml } from "../utils/html.js";
import { statusBucket } from "../utils/status.js";
import { calculateScorecard } from "./aggregate.js";

function displayScorecard(scorecard) {
  const root = d3.select("#scorecard-list").html("");
  const total = scorecard.totalPages || 1;

  function section(title) {
    const s = root.append("div").attr("class", "sc-section");
    s.append("div").attr("class", "sc-section-title").text(title);
    return s;
  }

  function meterRow(parent, label, count, denom) {
    const frac = denom > 0 ? count / denom : 0;
    const row = parent.append("div").attr("class", "sc-meter");
    row.append("span").attr("class", "sc-meter-label").text(label);
    row
      .append("span")
      .attr("class", "sc-meter-track")
      .append("span")
      .attr("class", "sc-meter-fill")
      .style(
        "width",
        frac === 0 ? "0" : `${Math.max(3, Math.round(frac * 100))}%`,
      )
      .style(
        "background-color",
        frac >= 0.9 ? "#0ca30c" : frac >= 0.5 ? "#eda100" : "#d03b3b",
      );
    row
      .append("span")
      .attr("class", "sc-meter-value")
      .text(`${count}/${denom}`);
  }

  function barRow(parent, label, value, max, valueText) {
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

  function chip(parent, text, cls) {
    parent
      .append("span")
      .attr("class", `sc-chip${cls ? " " + cls : ""}`)
      .text(text);
  }

  function kvRow(parent, key, value) {
    const row = parent.append("div").attr("class", "sc-kv");
    row.append("span").attr("class", "sc-kv-key").text(key);
    row.append("span").attr("class", "sc-kv-value").text(value);
  }

  const kpiGrid = root.append("div").attr("class", "sc-kpi-grid");
  [
    ["Pages", String(scorecard.totalPages)],
    ["Avg words", Math.round(scorecard.average_word_count).toLocaleString()],
    ["Readability", scorecard.average_readability_score.toFixed(1)],
    ["Avg TTFB", `${scorecard.average_ttfb.toFixed(3)}s`],
    ["Avg response", `${scorecard.average_response_time.toFixed(2)}s`],
    ["Sentiment", scorecard.average_sentiment.toFixed(2)],
  ].forEach(([label, value]) => {
    const tile = kpiGrid.append("div").attr("class", "sc-tile");
    tile.append("div").attr("class", "sc-tile-value").text(value);
    tile.append("div").attr("class", "sc-tile-label").text(label);
  });

  const health = section("Site health");
  meterRow(health, "Viewport meta", scorecard.viewport_meta_count, total);
  meterRow(health, "HSTS", scorecard.pages_with_hsts, total);
  meterRow(health, "Canonical", scorecard.pages_with_canonical, total);
  meterRow(health, "CSP", scorecard.pages_with_csp, total);
  meterRow(
    health,
    "No mixed content",
    total - scorecard.pages_with_mixed_content,
    total,
  );

  const issues = section("Issues found");
  const issueChips = issues.append("div").attr("class", "sc-chips");
  [
    ["Heading issues", scorecard.heading_issues],
    ["Images w/o alt", scorecard.images_without_alt],
    ["Unlabeled inputs", scorecard.unlabeled_inputs],
    ["Generic link text", scorecard.generic_link_texts_total],
    ["Redirect hops", scorecard.redirect_hops_total],
  ].forEach(([label, count]) => {
    chip(
      issueChips,
      `${count > 0 ? "✕" : "✓"} ${label} · ${count}`,
      count > 0 ? "sc-chip-bad" : "sc-chip-good",
    );
  });

  const linksSec = section("Links");
  const totalLinks = scorecard.internal_links + scorecard.external_links;
  if (totalLinks > 0) {
    const intPct = (scorecard.internal_links / totalLinks) * 100;
    const split = linksSec.append("div").attr("class", "sc-split");
    split
      .append("span")
      .style("width", `${intPct}%`)
      .style("background-color", "#0077cc");
    split
      .append("span")
      .style("width", `${100 - intPct}%`)
      .style("background-color", "#eda100");
    const legend = linksSec.append("div").attr("class", "sc-split-legend");
    const intItem = legend.append("span");
    intItem
      .append("i")
      .attr("class", "sc-dot")
      .style("background-color", "#0077cc");
    intItem
      .append("span")
      .text(`Internal ${scorecard.internal_links.toLocaleString()}`);
    const extItem = legend.append("span");
    extItem
      .append("i")
      .attr("class", "sc-dot")
      .style("background-color", "#eda100");
    extItem
      .append("span")
      .text(`External ${scorecard.external_links.toLocaleString()}`);
  }
  kvRow(linksSec, "Orphan pages", String(scorecard.orphans_count));
  kvRow(
    linksSec,
    "Crawl depth",
    `avg ${scorecard.avg_depth.toFixed(1)} · max ${scorecard.max_depth}`,
  );

  const assets = section("Page assets");
  const preloadTotal =
    scorecard.preloads.preload +
    scorecard.preloads.prefetch +
    scorecard.preloads.preconnect;
  const assetRows = [
    ["Paragraphs", scorecard.paragraph_count],
    ["Scripts", scorecard.script_count],
    ["Headings", scorecard.heading_count],
    ["Images", scorecard.image_count],
    ["Preload hints", preloadTotal],
    ["Stylesheets", scorecard.stylesheet_count],
  ].sort((a, b) => b[1] - a[1]);
  const maxAsset = assetRows[0][1];
  assetRows.forEach(([label, value]) => {
    barRow(assets, label, value, maxAsset, value.toLocaleString());
  });

  const kw = section("Top keywords");
  const kwEntries = Object.entries(scorecard.keyword_density)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);
  if (kwEntries.length > 0) {
    const maxDensity = kwEntries[0][1];
    kwEntries.forEach(([word, densitySum]) => {
      barRow(
        kw,
        word,
        densitySum,
        maxDensity,
        `${((densitySum / total) * 100).toFixed(2)}%`,
      );
    });
  } else {
    kw.append("div").attr("class", "sc-kv").text("No keyword data");
  }

  const st = section("HTTP status");
  const statusChips = st.append("div").attr("class", "sc-chips");
  const bucketClass = {
    "2xx": "sc-chip-good",
    "3xx": "sc-chip-warn",
    "4xx": "sc-chip-bad",
    "5xx": "sc-chip-bad",
    other: "",
  };
  const statusEntries = Object.entries(scorecard.status_codes).sort(
    (a, b) => +a[0] - +b[0],
  );
  if (statusEntries.length > 0) {
    statusEntries.forEach(([code, count]) => {
      chip(
        statusChips,
        `${code} · ${count} page${count === 1 ? "" : "s"}`,
        bucketClass[statusBucket(code)],
      );
    });
  } else {
    chip(statusChips, "No status data", "");
  }

  const struct = section("Structure");
  const semChips = struct.append("div").attr("class", "sc-chips");
  Object.entries(scorecard.semantic_elements).forEach(([tag, count]) => {
    chip(semChips, `<${tag}> ${count}`, count > 0 ? "" : "sc-chip-zero");
  });
  kvRow(struct, "JSON-LD blocks", String(scorecard.jsonld_total_blocks));
  kvRow(struct, "Hreflang pairs", String(scorecard.hreflang_pairs_total));
  kvRow(
    struct,
    "Unique cookie names",
    String(Array.from(scorecard.cookies_unique_names || []).length),
  );
  kvRow(struct, "Lazy images", String(scorecard.lazy_images_total));
  kvRow(
    struct,
    "Preload / prefetch / preconnect",
    `${scorecard.preloads.preload} / ${scorecard.preloads.prefetch} / ${scorecard.preloads.preconnect}`,
  );
  const ariaEntries = Object.entries(scorecard.aria_roles || {}).sort(
    (a, b) => b[1] - a[1],
  );
  kvRow(
    struct,
    "ARIA roles",
    ariaEntries.length > 0
      ? ariaEntries
          .slice(0, 3)
          .map(([role, count]) => `${role} ${count}`)
          .join(", ") +
          (ariaEntries.length > 3 ? ` +${ariaEntries.length - 3} more` : "")
      : "none",
  );
}

export function loadSiteScorecard() {
  d3.json("links.json")
    .then((loaded_site_structure) => {
      if (
        loaded_site_structure &&
        Object.keys(loaded_site_structure).length > 0
      ) {
        const scorecard = calculateScorecard(loaded_site_structure);
        displayScorecard(scorecard);
      } else {
        console.warn("No data for scorecard in the d3.json call.");
        const list = d3.select("#scorecard-list").html("");
        list.append("div").text("No scorecard data loaded.");
      }
    })
    .catch(function (error) {
      console.error("Error loading links.json for scorecard:", error);
      const list = d3.select("#scorecard-list").html("");
      list
        .append("div")
        .html(
          `<strong>Error loading scorecard data:</strong> ${escapeHtml(
            error.message,
          )}`,
        );
    });
}
