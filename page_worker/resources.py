import re
from urllib.parse import urljoin, urlparse

def detect_mixed_content(page_url, soup):
    try:
        is_https = urlparse(page_url).scheme == "https"
    except Exception:
        is_https = False
    if not is_https:
        return []

    urls = []
    for tag, attr in [("img","src"), ("script","src"), ("link","href"), ("iframe","src"), ("video","src"), ("source","src")]:
        for el in soup.find_all(tag):
            u = el.get(attr)
            if not u:
                continue
            absu = urljoin(page_url, u)
            if absu.lower().startswith("http://"):
                urls.append(absu)
    return list(sorted(set(urls)))

def extract_preloads(soup):
    out = []
    for l in soup.find_all('link'):
        rel = l.get('rel')
        if not rel:
            continue
        rels = [r.lower() for r in (rel if isinstance(rel, list) else [rel])]
        if any(r in ('preload', 'prefetch', 'preconnect') for r in rels):
            out.append({
                "rel": " ".join(rels),
                "as": l.get('as', ''),
                "href": l.get('href', '')
            })
    return out

def extract_media_hints(soup):
    imgs = soup.find_all('img')
    lazy_count = 0
    largest = {"src": "", "area": 0, "width": 0, "height": 0}
    for img in imgs:
        if (img.get('loading') or '').lower() == 'lazy' or img.get('data-src') or img.get('data-lazy'):
            lazy_count += 1
        w = img.get('width')
        h = img.get('height')
        try:
            wv = int(re.sub(r'\D', '', str(w))) if w else 0
            hv = int(re.sub(r'\D', '', str(h))) if h else 0
        except Exception:
            wv, hv = 0, 0
        area = wv * hv
        if area > largest["area"]:
            largest = {
                "src": img.get('src') or img.get('data-src') or '',
                "area": area,
                "width": wv,
                "height": hv
            }
    return {"lazy_images_count": lazy_count, "largest_image": largest}
