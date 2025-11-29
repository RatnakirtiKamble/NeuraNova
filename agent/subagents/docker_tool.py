# subagents/docker_tool.py
import os
import shutil
import subprocess
import uuid
from pathlib import Path
from typing import Optional

def ensure_dir(p: str):
    Path(p).mkdir(parents=True, exist_ok=True)

class DockerSandboxTool:
    """
    Creates a sandbox directory that contains a copy of the project and a simple Dockerfile.
    Provides optional build/run helpers.
    """

    def setup_sandbox(self, codebase_path: str, sandbox_root_base: str = "/tmp") -> str:
        """
        Copies the codebase into a new sandbox folder and writes a Dockerfile and run script.
        Returns sandbox path.
        """
        sandbox_id = uuid.uuid4().hex[:8]
        sandbox_dir = os.path.join(sandbox_root_base, f"sandbox_{sandbox_id}")
        ensure_dir(sandbox_dir)

        dst_project = os.path.join(sandbox_dir, "project")
        shutil.copytree(codebase_path, dst_project, dirs_exist_ok=True)

        dockerfile = f"""
FROM python:3.11-slim
WORKDIR /workspace
COPY ./project /workspace
RUN apt-get update && apt-get install -y curl wget git && \
    pip install --no-cache-dir pytest selenium requests
CMD ["bash"]
"""
        with open(os.path.join(sandbox_dir, "Dockerfile"), "w", encoding="utf-8") as f:
            f.write(dockerfile.strip())

        run_sh = """#!/usr/bin/env bash
set -e
cd /workspace
pytest -q || exit 1
"""
        run_path = os.path.join(sandbox_dir, "run_tests.sh")
        with open(run_path, "w", encoding="utf-8") as f:
            f.write(run_sh)
        os.chmod(run_path, 0o755)

        return sandbox_dir

    def build_image(self, sandbox_dir: str, tag: Optional[str] = None) -> dict:
        tag = tag or f"sandbox_image:{uuid.uuid4().hex[:8]}"
        proc = subprocess.run(["docker", "build", "-t", tag, "."], cwd=sandbox_dir,
                              capture_output=True, text=True)
        return {"returncode": proc.returncode, "output": proc.stdout + proc.stderr, "tag": tag}

    def run_tests_in_container(self, tag: str, timeout: int = 60) -> dict:
        proc = subprocess.run(["docker", "run", "--rm", tag, "/bin/bash", "-lc", "./run_tests.sh"],
                              capture_output=True, text=True, timeout=timeout)
        return {"returncode": proc.returncode, "output": proc.stdout + proc.stderr}
