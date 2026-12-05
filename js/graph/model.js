export function idOf(x) {
  return typeof x === "string" ? x : x?.id;
}

function getNodeData(site_structure, url) {
  const d = site_structure[url] || {};
  return {
    id: url,

    title: d.title || "",
    meta_description: d.meta_description || "",
    meta_keywords: d.meta_keywords || "",
    h1_tags: d.h1_tags || [],
    word_count: d.word_count || 0,
    status_code: d.status_code || "",
    response_time: d.response_time || 0,
    readability_score: d.readability_score || 0,
    sentiment: d.sentiment || 0,
    keyword_density: d.keyword_density || {},
    image_count: d.image_count || 0,
    script_count: d.script_count || 0,
    stylesheet_count: d.stylesheet_count || 0,
    has_viewport_meta: !!d.has_viewport_meta,
    heading_count: d.heading_count || 0,
    paragraph_count: d.paragraph_count || 0,
    internal_links: d.internal_links || [],
    external_links: d.external_links || [],
    semantic_elements: d.semantic_elements || {},
    heading_issues: d.heading_issues || [],
    unlabeled_inputs: d.unlabeled_inputs || [],
    images_without_alt: d.images_without_alt || [],

    text_content: d.text_content || "",
    search_text: d.search_text || (d.text_content || "").toLowerCase(),

    depth: d.depth ?? null,
    ttfb: d.ttfb || 0,
    in_degree: d.in_degree || 0,
    out_degree: d.out_degree || 0,
    is_orphan: !!d.is_orphan,

    http_delivery: d.http_delivery || {},
    security: d.security || {},
    mixed_content: d.mixed_content || [],

    structured: d.structured || {},
    a11y_extras: d.a11y_extras || {},

    text_hash: d.text_hash || "",
    read_time_minutes: d.read_time_minutes || 0,
    lang_attribute: d.lang_attribute || "",
    detected_language: d.detected_language || "",
    language_match: d.language_match,

    link_rel: d.link_rel || [],
    media_hints: d.media_hints || {},

    site_wide: d.site_wide || null,
  };
}

export function buildGraphData(site_structure) {
  const nodes = [];
  const links = [];

  Object.keys(site_structure).forEach((sourceUrl) => {
    const sourceData = site_structure[sourceUrl];

    if (!nodes.some((node) => node.id === sourceUrl)) {
      nodes.push(getNodeData(site_structure, sourceUrl));
    }

    if (sourceData && Array.isArray(sourceData.internal_links)) {
      sourceData.internal_links.forEach((targetUrl) => {
        links.push({ source: sourceUrl, target: targetUrl });
        if (!nodes.some((node) => node.id === targetUrl)) {
          nodes.push(getNodeData(site_structure, targetUrl));
        }
      });
    }
  });

  return { nodes, links };
}

export function countDegrees(links) {
  const counts = new Map();
  links.forEach((l) => {
    const s = idOf(l.source);
    const t = idOf(l.target);
    counts.set(s, (counts.get(s) || 0) + 1);
    counts.set(t, (counts.get(t) || 0) + 1);
  });
  return counts;
}

export function buildAdjacency(nodes, links) {
  const adj = new Map(nodes.map((n) => [n.id, new Set()]));
  links.forEach((l) => {
    const s = idOf(l.source),
      t = idOf(l.target);
    adj.get(s)?.add(t);
    adj.get(t)?.add(s);
  });
  return adj;
}
