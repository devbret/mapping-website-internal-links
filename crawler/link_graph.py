def annotate_link_graph(site_structure, in_edges, root_norm):
    for url, data in site_structure.items():
        if not isinstance(data, dict):
            continue
        in_deg = len(in_edges.get(url, set()))
        out_deg = len(set(data.get("internal_links") or []))
        data["in_degree"] = in_deg
        data["out_degree"] = out_deg

    for url, data in site_structure.items():
        if not isinstance(data, dict):
            continue
        data["is_orphan"] = (url != root_norm and (data.get("in_degree") or 0) == 0)
