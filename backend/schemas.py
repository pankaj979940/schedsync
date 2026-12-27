from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

DayName = Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
BlockKind = Literal["class", "lab", "shift", "meeting", "gap", "gym", "sports", "study", "coding", "revision", "break", "commute"]
EnergyLevel = Literal["fresh", "balanced", "low"]
ChaosType = Literal["cancel_slot", "extend_day", "toggle_low_energy", "add_urgent_meeting"]


class ScheduleSlot(BaseModel):
    id: str
    day: DayName
    title: str
    start: str = Field(..., pattern=r"^\d{2}:\d{2}$", description="24-hour HH:MM start time")
    end: str = Field(..., pattern=r"^\d{2}:\d{2}$", description="24-hour HH:MM end time")
    room: str = "TBD"
    kind: Literal["class", "lab", "shift", "meeting"] = "class"
    confidence: float = Field(default=0.95, ge=0.0, le=1.0)
    cancelled: bool = False


class GoalConfig(BaseModel):
    gym_per_week: int = Field(default=4, ge=0, le=7)
    sports_per_week: int = Field(default=2, ge=0, le=7)
    study_hours_per_week: int = Field(default=10, ge=0, le=40)
    gym_duration_min: int = Field(default=60, ge=30, le=120)
    sports_duration_min: int = Field(default=75, ge=30, le=150)
    preferred_workout_window: Literal["evening", "morning", "flexible"] = "evening"


class TimelineBlock(BaseModel):
    id: str
    day: DayName
    title: str
    start: str
    end: str
    duration_min: int
    room: Optional[str] = None
    category: BlockKind
    source: Literal["fixed", "gap_optimizer", "adaptive_balancer", "chaos_replan"] = "fixed"
    reason: str = ""
    confidence: Optional[float] = None
    transition_note: Optional[str] = None


class DaySummary(BaseModel):
    day: DayName
    end_time: str
    fixed_hours: float
    gap_hours: float
    scheduled_goal_hours: float
    day_load: Literal["light", "moderate", "heavy"]
    burnout_risk: Literal["low", "medium", "high"]
    energy_score: int = Field(..., ge=0, le=100)
    blocks: list[TimelineBlock]
    alerts: list[str] = Field(default_factory=list)


class GoalProgress(BaseModel):
    gym_scheduled: int
    gym_target: int
    sports_scheduled: int
    sports_target: int
    study_hours_scheduled: float
    study_hours_target: int
    reclaimed_gap_hours: float
    total_room_changes: int


class ParseResponse(BaseModel):
    profile_name: str
    source_engine: Literal["gemini-helium", "smart-fallback-parser"]
    slots: list[ScheduleSlot]
    warnings: list[str] = Field(default_factory=list)


class TextParseRequest(BaseModel):
    raw_text: str = Field(..., min_length=5)
    profile_hint: Optional[str] = "College Student"


class PlanRequest(BaseModel):
    slots: list[ScheduleSlot]
    goals: GoalConfig = Field(default_factory=GoalConfig)
    energy_days: list[DayName] = Field(default_factory=list)
    use_ai_coach: bool = True


class ChaosRequest(BaseModel):
    slots: list[ScheduleSlot]
    goals: GoalConfig = Field(default_factory=GoalConfig)
    energy_days: list[DayName] = Field(default_factory=list)
    event_type: ChaosType
    day: DayName
    slot_id: Optional[str] = None
    extend_to: Optional[str] = "18:00"


class ReplanChange(BaseModel):
    day: DayName
    action: str
    impact: str


class PlanResponse(BaseModel):
    days: list[DaySummary]
    goal_progress: GoalProgress
    coach_note: str
    engine: Literal["gemini-helium", "smart-deterministic-engine"]
    changes: list[ReplanChange] = Field(default_factory=list)
