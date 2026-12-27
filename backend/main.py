from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from gemini_service import (
    generate_coach_note_with_gemini,
    get_gemini_client,
    parse_timetable_with_gemini,
)
from samples import list_sample_summaries
from scheduler import apply_chaos_replan, build_adaptive_plan, fallback_parse_text
from schemas import ChaosRequest, ParseResponse, PlanRequest, PlanResponse, TextParseRequest

load_dotenv(Path(__file__).resolve().parent / ".env")

app = FastAPI(
    title="SchedSync API",
    version="1.0.0",
    description="AI-Powered Adaptive Routine Planner backend by Team ERROR 404 (DreamSpark Hackathon)",
)

origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "*").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    gemini_ready = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return {
        "status": "ok",
        "service": "SchedSync API",
        "team": "ERROR 404",
        "gemini_configured": gemini_ready,
        "model": os.getenv("GEMINI_MODEL", "gemini-helium"),
        "mode": "gemini-ai" if gemini_ready else "smart-deterministic-fallback",
    }


@app.get("/api/samples")
def get_samples() -> dict:
    return {"samples": list_sample_summaries()}


@app.post("/api/parse/text", response_model=ParseResponse)
def parse_text(req: TextParseRequest) -> ParseResponse:
    ai_result = parse_timetable_with_gemini(raw_text=req.raw_text, profile_hint=req.profile_hint or "College Student")
    if ai_result and ai_result[1]:
        profile_name, slots, warnings = ai_result
        return ParseResponse(
            profile_name=profile_name,
            source_engine="gemini-helium",
            slots=slots,
            warnings=warnings,
        )

    slots, warnings = fallback_parse_text(req.raw_text)
    if not os.getenv("GEMINI_API_KEY", "").strip():
        warnings.append("Running Smart Fallback Parser. Add GEMINI_API_KEY in backend/.env for Gemini Vision/AI extraction.")
    return ParseResponse(
        profile_name=req.profile_hint or "Imported Timetable",
        source_engine="smart-fallback-parser",
        slots=slots,
        warnings=warnings,
    )


@app.post("/api/parse/file", response_model=ParseResponse)
async def parse_file(
    file: UploadFile = File(...),
    profile_hint: Optional[str] = Form("College Student"),
) -> ParseResponse:
    allowed = {"image/png", "image/jpeg", "image/webp", "application/pdf"}
    if file.content_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Upload PNG, JPG, WEBP, or PDF.",
        )

    content = await file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 15 MB).")

    ai_result = parse_timetable_with_gemini(
        file_bytes=content,
        mime_type=file.content_type,
        profile_hint=profile_hint or "College Student",
    )
    if ai_result and ai_result[1]:
        profile_name, slots, warnings = ai_result
        return ParseResponse(
            profile_name=profile_name,
            source_engine="gemini-helium",
            slots=slots,
            warnings=warnings,
        )

    raise HTTPException(
        status_code=503,
        detail=(
            "Image/PDF OCR requires GEMINI_API_KEY configured in backend/.env. "
            "For offline demoing, paste timetable text or load a 1-click sample profile."
        ),
    )


@app.post("/api/plan", response_model=PlanResponse)
def generate_plan(req: PlanRequest) -> PlanResponse:
    plan = build_adaptive_plan(req.slots, req.goals, req.energy_days)
    if req.use_ai_coach and get_gemini_client() is not None:
        note = generate_coach_note_with_gemini(plan.days, req.goals)
        if note:
            plan.coach_note = note
            plan.engine = "gemini-helium"
    return plan


@app.post("/api/chaos")
def chaos_replan(req: ChaosRequest) -> dict:
    updated_slots, updated_energy, plan = apply_chaos_replan(req)
    return {
        "slots": [s.model_dump() for s in updated_slots],
        "energy_days": updated_energy,
        "plan": plan.model_dump(),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
