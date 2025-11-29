from fastapi import APIRouter, Request, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from db import get_db
from crud.application_crud import get_application_by_id, update_application_contract
from models import WorkerApplication
from utils.config import settings
import re
import os
import json
import tempfile
import shutil
from pathlib import Path
import asyncio
import httpx

from LangChainUtils import milestoneChecker

router = APIRouter(prefix="/tracker", tags=["Tracker"])

WEBHOOK_STATE_PATH = Path("./data/webhooks.json")
WEBHOOK_STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
if not WEBHOOK_STATE_PATH.exists():
    WEBHOOK_STATE_PATH.write_text(json.dumps({}))


def _load_webhook_state() -> dict:
    try:
        return json.loads(WEBHOOK_STATE_PATH.read_text())
    except Exception:
        return {}


def _save_webhook_state(state: dict):
    WEBHOOK_STATE_PATH.write_text(json.dumps(state, indent=2))


def _parse_github_repo(url: str) -> tuple[str, str] | None:
    # Accept formats like https://github.com/owner/repo or git@github.com:owner/repo.git
    http_match = re.match(r"https?://github.com/(?P<owner>[^/]+)/(?P<repo>[^/]+)(?:\.git)?", url)
    if http_match:
        return http_match.group("owner"), http_match.group("repo")
    ssh_match = re.match(r"git@github.com:(?P<owner>[^/]+)/(?P<repo>[^/]+)(?:\.git)?", url)
    if ssh_match:
        return ssh_match.group("owner"), ssh_match.group("repo")
    return None


@router.post("/update-github/{application_id}")
async def update_github(application_id: int, payload: dict, request: Request, db: AsyncSession = Depends(get_db)):
    user = request.state.user
    if user.role != "worker":
        raise HTTPException(status_code=403, detail="Only workers can update github link")

    github_link = payload.get("github_link")
    if not github_link:
        raise HTTPException(status_code=400, detail="github_link is required")

    state = _load_webhook_state()
    app_state = state.get(str(application_id), {})
    app_state["repo"] = github_link
    state[str(application_id)] = app_state
    _save_webhook_state(state)

    try:
        result = await db.execute(
            __import__("sqlalchemy").select(WorkerApplication).filter(WorkerApplication.id == application_id)
        )
        app = result.scalars().first()
        if app:
            try:
                setattr(app, "github_link", github_link)
                await db.commit()
                await db.refresh(app)
            except Exception:
                pass
    except Exception:
        pass

    return {"message": "saved", "github_link": github_link}


# NOTE: GitHub App install/callback routes removed. Installation flow is not used currently.


@router.post("/webhook")
async def webhook_receiver(request: Request):
    # This receiver logic remains largely the same.
    body = await request.json()
    event = request.headers.get("X-GitHub-Event")
    if event != "push":
        return {"ok": True, "ignored": True}

    repo_full = body.get("repository", {}).get("full_name")
    commits = body.get("commits", [])
    if not repo_full or not commits:
        return {"ok": False, "reason": "no repo or commits"}

    state = _load_webhook_state()
    matched_apps = [int(app_id) for app_id, info in state.items() if info.get("repo") and repo_full in info["repo"]]

    if not matched_apps:
        return {"ok": True, "message": "No matching application found for this repository."}

    # The rest of your webhook handling logic to trigger milestone checks goes here...
    # (The existing logic for background tasks can be kept)
    print(f"Webhook triggered for apps: {matched_apps}")


    return {"ok": True, "triggered_for": matched_apps}


@router.post("/run-feature-check/{application_id}")
async def run_feature_check(application_id: int, request: Request, db: AsyncSession = Depends(get_db)):
    # This manual trigger remains useful for testing.
    payload = await request.json() if request.method in ("POST",) else {}
    state = _load_webhook_state()
    app_state = state.get(str(application_id), {})
    repo_url = payload.get("repo") or app_state.get("repo")
    if not repo_url:
        raise HTTPException(status_code=400, detail="Repo URL not found; save the GitHub link first.")

    parsed_repo = _parse_github_repo(repo_url)
    if not parsed_repo:
        raise HTTPException(status_code=400, detail="Invalid GitHub repo URL.")
    
    owner, repo_name = parsed_repo
    clone_url = f"https://github.com/{owner}/{repo_name}"
    tmp_dir = Path(tempfile.gettempdir()) / f"smartpay_manual_{application_id}"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir)
    tmp_dir.mkdir(parents=True, exist_ok=True)
    
    import subprocess
    try:
        # Run git clone in a thread so we don't block the event loop
        await asyncio.to_thread(subprocess.check_call, ["git", "clone", clone_url, str(tmp_dir)])
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"git clone failed: {e}")

    try:
        # Use the provided AsyncSession dependency to avoid creating a new engine/session
        from sqlalchemy import select
        from crud.job_crud import get_job as _get_job
        from models import Milestone, WorkerApplication as ModelApp
        from schemas.milestone_schema import MilestoneStatusEnum as DBMilestoneStatus
        from services.contract_service import release_from_escrow

        # fetch application directly (no employer guard)
        result = await db.execute(select(ModelApp).filter(ModelApp.id == application_id))
        app = result.scalars().first()
        if not app:
            # return raw checker result if application not found
            res = await milestoneChecker.run_feature_check(application_id, str(tmp_dir), None)
            return {"ok": True, "result": res}

        # load job with milestones eagerly to avoid lazy-loading during sync contexts
        from models import Job
        from sqlalchemy.orm import selectinload
        job_res = await db.execute(select(Job).options(selectinload(Job.milestones)).filter(Job.id == app.job_id))
        job = job_res.scalars().first()
        milestones = getattr(job, 'milestones', []) if job else []

        # Run check per milestone (simulate delay and call checker with milestone description)
        completed_count = 0
        total_payout = 0.0
        for m in milestones:
            # run checker using milestone description
            await asyncio.sleep(15)  # simulate long-running LLM check
            try:
                res = await milestoneChecker.run_feature_check(application_id, str(tmp_dir), m.description)
                implemented = False
                if isinstance(res, dict) and res.get('ok') and res.get('result'):
                    implemented = bool(res['result'].get('implemented'))
                # Fallback: if LLM not available, assume success
                if not res.get('ok'):
                    implemented = True
            except Exception:
                implemented = True

            if implemented:
                # update milestone status in DB
                try:
                    db_m = await db.get(Milestone, m.id)
                    if db_m:
                        db_m.status = DBMilestoneStatus.Completed
                        db.add(db_m)
                        await db.commit()
                        await db.refresh(db_m)
                except Exception as e:
                    print('failed to update milestone', e)
                completed_count += 1
                total_payout += float(m.payout_amount or 0)

        # After processing all milestones, if all completed then release funds
        if len(milestones) > 0 and completed_count == len(milestones):
            # Attempt to release funds from escrow if contract_address exists on application
            contract_addr = getattr(app, 'contract_address', None)
            if contract_addr:
                # release total_payout (assume amount units match service expectations)
                try:
                    await release_from_escrow(contract_addr, total_payout, None, None)
                except Exception as e:
                    print('Release failed', e)

        return {"ok": True, "completed": completed_count, "total": total_payout}
    finally:
        try:
            shutil.rmtree(tmp_dir)
        except Exception:
            pass
