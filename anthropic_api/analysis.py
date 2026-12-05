import json

from .client import anthropic
from .page_fields import trim_page_data
from .prompts import SYSTEM_PROMPT, build_user_message


def analyze_with_anthropic(page_data):
    trimmed_data = trim_page_data(page_data)
    user_message_content = build_user_message(trimmed_data)

    try:
        response = anthropic.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=8000,
            temperature=0.5,
            system=[
                {
                    "type": "text",
                    "text": SYSTEM_PROMPT,
                    "cache_control": {"type": "ephemeral"},
                }
            ],
            messages=[
                {
                    "role": "user",
                    "content": user_message_content
                }
            ]
        )
        if response.content:
            text_parts = [
                block.text for block in response.content
                if getattr(block, "type", None) == "text"
            ]
            if text_parts:
                return "".join(text_parts).strip()
        return "No content returned from API."

    except Exception as e:
        error_message = f"Anthropic API error: {e}"
        print(error_message)
        if hasattr(e, 'response') and hasattr(e.response, 'json'):
            try:
                error_details = e.response.json()
                error_message += f" | Details: {json.dumps(error_details)}"
            except json.JSONDecodeError:
                error_message += f" | Details: (Could not decode JSON error response from API)"


        raise Exception(error_message)
