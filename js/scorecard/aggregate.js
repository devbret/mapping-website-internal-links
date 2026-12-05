import { countPreloadKinds } from "./preloads.js";

export function calculateScorecard(site_structure) {
  const pageValues = Object.values(site_structure);
  const totalPages = pageValues.length;

  if (totalPages === 0) {
    return {
      totalPages: 0,
      word_count: 0,
      readability_score: 0,
      sentiment: 0,
      image_count: 0,
      script_count: 0,
      stylesheet_count: 0,
      heading_count: 0,
      paragraph_count: 0,
      response_time: 0,
      ttfb: 0,
      internal_links: 0,
      external_links: 0,
      keyword_density: {},
      status_codes: {},
      viewport_meta_count: 0,
      semantic_elements: {
        main: 0,
        nav: 0,
        article: 0,
        section: 0,
        header: 0,
        footer: 0,
        aside: 0,
      },
      heading_issues: 0,
      unlabeled_inputs: 0,
      images_without_alt: 0,

      pages_with_csp: 0,
      pages_with_hsts: 0,
      pages_with_canonical: 0,
      jsonld_total_blocks: 0,
      hreflang_pairs_total: 0,
      pages_with_mixed_content: 0,
      mixed_content_resources_total: 0,
      cookies_unique_names: new Set(),
      redirect_hops_total: 0,
      generic_link_texts_total: 0,
      aria_roles: {},
      landmarks_total: {
        main: 0,
        nav: 0,
        header: 0,
        footer: 0,
        aside: 0,
        section: 0,
        article: 0,
      },
      lazy_images_total: 0,
      preloads: { preload: 0, prefetch: 0, preconnect: 0 },
      orphans_count: 0,
      avg_depth: 0,
      max_depth: 0,

      average_word_count: 0,
      average_readability_score: 0,
      average_sentiment: 0,
      average_response_time: 0,
      average_ttfb: 0,
    };
  }

  const ariaRolesAgg = {};
  const landmarksAgg = {
    main: 0,
    nav: 0,
    header: 0,
    footer: 0,
    aside: 0,
    section: 0,
    article: 0,
  };
  const cookiesSet = new Set();

  const aggregated = pageValues.reduce(
    (acc, page) => {
      if (typeof page !== "object" || page === null) return acc;

      acc.word_count += page.word_count || 0;
      acc.readability_score += page.readability_score || 0;
      acc.sentiment += page.sentiment || 0;
      acc.image_count += page.image_count || 0;
      acc.script_count += page.script_count || 0;
      acc.stylesheet_count += page.stylesheet_count || 0;
      acc.heading_count += page.heading_count || 0;
      acc.paragraph_count += page.paragraph_count || 0;
      acc.response_time += page.response_time || 0;
      acc.ttfb += page.ttfb || 0;

      acc.internal_links += Array.isArray(page.internal_links)
        ? page.internal_links.length
        : 0;
      acc.external_links += Array.isArray(page.external_links)
        ? page.external_links.length
        : 0;

      if (page.keyword_density && typeof page.keyword_density === "object") {
        for (const [keyword, density] of Object.entries(page.keyword_density)) {
          acc.keyword_density[keyword] =
            (acc.keyword_density[keyword] || 0) + density;
        }
      }

      if (page.status_code) {
        acc.status_codes[page.status_code] =
          (acc.status_codes[page.status_code] || 0) + 1;
      }

      acc.viewport_meta_count += page.has_viewport_meta ? 1 : 0;

      if (
        page.semantic_elements &&
        typeof page.semantic_elements === "object"
      ) {
        for (const [tag, present] of Object.entries(page.semantic_elements)) {
          if (present) acc.semantic_elements[tag]++;
        }
      }

      acc.heading_issues += Array.isArray(page.heading_issues)
        ? page.heading_issues.length
        : 0;
      acc.unlabeled_inputs += Array.isArray(page.unlabeled_inputs)
        ? page.unlabeled_inputs.length
        : 0;
      acc.images_without_alt += Array.isArray(page.images_without_alt)
        ? page.images_without_alt.length
        : 0;

      const sec = page.security || {};
      if (sec.content_security_policy) acc.pages_with_csp++;
      if (sec.strict_transport_security) acc.pages_with_hsts++;

      const st = page.structured || {};
      if (st.canonical) acc.pages_with_canonical++;
      if (Array.isArray(st.jsonld)) acc.jsonld_total_blocks += st.jsonld.length;
      if (Array.isArray(st.hreflang))
        acc.hreflang_pairs_total += st.hreflang.length;

      if (Array.isArray(page.mixed_content) && page.mixed_content.length) {
        acc.pages_with_mixed_content++;
        acc.mixed_content_resources_total += page.mixed_content.length;
      }

      const del = page.http_delivery || {};
      if (Array.isArray(del.set_cookies)) {
        del.set_cookies.forEach((n) => cookiesSet.add(n));
      }
      if (Array.isArray(del.redirect_chain)) {
        acc.redirect_hops_total += Math.max(0, del.redirect_chain.length - 1);
      }

      if (page.a11y_extras?.generic_link_texts) {
        acc.generic_link_texts_total +=
          page.a11y_extras.generic_link_texts.length;
      }
      if (page.a11y_extras?.aria_roles) {
        for (const [role, count] of Object.entries(
          page.a11y_extras.aria_roles,
        )) {
          ariaRolesAgg[role] = (ariaRolesAgg[role] || 0) + count;
        }
      }
      if (page.a11y_extras?.landmarks_count) {
        for (const [tag, count] of Object.entries(
          page.a11y_extras.landmarks_count,
        )) {
          if (landmarksAgg[tag] != null) landmarksAgg[tag] += count || 0;
        }
      }

      if (page.media_hints?.lazy_images_count)
        acc.lazy_images_total += page.media_hints.lazy_images_count;

      if (Array.isArray(page.link_rel)) {
        const { preload, prefetch, preconnect } = countPreloadKinds(
          page.link_rel,
        );
        acc.preloads.preload += preload;
        acc.preloads.prefetch += prefetch;
        acc.preloads.preconnect += preconnect;
      }

      if (page.is_orphan) acc.orphans_count++;
      if (Number.isFinite(page.depth)) {
        acc.avg_depth += page.depth;
        acc.max_depth = Math.max(acc.max_depth, page.depth);
      }

      return acc;
    },
    {
      word_count: 0,
      readability_score: 0,
      sentiment: 0,
      image_count: 0,
      script_count: 0,
      stylesheet_count: 0,
      heading_count: 0,
      paragraph_count: 0,
      response_time: 0,
      ttfb: 0,
      internal_links: 0,
      external_links: 0,
      keyword_density: {},
      status_codes: {},
      viewport_meta_count: 0,
      semantic_elements: {
        main: 0,
        nav: 0,
        article: 0,
        section: 0,
        header: 0,
        footer: 0,
        aside: 0,
      },
      heading_issues: 0,
      unlabeled_inputs: 0,
      images_without_alt: 0,

      pages_with_csp: 0,
      pages_with_hsts: 0,
      pages_with_canonical: 0,
      jsonld_total_blocks: 0,
      hreflang_pairs_total: 0,
      pages_with_mixed_content: 0,
      mixed_content_resources_total: 0,
      cookies_unique_names: null,
      redirect_hops_total: 0,
      generic_link_texts_total: 0,
      aria_roles: null,
      landmarks_total: null,
      lazy_images_total: 0,
      preloads: { preload: 0, prefetch: 0, preconnect: 0 },
      orphans_count: 0,
      avg_depth: 0,
      max_depth: 0,
    },
  );

  aggregated.cookies_unique_names = cookiesSet;
  aggregated.aria_roles = ariaRolesAgg;
  aggregated.landmarks_total = landmarksAgg;

  const total = totalPages > 0 ? totalPages : 1;
  aggregated.average_word_count = aggregated.word_count / total;
  aggregated.average_readability_score = aggregated.readability_score / total;
  aggregated.average_sentiment = aggregated.sentiment / total;
  aggregated.average_response_time = aggregated.response_time / total;
  aggregated.average_ttfb = aggregated.ttfb / total;
  aggregated.avg_depth = aggregated.avg_depth / total;

  return {
    totalPages,
    ...aggregated,
  };
}
