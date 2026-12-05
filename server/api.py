from flask import Blueprint, jsonify, request

from anthropic_api import analyze_with_anthropic

from .data_store import get_site_structure

api = Blueprint('api', __name__)

@api.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    if not data or 'url' not in data:
        return jsonify({"error": "Missing 'url' in request body"}), 400

    site_data = get_site_structure()
    requested_url = data['url'].rstrip("/")
    page_data = site_data.get(requested_url) or site_data.get(requested_url + "/")

    if not page_data:
        print(f"Debug: URL '{requested_url}' not found in site_structure.")
        print(f"Debug: Available keys: {list(site_data.keys())[:5]}")
        return jsonify({"error": "No data found for this URL"}), 404

    try:
        analysis = analyze_with_anthropic(page_data)
        return jsonify({"analysis": analysis})
    except Exception as e:
        print(f"Error during analysis for {requested_url}: {e}")
        return jsonify({"error": f"An error occurred during analysis: {str(e)}"}), 500

@api.route('/api/urls')
def list_urls():
    return jsonify(list(get_site_structure().keys()))
