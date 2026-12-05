import subprocess
import sys

from crawler import MAX_PAGES_TO_CRAWL, WEBSITE_TO_CRAWL, crawl_site, save_links_as_json

if __name__ == "__main__":
    crawled_site_structure = crawl_site(WEBSITE_TO_CRAWL, MAX_PAGES_TO_CRAWL)
    save_links_as_json(crawled_site_structure)
    print("Crawling complete. Starting Flask server subprocess...")
    subprocess.run([sys.executable, "flask_server.py"])
    print("Flask server subprocess has been initiated.")
