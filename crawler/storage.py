import json

def save_links_as_json(site_structure, filename='links.json'):
    with open(filename, 'w', encoding='utf-8') as file:
        json.dump(site_structure, file, indent=2, ensure_ascii=False)
    print(f"Site structure saved to {filename}")
