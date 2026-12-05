import os

from anthropic import Anthropic
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("ANTHROPIC_API_KEY")
if not api_key:
    raise ValueError("ANTHROPIC_API_KEY not found in environment variables. Please set it in your .env file.")

try:
    anthropic = Anthropic(api_key=api_key)
except Exception as e:
    raise ValueError(f"Failed to initialize Anthropic client: {e}")
