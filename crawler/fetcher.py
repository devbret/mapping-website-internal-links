import time

import requests

from .headers import extract_http_delivery, extract_security_headers
from .session import get_thread_session

def fetch_page(normalized_url, depth, rate_limiter):
    rate_limiter.wait()
    session = get_thread_session()

    try:
        start_time = time.time()
        response = session.get(normalized_url, timeout=10)
        response_time = time.time() - start_time
    except requests.exceptions.Timeout:
        print(f"Timeout crawling {normalized_url}")
        return {"page": {
            "url": normalized_url,
            "status_code": "Timeout",
            "error": "Request timed out",
            "depth": depth
        }}
    except requests.exceptions.RequestException as e:
        print(f"Failed to crawl {normalized_url}: {e}")
        return {"page": {
            "url": normalized_url,
            "status_code": "Error",
            "error": str(e),
            "depth": depth
        }}

    status_code = response.status_code
    ttfb = round(response.elapsed.total_seconds() if response.elapsed else 0, 3)

    if status_code != 200:
        print(f"Skipping {normalized_url} due to status code: {status_code}")
        return {"page": {
            "url": normalized_url,
            "status_code": status_code,
            "error": "Failed to fetch",
            "depth": depth,
            "ttfb": ttfb,
            "http_delivery": extract_http_delivery(response),
            "security": extract_security_headers(response),
        }}

    content_type = response.headers.get('content-type', '').lower()
    if 'text/html' not in content_type:
        print(f"Skipping {normalized_url} as content type is not HTML: {content_type}")
        return {"page": {
            "url": normalized_url,
            "status_code": status_code,
            "error": "Not HTML content",
            "depth": depth,
            "ttfb": ttfb,
            "http_delivery": extract_http_delivery(response),
            "security": extract_security_headers(response),
        }}

    return {
        "page": None,
        "html": response.text,
        "fetch_meta": {
            "status_code": status_code,
            "response_time": round(response_time, 2),
            "ttfb": ttfb,
            "http_delivery": extract_http_delivery(response),
            "security": extract_security_headers(response),
        }
    }
