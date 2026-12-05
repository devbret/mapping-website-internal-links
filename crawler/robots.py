from urllib.parse import urlparse

from .config import USER_AGENT

def fetch_robots_and_sitemaps(base_url, session):
    root = urlparse(base_url)
    robots_url = f"{root.scheme}://{root.netloc}/robots.txt"
    sitemaps = []
    robots_txt = ""
    try:
        r = session.get(robots_url, timeout=8, headers={'User-Agent': USER_AGENT})
        if r.status_code == 200 and 'text' in r.headers.get('content-type',''):
            robots_txt = r.text[:10000]
            for line in robots_txt.splitlines():
                if line.lower().startswith('sitemap:'):
                    sm = line.split(':', 1)[1].strip()
                    sitemaps.append(sm)
    except Exception:
        pass
    guess = f"{root.scheme}://{root.netloc}/sitemap.xml"
    if guess not in sitemaps:
        try:
            g = session.get(guess, timeout=8, headers={'User-Agent': USER_AGENT})
            if g.status_code == 200 and 'xml' in g.headers.get('content-type',''):
                sitemaps.append(guess)
        except Exception:
            pass
    return {"robots_txt": robots_txt, "sitemaps": list(sorted(set(sitemaps)))}
