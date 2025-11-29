"""
Milestone Checker

AI-powered milestone verification system using Google Gemini.
Analyzes code repositories to determine if project milestones have been implemented.

Key Features:
- Repository code analysis and snippet collection
- AI-powered milestone verification using Google Gemini
- Confidence scoring and evidence collection
- Automated code review and suggestions

Dependencies:
- langchain_google_genai: For Google Gemini integration
- Google Gemini API key required in settings
"""

import asyncio
from pathlib import Path
from typing import Optional, Dict, Any
import os
import json
import re

from utils.config import settings

try:
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain.prompts import PromptTemplate
except Exception:
    ChatGoogleGenerativeAI = None
    PromptTemplate = None


def _collect_repo_snippets(repo_path: str, max_chars: int = 20000) -> str:
    p = Path(repo_path)
    search_root = p / "dist"
    if not search_root.exists():
        search_root = p

    allowed = {'.js', '.ts', '.py', '.json', '.md', '.html', '.css', '.txt', '.jsx', '.tsx'}
    parts = []
    total = 0
    for fp in sorted(search_root.rglob("*")):
        if not fp.is_file():
            continue
        if fp.suffix.lower() not in allowed:
            continue
        try:
            text = fp.read_text(errors='ignore')
        except Exception:
            continue
        snippet = text[:4000]
        entry = f"FILE: {fp.relative_to(p)}\n---\n{snippet}\n\n"
        parts.append(entry)
        total += len(entry)
        if total > max_chars:
            break

    return "\n".join(parts)


def _clean_model_output(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"```$", "", cleaned).strip()
    return cleaned


async def run_feature_check(application_id: int, repo_path: str, milestone_text: Optional[str]):
    """
    Use Gemini (via langchain_google_genai.ChatGoogleGenerativeAI) to check whether the repository at repo_path
    implements the given milestone_text. Returns a parsed JSON result with fields:
      - implemented: bool
      - confidence: float 0..1
      - evidence: list of {file, snippet}
      - suggestions: list[str]
    """
    repo_dir = Path(repo_path)
    if not repo_dir.exists():
        return {"ok": False, "error": "repo not found"}

    if not milestone_text:
        return {"ok": False, "error": "milestone_text is required for Gemini-based check"}

    if ChatGoogleGenerativeAI is None:
        return {"ok": False, "error": "langchain_google_genai not installed"}

    if not getattr(settings, 'GEMINI_API_KEY', None):
        return {"ok": False, "error": "GEMINI_API_KEY not configured in settings"}

    # Collect repository snippets to provide context to the model
    repo_snippets = _collect_repo_snippets(repo_path)

    prompt_template = """
You are an automated code reviewer with access to repository snippets.
Goal: determine whether the repository implements the following milestone/feature:
""" + '{milestone}' + """

You will be provided with a set of file snippets below. Carefully analyze the snippets and answer with a JSON object only, with the following schema:
{
  "implemented": boolean,           // true if milestone appears implemented
  "confidence": number,             // 0.0 - 1.0
  "evidence": [                     // list of up to 5 evidence items
    {"file": "path/to/file", "snippet": "short code excerpt or reason"}
  ],
  "suggestions": ["next steps or tests to run"]
}

Only return valid JSON. Do not include explanatory text outside the JSON. Use the repository snippets to justify your answer.

Repository snippets:
{snippets}
"""

    prompt_text = prompt_template.format(milestone=milestone_text, snippets=repo_snippets)

    # instantiate LLM
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2, api_key=settings.GEMINI_API_KEY)

    # Call the blocking SDK in a thread to avoid blocking the event loop
    loop = asyncio.get_event_loop()

    def invoke():
        resp = llm.invoke(prompt_text)
        return resp.content

    try:
        raw = await loop.run_in_executor(None, invoke)
    except Exception as e:
        return {"ok": False, "error": f"LLM invocation failed: {e}"}

    cleaned = _clean_model_output(raw)
    try:
        parsed = json.loads(cleaned)
    except Exception as e:
        # return raw output for debugging
        return {"ok": False, "error": "failed to parse model output as JSON", "raw": cleaned}

    return {"ok": True, "application_id": application_id, "result": parsed, "raw": cleaned}

