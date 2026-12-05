import json

def extract_structured_data(soup):
    jsonld = []
    for tag in soup.select('script[type="application/ld+json"]'):
        try:
            if tag.string:
                jsonld.append(json.loads(tag.string))
        except Exception:
            pass
    og = {m.get('property'): m.get('content') for m in soup.select('meta[property^="og:"]') if m.get('property')}
    tw = {m.get('name'): m.get('content') for m in soup.select('meta[name^="twitter:"]') if m.get('name')}
    canonical = (soup.find('link', rel='canonical') or {}).get('href', '')
    hreflang = [(l.get('hreflang'), l.get('href')) for l in soup.select('link[rel="alternate"][hreflang]')]
    return {"jsonld": jsonld, "opengraph": og, "twitter": tw, "canonical": canonical, "hreflang": hreflang}
