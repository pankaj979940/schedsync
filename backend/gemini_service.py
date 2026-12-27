from __future__ import annotations

import base64
import json
import os
from typing import Optional

from schemas import DaySummary, GoalConfig, ScheduleSlot

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-helium")

TIMETABLE_SCHEMA = {
    "type": "object",
    "properties": {
        "profile_name": {"type": "string"},
        "warnings": {"type": "array", "items": {"type": "string"}},
        "slots": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "day": {"type": "string", "enum": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]},
                    "title": {"type": "string"},
                    "start": {"type": "string", "description": "24-hour HH:MM format"},
                    "end": {"type": "string", "description": "24-hour HH:MM format"},
                    "room": {"type": "string"},
                    "kind": {"type": "string", "enum": ["class", "lab", "shift", "meeting"]},
                    "confidence": {"type": "number", "minimum": 0, "maximum": 1},
                },
                "required": ["day", "title", "start", "end", "room", "kind", "confidence"],
            },
        },
    },
    "required": ["profile_name", "slots", "warnings"],
}


def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    try:
        from google import genai
        return genai.Client(api_key=api_key)
    except Exception as exc:
        print(f"[SchedSync Gemini parse warning] {type(exc).__name__}: {exc}")
        return None


def parse_timetable_with_gemini(
    raw_text: Optional[str] = None,
    file_bytes: Optional[bytes] = None,
    mime_type: Optional[str] = None,
    profile_hint: str = "College Student",
) -> Optional[tuple[str, list[ScheduleSlot], list[str]]]:
    """Extracts structured timetable slots from text, image, or PDF using current google-genai SDK."""
    client = get_gemini_client()
    if not client:
        return None

    prompt = (
        f"You are SchedSync's timetable extraction engine for a {profile_hint}. "
        "Extract every scheduled class, lab, shift, or meeting from the input. "
        "Normalize times to 24-hour HH:MM format (e.g. 13:45). "
        "Use short day names: Mon, Tue, Wed, Thu, Fri, Sat. "
        "Preserve exact room numbers, lab IDs, or locations (use 'TBD' if missing). "
        "Set confidence between 0 and 1 based on legibility. "
        "Do NOT output free gaps; only output fixed busy blocks."
    )

    content_parts: list[dict] = [{"type": "text", "text": prompt}]
    if raw_text:
        content_parts.append({"type": "text", "text": f"Timetable text:\n{raw_text}"})
    if file_bytes and mime_type:
        encoded = base64.b64encode(file_bytes).decode("utf-8")
        part_type = "document" if mime_type == "application/pdf" else "image"
        content_parts.append({
            "type": part_type,
            "data": encoded,
            "mime_type": mime_type,
        })

    try:
        interaction = client.interactions.create(
            model=os.getenv("GEMINI_MODEL", DEFAULT_MODEL),
            input=content_parts,
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": TIMETABLE_SCHEMA,
            },
        )
        payload = json.loads(interaction.output_text)
        slots = [
            ScheduleSlot(
                id=f"ai-{idx + 1}",
                day=item["day"],
                title=item["title"],
                start=item["start"],
                end=item["end"],
                room=item.get("room") or "TBD",
                kind=item.get("kind") or "class",
                confidence=float(item.get("confidence", 0.9)),
            )
            for idx, item in enumerate(payload.get("slots", []))
        ]
        return (
            payload.get("profile_name") or profile_hint,
            slots,
            payload.get("warnings", []),
        )
    except Exception as exc:
        print(f"[SchedSync Gemini parse warning] {type(exc).__name__}: {exc}")
        return None


def generate_coach_note_with_gemini(days: list[DaySummary], goals: GoalConfig) -> Optional[str]:
    """Generates a crisp, personalized 2-sentence burnout-free routine summary."""
    client = get_gemini_client()
    if not client:
        return None

    digest = [
        {
            "day": d.day,
            "end": d.end_time,
            "load": d.day_load,
            "fixed_h": d.fixed_hours,
            "gap_h": d.gap_hours,
            "goal_h": d.scheduled_goal_hours,
        }
        for d in days
    ]

    prompt = (
        "You are SchedSync, a supportive adaptive schedule coach. "
        "Write at most 2 crisp sentences (max 45 words total) explaining how this week's routine "
        "balances light (early-finish) vs heavy (late-finish) days around the user's goals without burnout. "
        f"Goals: {goals.gym_per_week} gym, {goals.sports_per_week} sports, {goals.study_hours_per_week}h study. "
        f"Schedule summary: {json.dumps(digest)}"
    )

    try:
        interaction = client.interactions.create(
            model=os.getenv("GEMINI_MODEL", DEFAULT_MODEL),
            input=prompt,
        )
        text = (interaction.output_text or "").strip()
        return text or None
    except Exception as exc:
        print(f"[SchedSync Gemini parse warning] {type(exc).__name__}: {exc}")
        return None
