import json

SYSTEM_PROMPT = """You are an expert analyst. Your task is to review structured JSON data from a webpage.
Summarize the strengths and weaknesses of this page in terms of SEO, accessibility, and semantic HTML structure.
Provide specific, actionable suggestions for improvements.
Structure your response clearly, using Markdown for headings (e.g., ## Strengths, ## Weaknesses, ## Suggestions)."""


def build_user_message(trimmed_data):
    return f"""
Here is a structured JSON of a webpage:

{json.dumps(trimmed_data, indent=2)}

Please analyze it based on the instructions provided.
"""
