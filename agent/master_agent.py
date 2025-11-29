# master_agent.py
import json
from typing import Dict, Any, List, Callable

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate

from agent.subagents.docker_tool import DockerSandboxTool
from agent.subagents.code_reader import build_code_snapshot
from agent.subagents.test_generator import TestGeneratorTool
from agent.hash_utils import calculate_expected_hash, calculate_subagent_hash

from backend.utils import settings
from agent.json_utils import extract_json


LLM = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2,
    api_key=settings.GEMINI_API_KEY
)


class MasterAgent:
    def __init__(self):
        self.llm = LLM

        self.subagents: Dict[str, Callable] = {
            "generate_unit_tests": self._run_unit_tests,
            "generate_api_tests": self._run_api_tests,
            "generate_selenium_tests": self._run_selenium_tests,
        }

        self.docker_tool = DockerSandboxTool()
        self.test_tool = TestGeneratorTool()

    # -------------------------------------------------------
    # TASK SELECTION
    # -------------------------------------------------------
    def decide_tasks(self, milestone: dict):
        ALLOWED = [
            "setup_sandbox",
            "analyze_codebase",
            "generate_unit_tests",
            "generate_api_tests",
            "generate_selenium_tests"
        ]

        prompt = f"""
    You are a MASTER agent task planner.

    Here is the milestone:
    {json.dumps(milestone, indent=2)}

    You may ONLY answer using the following EXACT task keys:

    {ALLOWED}

    Rules:
    - Always include: setup_sandbox, analyze_codebase
    - If milestone mentions "unit test" or "models" → include generate_unit_tests
    - If milestone mentions "api" or "endpoint" → include generate_api_tests
    - If milestone mentions "ui" or "frontend" → include generate_selenium_tests

    Return ONLY JSON:
    {{ "tasks": ["task1", "task2", ...] }}

    Never invent new task names.
    """

        res = self.llm.invoke(prompt).content
        parsed = extract_json(res)
        tasks = [t for t in parsed["tasks"] if t in ALLOWED]

        if "setup_sandbox" not in tasks:
            tasks.insert(0, "setup_sandbox")
        if "analyze_codebase" not in tasks:
            tasks.insert(1, "analyze_codebase")

        return tasks


    # -------------------------------------------------------
    # SUBAGENT EXECUTION WRAPPERS
    # -------------------------------------------------------
    def _run_unit_tests(self, sandbox: str, milestone: Dict[str, Any]):
        return self.test_tool.generate_unit_tests(sandbox, milestone, target_files=None)

    def _run_api_tests(self, sandbox: str, milestone: Dict[str, Any]):
        return self.test_tool.generate_api_tests(sandbox, milestone)

    def _run_selenium_tests(self, sandbox: str, milestone: Dict[str, Any]):
        return self.test_tool.generate_selenium_tests(sandbox, milestone)

    # -------------------------------------------------------
    # MAIN EXECUTION LOOP (ADDED)
    # -------------------------------------------------------
    def execute(self, codebase_path: str, milestone: Dict[str, Any]) -> Dict[str, Any]:
        """
        Pipeline:
         1. Decide tasks
         2. Always run setup_sandbox + analyze_codebase
         3. Execute each subagent in order
         4. Validate returned hashes
         5. Return artifacts + validation summary
        """

        tasks = self.decide_tasks(milestone)

        if "setup_sandbox" not in tasks:
            tasks.insert(0, "setup_sandbox")
        if "analyze_codebase" not in tasks:
            tasks.insert(1, "analyze_codebase")

        sandbox = None
        code_snapshot = None
        validation_results = []

        # =====================================================
        # TASK EXECUTION LOOP
        # =====================================================
        for task in tasks:

            # PRE-CALCULATE EXPECTED HASH
            expected_hash = calculate_expected_hash(task, milestone)
            received_hash = None
            artifact = None
            success = True

            # -------------------------------------------------
            # SETUP SANDBOX
            # -------------------------------------------------
            if task == "setup_sandbox":
                sandbox = self.docker_tool.setup_sandbox(codebase_path)
                received_hash = calculate_subagent_hash(task, milestone, True)
                artifact = {"sandbox_path": sandbox}

            # -------------------------------------------------
            # ANALYZE CODEBASE
            # -------------------------------------------------
            elif task == "analyze_codebase":
                if not sandbox:
                    raise RuntimeError("Sandbox missing before analyze_codebase")

                code_snapshot = build_code_snapshot(sandbox + "/project")

                received_hash = calculate_subagent_hash(task, milestone, True)
                artifact = {
                    "snapshot_preview": list(code_snapshot.keys())[:10]
                }

            # -------------------------------------------------
            # SUBAGENT EXECUTION LOOP (THE PART YOU ASKED FOR)
            # -------------------------------------------------
            else:
                if task not in self.subagents:
                    success = False
                    received_hash = ""
                    artifact = f"No subagent registered for task '{task}'"
                else:
                    # Execute actual subagent
                    out = self.subagents[task](sandbox, milestone)

                    success = out.get("success", False)
                    received_hash = out.get("hash", "")
                    artifact = out.get("artifact", None)

            # -------------------------------------------------
            # VALIDATION BLOCK
            # -------------------------------------------------
            validation_results.append({
                "task": task,
                "expected_hash": expected_hash,
                "received_hash": received_hash,
                "valid": (expected_hash == received_hash),
                "success": success,
                "artifact": artifact
            })

        # =====================================================
        # RETURN FINAL OUTPUT
        # =====================================================
        return {
            "sandbox": sandbox,
            "milestone": milestone,
            "validation": validation_results
        }
