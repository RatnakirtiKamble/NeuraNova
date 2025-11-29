import hashlib
import json
from typing import Dict, Any

def _normalize_milestone(m: Dict[str, Any]) -> str:
    return json.dumps(m, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

def calculate_expected_hash(task: str, milestone: Dict[str, Any]) -> str:
    payload = task + _normalize_milestone(milestone) + "true"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()

def calculate_subagent_hash(task: str, milestone: Dict[str, Any], success: bool) -> str:
    suffix = "true" if success else "false"
    payload = task + _normalize_milestone(milestone) + suffix
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()
