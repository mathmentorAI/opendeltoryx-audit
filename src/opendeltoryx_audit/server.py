"""Loopback-only UI for live Gate evaluations."""

import argparse
import hashlib
import json
import os
import secrets
import sqlite3
import threading
import webbrowser
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated, Literal
from urllib.parse import urlsplit
from uuid import uuid4

import uvicorn
from claimlayer.v4.planner import (
    DERIVATION_PLANNER_PROMPT_VERSION,
    build_derivation_planner_model,
    verify_claim,
)
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, SecretStr, StringConstraints
from starlette.middleware.trustedhost import TrustedHostMiddleware

ROOT = Path(__file__).parent
GATE = "a8e95106960a4cd3994d5159d7b46eaaecffb5be"
PROVIDERS = {
    "Google Gemini": (
        "https://generativelanguage.googleapis.com/v1beta/openai",
        "GEMINI_API_KEY",
        "gemini-3.8-flash",
    ),
    "NVIDIA NIM": (
        "https://integrate.api.nvidia.com/v1",
        "NVIDIA_API_KEY",
        "nvidia/nemotron-3.5-super-vl-120b-a12b",
    ),
    "OpenAI": ("https://api.openai.com/v1", "OPENAI_API_KEY", ""),
    "Servidor propio": (
        os.getenv("AUDIT_BASE_URL", "http://127.0.0.1:11434/v1"),
        "AUDIT_API_KEY",
        os.getenv("AUDIT_MODEL", ""),
    ),
}
Text = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100000)
]


class Evidence(BaseModel):
    sources: list[Text] = Field(min_length=1, max_length=10)
    question: Text
    claim: Text
    product: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)
    ]
    value_type: Literal["number", "date", "text", "boolean", "weekday", "structured"]
    response_kind: Literal["answer", "abstention"]
    profile: Literal["auto", "physical", "standard", "es"] = "auto"

    def group(self):
        same = self.model_dump(exclude={"product", "claim", "response_kind"})
        return hashlib.sha256(json.dumps(same, sort_keys=True).encode()).hexdigest()


class Audit(BaseModel):
    evidence: Evidence
    provider: str
    model: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=180)
    ]
    key: SecretStr = SecretStr("")
    repeat: bool = True


def config():
    return {
        name: dict(
            url=url,
            model=model,
            ready=bool(os.environ.get(env))
            or (
                name == "Servidor propio"
                and urlsplit(url).hostname in ("127.0.0.1", "localhost", "::1")
            ),
        )
        for name, (url, env, model) in PROVIDERS.items()
    }


def execute(job):
    if DERIVATION_PLANNER_PROMPT_VERSION != "gate-layers-planner-50":
        raise HTTPException(
            409, "La versión de Gate instalada no coincide con la requerida."
        )
    if job.provider not in PROVIDERS:
        raise HTTPException(400, "Proveedor desconocido.")
    url, env, _ = PROVIDERS[job.provider]
    parts = urlsplit(url)
    local = parts.hostname in ("127.0.0.1", "localhost", "::1")
    if (
        parts.username
        or parts.password
        or parts.query
        or parts.fragment
        or not parts.hostname
        or not (parts.scheme == "https" or (local and parts.scheme == "http"))
    ):
        raise HTTPException(
            400, "Usa una URL HTTPS sin credenciales o un servidor local."
        )
    key = (
        job.key.get_secret_value().strip()
        or os.environ.get(env)
        or ("local" if local else None)
    )
    if not key:
        raise HTTPException(400, "Configura la clave del proveedor antes de auditar.")
    effort = "low" if job.provider == "Google Gemini" else None
    model = build_derivation_planner_model(
        key,
        base_url=url,
        model=job.model,
        timeout=120,
        max_tokens=32768,
        enable_thinking=True,
        reasoning_effort=effort,
    )
    ev = job.evidence
    record = dict(
        id=uuid4().hex,
        created=datetime.now(timezone.utc).isoformat(),
        group=ev.group(),
        evidence=ev.model_dump(),
        config=dict(
            audit="0.1.0",
            gate_commit=GATE,
            prompt=DERIVATION_PLANNER_PROMPT_VERSION,
            provider=job.provider,
            url=url,
            model=job.model,
            thinking=True,
            reasoning_effort=effort,
            timeout=120,
            max_tokens=32768,
            structured_output=False,
            transport_retries=2,
            max_retries=2,
            format_retries=1,
            review_retries=1,
            min_confidence_lower=None,
            max_uncertainty_width=None,
            enforce_capacity=True,
            repeat=job.repeat,
        ),
        receipts=[],
        blocked=None,
    )
    previous = None
    for _ in range(2 if job.repeat else 1):
        try:
            previous = verify_claim(
                {f"source_{i}": s for i, s in enumerate(ev.sources, 1)},
                ev.claim,
                objective={"question": ev.question, "value_type": ev.value_type},
                response_kind=ev.response_kind,
                previous_result=previous,
                model=model,
                unit_profile=ev.profile,
                max_retries=2,
                structured_output=False,
                enforce_capacity=True,
            )
            receipt = previous.to_dict()
        except Exception as error:
            record["blocked"] = "Error de ejecución: " + type(error).__name__
            break
        # Some providers echo authorization data in diagnostic messages.
        raw = json.dumps(receipt, ensure_ascii=False)
        if key != "local" and key in raw:
            record["blocked"] = (
                "El proveedor devolvió la clave en el recibo. Se descartó por privacidad."
            )
            break
        record["receipts"].append(receipt)
        category = receipt["decision"]["payload"].get("escalation_category")
        trace = receipt.get("trace") or {}
        if category == "infrastructure_error" or trace.get("infrastructure_error"):
            record["blocked"] = (
                "Proveedor inaccesible. Revisa la clave, el modelo y la conexión."
            )
            break
        if category == "capacity_limit" or trace.get("status") == "capacity_blocked":
            record["blocked"] = "Capacidad insuficiente para ejecutar la prueba."
            break
    return record


def summary(record):
    ev = record["evidence"]
    receipts = record["receipts"]
    decision = receipts[-1]["decision"]["payload"] if receipts else {}
    return {
        k: record[k] for k in ("id", "created", "group", "blocked", "config")
    } | dict(
        question=ev["question"],
        product=ev["product"],
        kind=ev["response_kind"],
        status=(decision.get("answer_resolution") or {}).get("status"),
        resolution=(decision.get("objective_resolution") or {}).get("status"),
        disposition=decision.get("disposition"),
        category=decision.get("escalation_category"),
    )


def create_app(directory):
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])
    token = secrets.token_urlsafe(32)
    running = threading.Lock()
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    path = directory / "history.sqlite"
    path.touch(mode=0o600, exist_ok=True)

    @contextmanager
    def database():
        db = sqlite3.connect(path)
        try:
            with db:
                yield db
        finally:
            db.close()

    with database() as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS audits(id TEXT PRIMARY KEY, summary TEXT, record TEXT)"
        )

    @app.middleware("http")
    async def guard(request: Request, call_next):
        if request.url.path.startswith("/api/"):
            origin = request.headers.get("origin")
            if request.headers.get("x-audit-session") != token or (
                origin and origin != "http://" + request.headers.get("host", "")
            ):
                return JSONResponse(
                    {"detail": "Sesión no válida. Recarga la página."}, 403
                )
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
        )
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    @app.exception_handler(RequestValidationError)
    async def invalid(request, exc):
        return JSONResponse(
            {"detail": "Revisa los campos obligatorios y la longitud de los textos."},
            422,
        )

    @app.get("/")
    def index():
        return HTMLResponse(
            (ROOT / "web/index.html")
            .read_text(encoding="utf-8")
            .replace("SESSION_TOKEN", token)
        )

    @app.get("/api/settings")
    def settings():
        return {
            "providers": config(),
            "examples": json.loads(
                (ROOT / "examples.json").read_text(encoding="utf-8")
            ),
        }

    @app.get("/api/audits")
    def history():
        with database() as db:
            return [
                json.loads(row[0])
                for row in db.execute("SELECT summary FROM audits ORDER BY rowid DESC")
            ]

    @app.get("/api/audits/{uid}")
    def detail(uid: str):
        with database() as db:
            row = db.execute("SELECT record FROM audits WHERE id=?", (uid,)).fetchone()
        if not row:
            raise HTTPException(404, "Auditoría no encontrada.")
        return json.loads(row[0])

    @app.delete("/api/audits/{uid}")
    def delete(uid: str):
        with database() as db:
            db.execute("DELETE FROM audits WHERE id=?", (uid,))
        return {"deleted": uid}

    @app.post("/api/audits")
    def audit(job: Audit):
        if not running.acquire(blocking=False):
            raise HTTPException(409, "Ya hay una auditoría en curso.")
        try:
            record = execute(job)
            with database() as db:
                db.execute(
                    "INSERT INTO audits VALUES (?,?,?)",
                    (record["id"], json.dumps(summary(record)), json.dumps(record)),
                )
            return record
        finally:
            running.release()

    app.mount("/assets", StaticFiles(directory=ROOT / "web"))
    return app


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", default=8765, type=int)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    directory = Path(os.getenv("AUDIT_HOME", str(Path.home() / ".opendeltoryx-audit")))
    app = create_app(directory)
    if not args.no_browser:
        threading.Timer(
            1, webbrowser.open, args=[f"http://127.0.0.1:{args.port}/"]
        ).start()
    uvicorn.run(
        app, host="127.0.0.1", port=args.port, proxy_headers=False, access_log=False
    )


if __name__ == "__main__":
    main()
