# agents/master_agent.py
import os
import uuid
import json
from typing import List, Dict, Any, Optional, Callable
from dataclasses import dataclass
from pathlib import Path
from pydantic import BaseModel

from agents.tools import (
    list_code_files, read_file, setup_docker_sandbox,
    write_file, build_docker_image
)

# LangChain imports (replace with your Google wrapper)
from langchain import LLMChain, PromptTemplate
from langchain.schema import BaseOutputParser

# NOTE: replace GoogleLLM import below with whichever wrapper you use.
# Example (if installed): from langchain.llms import GooglePalm as GoogleLLM
# or from langchain.llms import VertexAI  etc.
# We'll accept an llm_factory parameter that returns a LangChain LLM instance.


# ---------------------------
# Milestone model for input
# ---------------------------
class Milestone(BaseModel):
    id: int
    title: str
    description: str
    due_date: Optional[str] = None
    payout: Optional[float] = None
    # priority or acceptance criteria if needed
    acceptance_criteria: Optional[str] = None


# ---------------------------
# Planning response parser
# ---------------------------
class JSONListParser(BaseOutputParser):
    """Simple parser that expects the LLM to output a JSON array of tasks."""
    def parse(self, text: str) -> List[Dict[str, Any]]:
        text = text.strip()
        # attempt to find JSON in text; naive approach
        try:
            payload = json.loads(text)
            return payload
        except Exception:
            # fallback: try to extract first {...}
            start = text.find('[')
            end = text.rfind(']') + 1
            if start != -1 and end != -1:
                return json.loads(text[start:end])
            raise ValueError("Failed to parse planning output as JSON list.")


# ---------------------------
# SubAgent skeleton
# ---------------------------
@dataclass
class SubAgentTask:
    name: str
    description: str
    kind: str  
    target_files: Optional[List[str]] = None
    params: Dict[str, Any] = None


class MasterAgent:
    def __init__(self, llm_factory: Callable[[], Any], workspace_root: str):
        """
        llm_factory: function returning a LangChain LLM instance (configured for Google Gen).
        workspace_root: base path where codebase is located or where sandbox will be prepared.
        """
        self.llm_factory = llm_factory
        self.workspace_root = workspace_root

        self.planner_prompt = PromptTemplate(
            input_variables=["milestone", "code_snapshot"],
            template=(
                "You are a software engineering planning agent. Given the following milestone:\n\n"
                "{milestone}\n\n"
                "And a code snapshot summary:\n\n"
                "{code_snapshot}\n\n"
                "Return a JSON array of tasks needed to satisfy this milestone. "
                "Each task must be an object with keys: name, kind (one of unit/selenium/api-curl), description, target_files (list) and params (dict). "
                "Order tasks by priority. Output only valid JSON."
            )
        )
        self.planner_parser = JSONListParser()

    def _summarize_codebase(self, path: str, max_files: int = 30) -> str:
        """Create a small summary of the codebase to pass to planner LLM."""
        files = list_code_files(path)
        sample = files[:max_files]
        summaries = []
        for f in sample:
            try:
                content = read_file(f)
            
                summaries.append({"path": f, "head": content[:200].replace("\n", "\\n")})
            except Exception:
                continue
        return json.dumps(summaries, indent=2)

    def plan_tasks(self, milestone: Milestone, code_path: str) -> List[SubAgentTask]:
        llm = self.llm_factory()
        code_snapshot = self._summarize_codebase(code_path)
        chain = LLMChain(llm=llm, prompt=self.planner_prompt)
        prompt_input = {"milestone": milestone.json(), "code_snapshot": code_snapshot}
        result = chain.run(prompt_input)
        tasks_raw = self.planner_parser.parse(result)
        tasks = []
        for t in tasks_raw:
            tasks.append(SubAgentTask(
                name=t.get("name"),
                description=t.get("description"),
                kind=t.get("kind"),
                target_files=t.get("target_files") or [],
                params=t.get("params") or {}
            ))
        return tasks

    def create_sandbox_and_inject_code(self, code_path: str, sandbox_root: Optional[str] = None) -> str:
        """
        Create sandbox directory and copy necessary files to it.
        Returns sandbox path.
        """
        sandbox_root = sandbox_root or os.path.join(self.workspace_root, f"sandbox_{uuid.uuid4().hex[:8]}")
        ensure_dir = Path(sandbox_root)
        ensure_dir.mkdir(parents=True, exist_ok=True)

        shutil.copytree(code_path, os.path.join(sandbox_root, "project"), dirs_exist_ok=True)

        setup_docker_sandbox(sandbox_root, base_image="python:3.11-slim")
        return sandbox_root

    def spawn_subagents(self, tasks: List[SubAgentTask], code_path: str, sandbox_path: str) -> List[Dict[str, Any]]:
        """
        For each planned task, ask a subagent LLM to generate tests/artifacts and write them to sandbox.
        Returns list of artifacts metadata.
        """
        artifacts = []
        for t in tasks:
            print(f"[MASTER] Spawning subagent for task: {t.name} ({t.kind})")
            sub = SubAgent(self.llm_factory, sandbox_path, code_path)
            artifact = sub.execute_task(t)
            artifacts.append({"task": t.name, "artifact": artifact})
        return artifacts


class SubAgent:
    """
    A single-purpose subagent that takes a task and produces test code/artifacts.
    It is intentionally simple: it uses an LLM with a task-specific prompt template and writes files.
    """
    def __init__(self, llm_factory: Callable[[], Any], sandbox_root: str, project_root: str):
        self.llm_factory = llm_factory
        self.sandbox_root = sandbox_root
        self.project_root = project_root

        self.unit_test_prompt = PromptTemplate(
            input_variables=["file_path", "file_head", "task_description"],
            template=(
                "You are an expert python developer & test-writer. Generate pytest unit tests for the code in {file_path}.\n"
                "Code excerpt (head):\n{file_head}\n\n"
                "Task requirement: {task_description}\n\n"
                "Return a single file content that contains the tests. Include imports and any necessary fixtures. "
                "Do not include any explanation — only the file content."
            )
        )

        self.selenium_prompt = PromptTemplate(
            input_variables=["code_snapshot", "task_description"],
            template=(
                "You are an expert QA engineer. Based on the project snapshot:\n{code_snapshot}\n\n"
                "Write Selenium (Python) integration tests that exercise the web flows required by: {task_description}\n\n"
                "Return a test file content ready to save, and any notes for necessary drivers in a JSON object: "
                '{{"test_content": "...", "notes":"..."}}, output only JSON.'
            )
        )

        self.api_curl_prompt = PromptTemplate(
            input_variables=["api_summary", "task_description"],
            template=(
                "You are an API-test generator. Given these endpoints:\n{api_summary}\n\n"
                "Write a sequence of curl commands (plain text) to test the endpoints required by: {task_description}\n\n"
                "Return a single string containing the curl commands with comments."
            )
        )

    def _write_artifact(self, relative_path: str, content: str) -> str:
        full = os.path.join(self.sandbox_root, relative_path)
        write_file(full, content, overwrite=True)
        return full

    def execute_task(self, task: SubAgentTask) -> Dict[str, Any]:
        llm = self.llm_factory()
        if task.kind == "unit":
            artifacts = []
            for f in (task.target_files or []):
                try:
                    head = read_file(f)[:1000]
                except Exception:
                    head = ""
                chain = LLMChain(llm=llm, prompt=self.unit_test_prompt)
                res = chain.run({"file_path": f, "file_head": head, "task_description": task.description})
                dst = f"project/tests/test_{Path(f).stem}_generated.py"
                self._write_artifact(dst, res)
                artifacts.append(dst)
            return {"type": "unit", "files": artifacts}

        elif task.kind == "selenium":
            code_snapshot = json.dumps([{"path": p, "head": read_file(p)[:200]} for p in list_code_files(self.project_root)][:30])
            chain = LLMChain(llm=llm, prompt=self.selenium_prompt)
            res = chain.run({"code_snapshot": code_snapshot, "task_description": task.description})

            try:
                parsed = json.loads(res)
                test_content = parsed.get("test_content", "")
                notes = parsed.get("notes", "")
            except Exception:
                test_content = res
                notes = ""
            dst = f"project/tests/test_selenium_{uuid.uuid4().hex[:6]}.py"
            self._write_artifact(dst, test_content)
            return {"type": "selenium", "file": dst, "notes": notes}

        elif task.kind == "api-curl":
    
            api_files = [p for p in list_code_files(self.project_root) if "route" in p.lower() or "api" in p.lower()]
            api_summary = json.dumps([{"path": p, "head": read_file(p)[:500]} for p in api_files])
            chain = LLMChain(llm=llm, prompt=self.api_curl_prompt)
            res = chain.run({"api_summary": api_summary, "task_description": task.description})
            dst = f"project/tests/api_curl_{uuid.uuid4().hex[:6]}.sh"
            # ensure script header
            if not res.startswith("#!"):
                res = "#!/usr/bin/env bash\nset -e\n\n" + res
            self._write_artifact(dst, res)
            return {"type": "api-curl", "file": dst}

        else:
            chain = LLMChain(llm=llm, prompt=PromptTemplate(input_variables=["desc"], template="Generate artifacts for: {desc}"))
            res = chain.run({"desc": task.description})
            dst = f"project/tests/artifact_{uuid.uuid4().hex[:6]}.txt"
            self._write_artifact(dst, res)
            return {"type": "generic", "file": dst}
