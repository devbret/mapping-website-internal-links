import os

from dotenv import load_dotenv

load_dotenv()

WEBSITE_TO_CRAWL = os.getenv("WEBSITE_TO_CRAWL", "https://www.example.com/")

MAX_PAGES_TO_CRAWL = int(os.getenv("MAX_PAGES_TO_CRAWL", "50"))

CRAWL_DELAY_SECONDS = float(os.getenv("CRAWL_DELAY_SECONDS", "1.0"))

FETCH_WORKERS = max(1, int(os.getenv("FETCH_WORKERS", "8")))

PARSE_WORKERS = max(1, int(os.getenv("PARSE_WORKERS", str(max(1, (os.cpu_count() or 2) - 1)))))

USER_AGENT = 'MyCrawler/1.0'
