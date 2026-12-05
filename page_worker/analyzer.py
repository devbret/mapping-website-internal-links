from bs4 import BeautifulSoup
import textstat
from textblob import TextBlob

from .accessibility import (
    check_form_labels,
    check_heading_structure,
    check_image_alts,
    check_semantic_elements,
    extract_a11y_extras,
)
from .language import compute_keyword_density, estimate_language
from .links import extract_links
from .resources import detect_mixed_content, extract_media_hints, extract_preloads
from .structured_data import extract_structured_data
from .text import estimate_read_time_minutes, text_fingerprint

def analyze_page(normalized_url, depth, html, base_url, fetch_meta):
    soup = BeautifulSoup(html, 'html.parser')
    page_title = soup.title.get_text(strip=True) if soup.title else ''

    meta_desc_tag = soup.find('meta', attrs={'name': 'description'})
    meta_description = meta_desc_tag['content'].strip() if meta_desc_tag and 'content' in meta_desc_tag.attrs else ''

    meta_keywords_tag = soup.find('meta', attrs={'name': 'keywords'})
    meta_keywords = meta_keywords_tag['content'].strip() if meta_keywords_tag and 'content' in meta_keywords_tag.attrs else ''

    h1_tags = [h1.get_text(strip=True) for h1 in soup.find_all('h1')]

    text_content_for_analysis = []
    for element in soup.find_all(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'span', 'article']):
        text_content_for_analysis.append(element.get_text(separator=' ', strip=True))
    text = " ".join(text_content_for_analysis)

    text_content = text.strip()

    word_count = len(text.split()) if text else 0
    readability_score = textstat.flesch_kincaid_grade(text) if text else 0
    sentiment = TextBlob(text).sentiment.polarity if text else 0

    keyword_density = compute_keyword_density(text)

    image_count = len(soup.find_all('img'))
    script_count = len(soup.find_all('script'))
    stylesheet_count = len(soup.find_all('link', rel='stylesheet'))
    has_viewport_meta = bool(soup.find('meta', attrs={'name': 'viewport'}))
    heading_count = len(soup.find_all(['h2', 'h3', 'h4', 'h5', 'h6']))
    paragraph_count = len(soup.find_all('p'))

    semantic_elements = check_semantic_elements(soup)
    heading_issues = check_heading_structure(soup)
    unlabeled_inputs = check_form_labels(soup)
    images_without_alt = check_image_alts(soup)

    structured = extract_structured_data(soup)
    a11y_extras = extract_a11y_extras(soup)

    mixed_content = detect_mixed_content(normalized_url, soup)

    fingerprint = text_fingerprint(text)
    read_time = estimate_read_time_minutes(word_count)
    lang_attr = (soup.find('html') or {}).get('lang', '') if soup.find('html') else ''
    detected_language = estimate_language(text)
    language_match = (lang_attr.lower().startswith(detected_language)) if lang_attr and detected_language != "unknown" else None

    link_rel = extract_preloads(soup)
    media_hints = extract_media_hints(soup)

    internal_links_found, external_links_found = extract_links(soup, normalized_url, base_url)

    return {
        "url": normalized_url,
        "title": page_title,
        "meta_description": meta_description,
        "meta_keywords": meta_keywords,
        "h1_tags": h1_tags,
        "text_content": text_content,
        "word_count": word_count,
        "readability_score": readability_score,
        "sentiment": sentiment,
        "keyword_density": keyword_density,
        "image_count": image_count,
        "script_count": script_count,
        "stylesheet_count": stylesheet_count,
        "has_viewport_meta": has_viewport_meta,
        "heading_count": heading_count,
        "paragraph_count": paragraph_count,
        "status_code": fetch_meta["status_code"],
        "response_time": fetch_meta["response_time"],
        "ttfb": fetch_meta["ttfb"],
        "internal_links": list(sorted(set(internal_links_found))),
        "external_links": list(sorted(set(external_links_found))),
        "semantic_elements": semantic_elements,
        "heading_issues": heading_issues,
        "unlabeled_inputs": unlabeled_inputs,
        "images_without_alt": images_without_alt,
        "depth": depth,
        "http_delivery": fetch_meta["http_delivery"],
        "security": fetch_meta["security"],
        "structured": structured,
        "a11y_extras": a11y_extras,
        "mixed_content": mixed_content,
        "text_hash": fingerprint,
        "read_time_minutes": read_time,
        "lang_attribute": lang_attr,
        "detected_language": detected_language,
        "language_match": language_match,
        "link_rel": link_rel,
        "media_hints": media_hints
    }
