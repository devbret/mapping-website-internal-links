import json
import os

DATA_FILE = 'links.json'

site_structure = {}
_data_mtime = None

def load_crawled_data(filename=DATA_FILE):
    global site_structure, _data_mtime
    try:
        with open(filename, 'r') as f:
            site_structure = json.load(f)
        _data_mtime = os.path.getmtime(filename)
        print(f"Successfully loaded {len(site_structure)} URLs from {filename}")
    except FileNotFoundError:
        print(f"ERROR: {filename} not found. Make sure app.py has run and created it.")
        site_structure = {}
        _data_mtime = None
    except json.JSONDecodeError:
        print(f"ERROR: Could not decode JSON from {filename}. It might be corrupted.")
        site_structure = {}
        _data_mtime = None

def get_site_structure(filename=DATA_FILE):
    try:
        current_mtime = os.path.getmtime(filename)
    except OSError:
        return site_structure
    if current_mtime != _data_mtime:
        load_crawled_data(filename)
    return site_structure
