import os

from server import app, load_crawled_data

if __name__ == "__main__":
    load_crawled_data()
    debug = os.getenv("FLASK_DEBUG", "0").lower() in ("1", "true", "yes")
    app.run(debug=debug)
