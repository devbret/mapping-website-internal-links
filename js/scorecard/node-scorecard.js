import { numOrNA } from "../utils/format.js";
import { statusBucket } from "../utils/status.js";
import {
  scBar,
  scBoolChip,
  scChip,
  scCountChip,
  scKv,
  scSection,
  scSplitBar,
  scTile,
} from "./components.js";
import { countPreloadKinds } from "./preloads.js";

export function showNodeEmptyState() {
  const root = d3.select("#tooltip-scorecard-list").html("");
  root
    .append("div")
    .attr("class", "sc-empty")
    .text("Hover over a node in the graph to inspect that page.");
}

export function renderNodeScorecard(d, connections) {
  const root = d3.select("#tooltip-scorecard-list").html("");

  const head = root.append("div").attr("class", "sc-node-head");
  let pathLabel = d.id;
  try {
    pathLabel = new URL(d.id).pathname || "/";
  } catch (e) {}
  head
    .append("div")
    .attr("class", "sc-node-title")
    .text(d.title || pathLabel);
  head
    .append("a")
    .attr("class", "sc-node-url")
    .attr("href", d.id)
    .attr("target", "_blank")
    .attr("rel", "noopener")
    .text(d.id);

  const badges = head.append("div").attr("class", "sc-chips");
  const bucket = statusBucket(d.status_code);
  const bucketCls = {
    "2xx": "sc-chip-good",
    "3xx": "sc-chip-warn",
    "4xx": "sc-chip-bad",
    "5xx": "sc-chip-bad",
    other: "",
  }[bucket];
  scChip(badges, `HTTP ${d.status_code || "?"}`, bucketCls);
  scChip(badges, `depth ${numOrNA(d.depth)}`, "");
  if (d.is_orphan) scChip(badges, "orphan", "sc-chip-bad");
  if (d.language_match === true) {
    scChip(
      badges,
      `lang ${d.lang_attribute || d.detected_language} \u2713`,
      "sc-chip-good",
    );
  } else if (d.language_match === false) {
    scChip(
      badges,
      `lang ${d.lang_attribute || "?"} vs ${d.detected_language}`,
      "sc-chip-bad",
    );
  }

  const grid = root.append("div").attr("class", "sc-kpi-grid");
  scTile(
    grid,
    "TTFB",
    typeof d.ttfb === "number" ? `${d.ttfb.toFixed(3)}s` : "N/A",
  );
  scTile(
    grid,
    "Response",
    typeof d.response_time === "number"
      ? `${d.response_time.toFixed(2)}s`
      : "N/A",
  );
  scTile(grid, "Words", (d.word_count || 0).toLocaleString());
  scTile(grid, "Read time", `${d.read_time_minutes || 0}m`);
  scTile(
    grid,
    "Readability",
    typeof d.readability_score === "number"
      ? d.readability_score.toFixed(1)
      : "N/A",
  );
  scTile(
    grid,
    "Sentiment",
    typeof d.sentiment === "number" ? d.sentiment.toFixed(2) : "N/A",
  );

  const linksSec = scSection(root, "Links");
  scSplitBar(
    linksSec,
    "Internal",
    d.internal_links ? d.internal_links.length : 0,
    "External",
    d.external_links ? d.external_links.length : 0,
  );
  scKv(linksSec, "Connections in graph", String(connections));
  scKv(
    linksSec,
    "In / out degree",
    `${d.in_degree || 0} / ${d.out_degree || 0}`,
  );

  const kwEntries = Object.entries(d.keyword_density || {})
    .filter(([, density]) => density > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  if (kwEntries.length > 0) {
    const kwSec = scSection(root, "Top keywords");
    const maxDensity = kwEntries[0][1];
    kwEntries.forEach(([word, density]) => {
      scBar(kwSec, word, density, maxDensity, `${(density * 100).toFixed(2)}%`);
    });
  }

  const seo = scSection(root, "SEO and sharing");
  const seoChips = seo.append("div").attr("class", "sc-chips");
  scBoolChip(seoChips, "Meta description", !!d.meta_description);
  scBoolChip(seoChips, "Canonical", !!d.structured?.canonical);
  scBoolChip(
    seoChips,
    "Open Graph",
    !!(d.structured?.opengraph && Object.keys(d.structured.opengraph).length),
  );
  scBoolChip(
    seoChips,
    "Twitter card",
    !!(d.structured?.twitter && Object.keys(d.structured.twitter).length),
  );
  const jsonldCount = Array.isArray(d.structured?.jsonld)
    ? d.structured.jsonld.length
    : 0;
  scChip(
    seo.select(".sc-chips"),
    `JSON-LD \u00b7 ${jsonldCount}`,
    jsonldCount ? "sc-chip-good" : "",
  );
  const hreflangCount = Array.isArray(d.structured?.hreflang)
    ? d.structured.hreflang.length
    : 0;
  scChip(seoChips, `hreflang \u00b7 ${hreflangCount}`, "");
  if (d.meta_description) {
    seo
      .append("div")
      .attr("class", "sc-note")
      .text(
        d.meta_description.length > 180
          ? d.meta_description.slice(0, 179) + "\u2026"
          : d.meta_description,
      );
  }
  if (Array.isArray(d.h1_tags) && d.h1_tags.length > 0) {
    seo
      .append("div")
      .attr("class", "sc-note")
      .text(`H1: ${d.h1_tags.join(" \u00b7 ")}`);
  }

  const health = scSection(root, "Health and accessibility");
  const healthChips = health.append("div").attr("class", "sc-chips");
  scBoolChip(healthChips, "Viewport", !!d.has_viewport_meta);
  scBoolChip(healthChips, "CSP", !!d.security?.content_security_policy);
  scBoolChip(healthChips, "HSTS", !!d.security?.strict_transport_security);
  scBoolChip(healthChips, "X-Frame", !!d.security?.x_frame_options);
  scBoolChip(
    healthChips,
    "X-Content-Type",
    !!d.security?.x_content_type_options,
  );
  scBoolChip(healthChips, "Referrer policy", !!d.security?.referrer_policy);
  scCountChip(healthChips, "Mixed content", d.mixed_content?.length || 0);
  scCountChip(healthChips, "Heading issues", d.heading_issues?.length || 0);
  scCountChip(healthChips, "Unlabeled inputs", d.unlabeled_inputs?.length || 0);
  scCountChip(healthChips, "Images w/o alt", d.images_without_alt?.length || 0);
  scCountChip(
    healthChips,
    "Generic link text",
    d.a11y_extras?.generic_link_texts?.length || 0,
  );

  const struct = scSection(root, "Structure");
  const semChips = struct.append("div").attr("class", "sc-chips");
  Object.entries(d.semantic_elements || {}).forEach(([tag, present]) => {
    scChip(semChips, `<${tag}>`, present ? "" : "sc-chip-zero");
  });
  const landmarks = d.a11y_extras?.landmarks_count;
  if (landmarks) {
    scKv(
      struct,
      "Landmarks",
      Object.entries(landmarks)
        .filter(([, count]) => count > 0)
        .map(([tag, count]) => `${tag} ${count}`)
        .join(", ") || "none",
    );
  }
  scKv(struct, "Heading count", String(d.heading_count || 0));
  scKv(struct, "Paragraphs", String(d.paragraph_count || 0));

  const del = scSection(root, "Assets and delivery");
  const lazyCount = d.media_hints?.lazy_images_count || 0;
  scKv(del, "Images", `${d.image_count || 0} (${lazyCount} lazy)`);
  const largest = d.media_hints?.largest_image;
  if (largest && largest.src) {
    scKv(del, "Largest image", `${largest.width}\u00d7${largest.height}`);
  }
  scKv(
    del,
    "Scripts / stylesheets",
    `${d.script_count || 0} / ${d.stylesheet_count || 0}`,
  );
  const preloadCounts = countPreloadKinds(d.link_rel);
  scKv(
    del,
    "Preload / prefetch / preconnect",
    `${preloadCounts.preload} / ${preloadCounts.prefetch} / ${preloadCounts.preconnect}`,
  );
  scKv(del, "Server", d.http_delivery?.server || "N/A");
  const cache = d.http_delivery?.cache_control || "N/A";
  scKv(
    del,
    "Cache-Control",
    cache.length > 34 ? cache.slice(0, 33) + "\u2026" : cache,
  );
  scKv(
    del,
    "Cookies set",
    String(
      Array.isArray(d.http_delivery?.set_cookies)
        ? d.http_delivery.set_cookies.length
        : 0,
    ),
  );
  scKv(
    del,
    "Redirect hops",
    String(
      Array.isArray(d.http_delivery?.redirect_chain)
        ? Math.max(0, d.http_delivery.redirect_chain.length - 1)
        : 0,
    ),
  );
}
