from urllib.parse import urljoin, urlparse

def is_internal(url, base):
    return urlparse(url).netloc == urlparse(base).netloc

def extract_links(soup, page_url, base_url):
    internal_links_found = []
    external_links_found = []

    for link_tag in soup.find_all('a', href=True):
        href = link_tag.get('href')
        if not href or href.startswith('#') or href.startswith('mailto:') or href.startswith('tel:'):
            continue

        absolute_href = urljoin(page_url, href).split('#')[0].rstrip('/')

        if is_internal(absolute_href, base_url):
            internal_links_found.append(absolute_href)
        else:
            external_links_found.append(absolute_href)

    return internal_links_found, external_links_found
