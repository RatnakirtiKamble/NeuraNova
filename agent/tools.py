# agents/tools.py
import os
import shutil
import subprocess
from pathlib import Path
from typing import List, Optional, Tuple

def list_code_files(path: str, exts: Optional[List[str]] = None) -> List[str]:
    p = Path(path)
    exts = exts or [".py", ".js", ".ts", ".java", ".go", ".sh"]
    files = [str(f) for f in p.rglob("*") if f.suffix in exts and f.is_file()]
    return files

def read_file(path: str) -> str:
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()

def ensure_dir(path: str):
    Path(path).mkdir(parents=True, exist_ok=True)

def setup_docker_sandbox(sandbox_dir: str, base_image: str = "python:3.11-slim") -> None:
    """
    Create a small sandbox with a Dockerfile and helper script.
    """
    ensure_dir(sandbox_dir)
    dockerfile = f"""
    FROM {base_image}
    WORKDIR /workspace
    COPY . /workspace
    RUN apt-get update && apt-get install -y curl unzip wget default-jdk git xvfb gnupg2 \
        && pip install --no-cache-dir pytest selenium requests
    # chromedriver + chrome installation steps could go here (simplified)
    CMD ["bash"]
    """
    with open(os.path.join(sandbox_dir, "Dockerfile"), "w") as f:
        f.write(dockerfile.strip())
    # Add an entrypoint script to run tests later
    run_tests_sh = """#!/usr/bin/env bash
    set -e
    echo "Running pytest..."
    pytest -q || exit 1
    """
    with open(os.path.join(sandbox_dir, "run_tests.sh"), "w") as f:
        f.write(run_tests_sh)
    os.chmod(os.path.join(sandbox_dir, "run_tests.sh"), 0o755)

def build_docker_image(sandbox_dir: str, image_tag: str) -> Tuple[int, str]:
    """
    Builds the docker image. Returns (returncode, output).
    """
    proc = subprocess.run(["docker", "build", "-t", image_tag, "."],
                          cwd=sandbox_dir, capture_output=True, text=True)
    return proc.returncode, proc.stdout + proc.stderr

def run_docker_container(image_tag: str, mounts: Optional[List[str]] = None, cmd: Optional[str] = None) -> Tuple[int, str]:
    """
    Runs the docker container - synchronous wrapper. mounts is list of "-v src:dst"
    """
    docker_cmd = ["docker", "run", "--rm"]
    if mounts:
        for m in mounts:
            docker_cmd += ["-v", m]
    docker_cmd += [image_tag]
    if cmd:
        docker_cmd += ["/bin/bash", "-lc", cmd]
    proc = subprocess.run(docker_cmd, capture_output=True, text=True)
    return proc.returncode, proc.stdout + proc.stderr

def write_file(path: str, content: str, overwrite: bool = True):
    ensure_dir(os.path.dirname(path))
    mode = "w" if overwrite else "x"
    with open(path, mode, encoding="utf-8") as f:
        f.write(content)
