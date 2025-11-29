# agent/subagents/test_generator.py
import os
import hashlib
from agent.hash_utils import calculate_subagent_hash
from backend.utils import settings
from langchain_google_genai import ChatGoogleGenerativeAI


LLM = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2,
    api_key=settings.GEMINI_API_KEY
)


class TestGeneratorTool:

    # ---------------------------------------------
    # INTERNAL HELPER
    # ---------------------------------------------
    def _write_file(self, path: str, content: str):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            f.write(content)

    # ---------------------------------------------
    # UNIT TESTS
    # ---------------------------------------------
    def generate_unit_tests(self, sandbox: str, milestone, target_files=None):
        prompt = f"""
        You are a senior engineer.
        Generate Python unit tests for the following milestone:
        {milestone}

        Return ONLY raw code.
        """

        try:
            output = LLM.invoke(prompt).content

            path = f"{sandbox}/generated_tests/unit/test_generated.py"
            self._write_file(path, output)

            return {
                "success": True,
                "artifact": {"file": path},
                "hash": calculate_subagent_hash("generate_unit_tests", milestone, True)
            }

        except Exception as e:
            return {
                "success": False,
                "artifact": str(e),
                "hash": calculate_subagent_hash("generate_unit_tests", milestone, False)
            }

    # ---------------------------------------------
    # API TESTS (cURL)
    # ---------------------------------------------
    def generate_api_tests(self, sandbox: str, milestone):
        prompt = f"""
        Generate curl-based API endpoint tests based on this milestone:
        {milestone}

        Return ONLY raw bash script.
        """

        try:
            output = LLM.invoke(prompt).content

            path = f"{sandbox}/generated_tests/api/test_api.sh"
            self._write_file(path, output)

            return {
                "success": True,
                "artifact": {"file": path},
                "hash": calculate_subagent_hash("generate_api_tests", milestone, True)
            }

        except Exception as e:
            return {
                "success": False,
                "artifact": str(e),
                "hash": calculate_subagent_hash("generate_api_tests", milestone, False)
            }

    # ---------------------------------------------
    # SELENIUM TESTS
    # ---------------------------------------------
    def generate_selenium_tests(self, sandbox: str, milestone):
        prompt = f"""
        Generate Selenium UI tests based on this milestone:
        {milestone}

        Only return test code.
        """

        try:
            output = LLM.invoke(prompt).content

            path = f"{sandbox}/generated_tests/selenium/test_selenium.py"
            self._write_file(path, output)

            return {
                "success": True,
                "artifact": {"file": path},
                "hash": calculate_subagent_hash("generate_selenium_tests", milestone, True)
            }

        except Exception as e:
            return {
                "success": False,
                "artifact": str(e),
                "hash": calculate_subagent_hash("generate_selenium_tests", milestone, False)
            }
