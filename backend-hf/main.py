import base64
import os
import uuid
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "")
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET", "media")

app = FastAPI(title="Foreververse Hugging Face Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase = None
if SUPABASE_URL and SUPABASE_ANON_KEY:
    supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)


class UploadPayload(BaseModel):
    name: str
    type: str | None = None
    data: str


class SectionPayload(BaseModel):
    value: Any


def ensure_db_table() -> dict[str, Any]:
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase env vars are not configured")

    response = supabase.table("app_settings").select("value").eq("key", "db").maybe_single().execute()
    if getattr(response, "error", None):
        raise HTTPException(status_code=500, detail=str(response.error))

    row = response.data
    if not row:
        return {"gallery": [], "letters": [], "popups": [], "dobLock": {}, "puzzle": {}, "music": [], "timeline": [], "settings": {}, "users": []}
    return row.get("value") or {}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/db")
def get_db():
    return ensure_db_table()


@app.post("/api/db/{section}")
def update_section(section: str, payload: dict[str, Any]):
    db = ensure_db_table()
    db[section] = payload
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase env vars are not configured")

    response = supabase.table("app_settings").upsert({"key": "db", "value": db}).execute()
    if getattr(response, "error", None):
        raise HTTPException(status_code=500, detail=str(response.error))

    return {"success": True, section: payload}


@app.post("/api/upload")
def upload_file(payload: UploadPayload):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase env vars are not configured")

    file_bytes = base64.b64decode(payload.data)
    file_name = f"{uuid.uuid4().hex}_{payload.name.replace(' ', '_')}"

    storage_response = supabase.storage.from_(SUPABASE_BUCKET).upload(file_name, file_bytes, file_options={"content-type": payload.type or "application/octet-stream"})
    if getattr(storage_response, "error", None):
        raise HTTPException(status_code=500, detail=str(storage_response.error))

    public_url = supabase.storage.from_(SUPABASE_BUCKET).get_public_url(file_name)
    return {"success": True, "url": public_url}
