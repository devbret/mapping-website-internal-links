import concurrent.futures
from collections import defaultdict, deque
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

from page_worker import analyze_page

from .config import CRAWL_DELAY_SECONDS, FETCH_WORKERS, MAX_PAGES_TO_CRAWL, PARSE_WORKERS
from .fetcher import fetch_page
from .link_graph import annotate_link_graph
from .rate_limiter import RateLimiter
from .robots import fetch_robots_and_sitemaps
from .session import build_session

def crawl_site(start_url, max_links=MAX_PAGES_TO_CRAWL):
    session = build_session()

    start = start_url.rstrip('/')
    visited = set()
    site_structure = {}
    to_visit = deque([(start, 0)])
    queued = {start}
    in_edges = defaultdict(set)
    rate_limiter = RateLimiter(CRAWL_DELAY_SECONDS)

    site_meta = fetch_robots_and_sitemaps(start_url, session)

    pending = {}
    max_in_flight_fetches = FETCH_WORKERS * 2

    with ThreadPoolExecutor(max_workers=FETCH_WORKERS) as fetch_pool, \
         ProcessPoolExecutor(max_workers=PARSE_WORKERS) as parse_pool:

        def dispatch_fetches():
            in_flight = sum(1 for stage, _, _ in pending.values() if stage == "fetch")
            while to_visit and len(visited) < max_links and in_flight < max_in_flight_fetches:
                url, depth = to_visit.popleft()
                if url in visited:
                    continue
                visited.add(url)
                print(f"Crawling: {url} (depth {depth}) ({len(visited)}/{max_links})")
                future = fetch_pool.submit(fetch_page, url, depth, rate_limiter)
                pending[future] = ("fetch", url, depth)
                in_flight += 1

        dispatch_fetches()

        while pending:
            done, _ = concurrent.futures.wait(
                list(pending), return_when=concurrent.futures.FIRST_COMPLETED
            )
            for future in done:
                stage, url, depth = pending.pop(future)
                try:
                    result = future.result()
                except Exception as e:
                    print(f"An unexpected error occurred while processing {url}: {e}")
                    site_structure[url] = {
                        "url": url,
                        "status_code": "Processing Error",
                        "error": str(e),
                        "depth": depth
                    }
                    continue

                if stage == "fetch":
                    if result["page"] is not None:
                        site_structure[url] = result["page"]
                    else:
                        try:
                            parse_future = parse_pool.submit(
                                analyze_page, url, depth, result["html"], start_url, result["fetch_meta"]
                            )
                            pending[parse_future] = ("parse", url, depth)
                        except Exception as e:
                            print(f"An unexpected error occurred while processing {url}: {e}")
                            site_structure[url] = {
                                "url": url,
                                "status_code": "Processing Error",
                                "error": str(e),
                                "depth": depth
                            }
                else:
                    site_structure[url] = result
                    for target in set(result.get("internal_links") or []):
                        in_edges[target].add(url)
                        if target not in queued and len(queued) < max_links:
                            to_visit.append((target, depth + 1))
                            queued.add(target)

            dispatch_fetches()

    root_norm = start_url.rstrip('/')
    annotate_link_graph(site_structure, in_edges, root_norm)

    try:
        if root_norm in site_structure and isinstance(site_structure[root_norm], dict):
            site_structure[root_norm]["site_wide"] = site_meta
    except Exception:
        pass

    return site_structure
