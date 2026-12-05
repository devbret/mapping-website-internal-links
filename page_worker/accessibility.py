import re
from collections import Counter

GENERIC_LINK_TEXT = {"click here", "learn more", "more", "here"}

def check_heading_structure(soup):
    headings = [int(tag.name[1]) for tag in soup.find_all(re.compile('^h[1-6]$'))]
    skipped_levels = []
    prev_level = 0
    for level in headings:
        if prev_level and level > prev_level + 1:
            skipped_levels.append((prev_level, level))
        prev_level = level
    return skipped_levels

def check_semantic_elements(soup):
    semantic_tags = ['main', 'nav', 'article', 'section', 'header', 'footer', 'aside']
    used_semantics = {tag: bool(soup.find(tag)) for tag in semantic_tags}
    return used_semantics

def check_image_alts(soup):
    images = soup.find_all('img')
    images_without_alt = [img.get('src') or img.get('data-src') or '' for img in images if not img.get('alt') or img.get('alt').strip() == '']
    return [src for src in images_without_alt if src]

def check_form_labels(soup):
    inputs = soup.find_all(['input', 'textarea', 'select'])
    labeled_inputs = set()
    for label in soup.find_all('label'):
        if label.get('for'):
            labeled_inputs.add(label['for'])
    inputs_without_labels = []
    for field in inputs:
        ftype = (field.get('type') or '').lower()
        if field.get('id') and ftype not in ['hidden', 'submit', 'button', 'reset']:
            if field['id'] not in labeled_inputs:
                parent_label = field.find_parent('label')
                if not parent_label:
                    inputs_without_labels.append(field['id'])
    return inputs_without_labels

def extract_a11y_extras(soup):
    links = [(a.get_text(strip=True).lower(), a.get('href')) for a in soup.find_all('a', href=True)]
    generic = [url for (txt, url) in links if txt in GENERIC_LINK_TEXT]
    landmarks = {t: len(soup.find_all(t)) for t in ['main', 'nav', 'header', 'footer', 'aside', 'section', 'article']}
    aria_roles = Counter([el.get('role') for el in soup.find_all(attrs={"role": True})])
    return {"generic_link_texts": generic, "landmarks_count": landmarks, "aria_roles": dict(aria_roles)}
