# subagents/code_reader.py
import os
from pathlib import Path
from typing import List, Dict

CODE_EXTS = {".py", ".js", ".ts", ".jsx", ".tsx", ".java", ".go", ".json", ".yaml", ".yml"}

def list_code_files(root: str, exts: set = CODE_EXTS) -> List[str]:
    files = []
    for p in Path(root).rglob("*"):
        if p.is_file() and p.suffix.lower() in exts:
            files.append(str(p))
    return sorted(files)

def read_file(path: str, max_chars: int = 2000) -> str:
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            data = f.read(max_chars)
            return data
    except Exception:
        return ""

def build_code_snapshot(root: str, max_files: int = 30) -> Dict[str, str]:
    files = list_code_files(root)
    snapshot = {}
    for f in files[:max_files]:
        snapshot[f] = read_file(f, max_chars=4000)
    return snapshot
