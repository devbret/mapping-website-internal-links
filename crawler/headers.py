import re

def extract_http_delivery(resp):
    h = {k.lower(): v for k, v in resp.headers.items()}
    set_cookie_header = resp.headers.get("set-cookie", "")
    cookies_simple = []
    if set_cookie_header:
        parts = [p.strip() for p in re.split(r',(?=[^ ;]+=)', set_cookie_header)]
        for c in parts:
            name = c.split(";", 1)[0].split("=", 1)[0].strip()
            if name:
                cookies_simple.append(name)

    chain = []
    for r in (resp.history or []):
        chain.append({
            "url": r.url,
            "status": r.status_code,
            "ttfb": round(getattr(r, "elapsed", None).total_seconds() if getattr(r, "elapsed", None) else 0, 3)
        })
    chain.append({
        "url": resp.url,
        "status": resp.status_code,
        "ttfb": round(resp.elapsed.total_seconds() if resp.elapsed else 0, 3)
    })

    return {
        "content_type": h.get("content-type", ""),
        "content_length": int(h.get("content-length") or 0),
        "content_encoding": h.get("content-encoding", ""),
        "cache_control": h.get("cache-control", ""),
        "etag": h.get("etag", ""),
        "last_modified": h.get("last-modified", ""),
        "server": h.get("server", ""),
        "x_powered_by": h.get("x-powered-by", ""),
        "set_cookies": cookies_simple,
        "redirect_chain": chain
    }

def extract_security_headers(resp):
    h = {k.lower(): v for k, v in resp.headers.items()}
    return {
        "content_security_policy": h.get("content-security-policy", ""),
        "strict_transport_security": h.get("strict-transport-security", ""),
        "x_frame_options": h.get("x-frame-options", ""),
        "x_content_type_options": h.get("x-content-type-options", ""),
        "referrer_policy": h.get("referrer-policy", ""),
        "permissions_policy": h.get("permissions-policy", "")
    }
