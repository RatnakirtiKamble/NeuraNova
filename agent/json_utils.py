import json
import re

def extract_json(text: str):
    """Extracts first valid JSON object from an LLM string."""
    if not text or not text.strip():
        raise ValueError("LLM returned empty response")

    cleaned = re.sub(r"```(json)?", "", text).strip()

    try:
        return json.loads(cleaned)
    except:
        pass

    json_pattern = r"\{(?:[^{}]|(?:\{[^{}]*\}))*\}"
    match = re.search(json_pattern, cleaned, re.DOTALL)
    if match:
        return json.loads(match.group(0))

    raise ValueError("No valid JSON found in LLM response")
