from __future__ import annotations

import copy
import re
from typing import Optional

from schemas import (
    ChaosRequest,
    DayName,
    DaySummary,
    GoalConfig,
    GoalProgress,
    PlanResponse,
    ReplanChange,
    ScheduleSlot,
    TimelineBlock,
)

DAY_ORDER: list[DayName] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
DAY_ALIASES = {
    "mon": "Mon", "monday": "Mon",
    "tue": "Tue", "tues": "Tue", "tuesday": "Tue",
    "wed": "Wed", "wednesday": "Wed",
    "thu": "Thu", "thur": "Thu", "thurs": "Thu", "thursday": "Thu",
    "fri": "Fri", "friday": "Fri",
    "sat": "Sat", "saturday": "Sat",
}


def to_minutes(hhmm: str) -> int:
    h, m = map(int, hhmm.split(":"))
    return h * 60 + m


def from_minutes(total: int) -> str:
    total = max(0, min(23 * 60 + 59, total))
    return f"{total // 60:02d}:{total % 60:02d}"


def normalize_time_token(token: str) -> Optional[str]:
    clean = token.strip().lower().replace(".", "")
    m = re.match(r"^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$", clean)
    if not m:
        return None
    hour = int(m.group(1))
    minute = int(m.group(2) or "0")
    meridiem = m.group(3)
    if meridiem == "pm" and hour != 12:
        hour += 12
    elif meridiem == "am" and hour == 12:
        hour = 0
    elif not meridiem and 1 <= hour <= 7:
        # Assume afternoon college/work slot for bare hours like 1:45 or 3:00
        hour += 12
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        return None
    return f"{hour:02d}:{minute:02d}"


def fallback_parse_text(raw_text: str) -> tuple[list[ScheduleSlot], list[str]]:
    """Deterministic fallback parser for pasted timetable text when GEMINI_API_KEY is absent."""
    slots: list[ScheduleSlot] = []
    warnings: list[str] = []
    current_day: DayName = "Mon"
    counter = 1

    time_range_re = re.compile(
        r"(\d{1,2}(?::\d{2})?\s*(?:am|pm|AM|PM)?)\s*(?:-|to|–|—)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|AM|PM)?)"
    )
    room_re = re.compile(r"\b(room|rm|lab|hall|wing|bay|zoom|desk|conf)\s*[-#:]?\s*([A-Za-z0-9]+(?:\s+[A-Za-z0-9]+)?)", re.I)

    for raw_line in raw_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        # Detect day header anywhere in line
        day_match = re.match(r"^(monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thur|thu|friday|fri|saturday|sat)\b[:\s-]*", line, re.I)
        if day_match:
            key = day_match.group(1).lower()
            current_day = DAY_ALIASES[key]  # type: ignore[assignment]
            rest = line[day_match.end():].strip()
            if not rest:
                continue
            line = rest

        tr = time_range_re.search(line)
        if not tr:
            continue

        start = normalize_time_token(tr.group(1))
        end = normalize_time_token(tr.group(2))
        if not start or not end or to_minutes(end) <= to_minutes(start):
            warnings.append(f"Skipped invalid time range in: '{line}'")
            continue

        leftover = (line[:tr.start()] + " " + line[tr.end():]).strip(" -|:,")
        room = "TBD"
        rm = room_re.search(leftover)
        if rm:
            room = f"{rm.group(1).title()} {rm.group(2)}".strip()
            leftover = (leftover[:rm.start()] + " " + leftover[rm.end():]).strip(" -|:,")

        title = re.sub(r"\s{2,}", " ", leftover).strip(" -|:,") or f"Session {counter}"
        low_title = title.lower()
        kind = "lab" if "lab" in low_title or "practical" in low_title else (
            "shift" if "shift" in low_title else (
                "meeting" if any(k in low_title for k in ("meeting", "sync", "standup", "review")) else "class"
            )
        )

        slots.append(
            ScheduleSlot(
                id=f"txt-{current_day.lower()}-{counter}",
                day=current_day,
                title=title,
                start=start,
                end=end,
                room=room,
                kind=kind,  # type: ignore[arg-type]
                confidence=0.88 if room != "TBD" else 0.78,
            )
        )
        counter += 1

    if not slots:
        warnings.append("No timetable rows matched. Try lines like: 'Mon 09:00-10:00 Data Structures Room 204'.")
    return slots, warnings


def build_adaptive_plan(
    slots: list[ScheduleSlot],
    goals: GoalConfig,
    energy_days: list[DayName] | None = None,
    coach_note_override: Optional[str] = None,
    changes: list[ReplanChange] | None = None,
) -> PlanResponse:
    low_energy_set = set(energy_days or [])
    by_day: dict[DayName, list[ScheduleSlot]] = {d: [] for d in DAY_ORDER}
    for s in slots:
        if not s.cancelled:
            by_day[s.day].append(s)

    day_meta: dict[DayName, dict] = {}
    total_room_changes = 0

    for day in DAY_ORDER:
        day_slots = sorted(by_day[day], key=lambda x: to_minutes(x.start))
        fixed_min = sum(max(0, to_minutes(s.end) - to_minutes(s.start)) for s in day_slots)
        end_min = max((to_minutes(s.end) for s in day_slots), default=12 * 60)
        last_room = None
        room_changes = 0
        for s in day_slots:
            if last_room and s.room and s.room != last_room:
                room_changes += 1
            last_room = s.room
        total_room_changes += room_changes

        is_heavy = end_min >= 17 * 60 or fixed_min >= 5 * 60
        is_light = end_min <= 14 * 60 and fixed_min <= 3.5 * 60
        load = "heavy" if is_heavy else ("light" if is_light else "moderate")
        if day in low_energy_set and load != "heavy":
            load = "moderate"
        burnout = "high" if (is_heavy and day in low_energy_set) else ("medium" if is_heavy else "low")
        base_energy = 88 if is_light else (72 if load == "moderate" else 52)
        if day in low_energy_set:
            base_energy = max(25, base_energy - 22)

        day_meta[day] = {
            "slots": day_slots,
            "fixed_min": fixed_min,
            "end_min": end_min,
            "room_changes": room_changes,
            "load": load,
            "burnout": burnout,
            "energy": base_energy,
        }

    # Rank days for Gym & Sports so light days (1 PM finishes) carry heavier personal load
    ordered_by_lightness = sorted(
        DAY_ORDER,
        key=lambda d: (
            0 if d not in low_energy_set else 1,
            {"light": 0, "moderate": 1, "heavy": 2}[day_meta[d]["load"]],
            day_meta[d]["end_min"],
            day_meta[d]["fixed_min"],
        ),
    )

    gym_days: set[DayName] = set()
    sports_days: set[DayName] = set()

    for d in ordered_by_lightness:
        if len(gym_days) >= goals.gym_per_week:
            break
        gym_days.add(d)

    for d in ordered_by_lightness:
        if len(sports_days) >= goals.sports_per_week:
            break
        # On heavy or low-energy days, keep at most ONE physical activity (deck rule!)
        if (day_meta[d]["load"] == "heavy" or d in low_energy_set) and d in gym_days:
            continue
        # Prefer spreading sports onto lighter days first
        sports_days.add(d)

    # Second pass if sports still short on non-low-energy light days
    if len(sports_days) < goals.sports_per_week:
        for d in ordered_by_lightness:
            if len(sports_days) >= goals.sports_per_week:
                break
            if d not in sports_days:
                if day_meta[d]["load"] == "heavy" and d in gym_days:
                    continue
                sports_days.add(d)

    remaining_study_min = goals.study_hours_per_week * 60
    reclaimed_gap_min = 0
    gym_scheduled = 0
    sports_scheduled = 0
    study_scheduled_min = 0

    day_summaries: list[DaySummary] = []

    for day in DAY_ORDER:
        meta = day_meta[day]
        day_slots: list[ScheduleSlot] = meta["slots"]
        blocks: list[TimelineBlock] = []
        alerts: list[str] = []

        if day in low_energy_set:
            alerts.append("Low-energy mode active — heavy study shifted off today.")
        if meta["room_changes"] >= 2:
            alerts.append(f"{meta['room_changes']} room changes detected — 10 min transition buffers added.")

        # 1. Fixed slots + smart gap suggestions
        for idx, slot in enumerate(day_slots):
            s_start = to_minutes(slot.start)
            s_end = to_minutes(slot.end)
            prev_end = to_minutes(day_slots[idx - 1].end) if idx > 0 else None
            prev_room = day_slots[idx - 1].room if idx > 0 else None

            if prev_end is not None and s_start > prev_end:
                gap_len = s_start - prev_end
                reclaimed_gap_min += gap_len if gap_len >= 25 else 0
                transition = f"Move {prev_room} -> {slot.room}" if (prev_room and slot.room and prev_room != slot.room) else None
                prev_was_lab = day_slots[idx - 1].kind == "lab"

                if gap_len < 30:
                    blocks.append(TimelineBlock(
                        id=f"gap-{day}-{idx}",
                        day=day,
                        title="Room Transition & Reset",
                        start=from_minutes(prev_end),
                        end=from_minutes(s_start),
                        duration_min=gap_len,
                        room=slot.room,
                        category="break",
                        source="gap_optimizer",
                        reason="Micro-buffer between consecutive slots.",
                        transition_note=transition,
                    ))
                elif gap_len <= 55:
                    blocks.append(TimelineBlock(
                        id=f"gap-{day}-{idx}",
                        day=day,
                        title="Quick Revision & Coffee" if not prev_was_lab else "Lab Recovery Break + Notes",
                        start=from_minutes(prev_end),
                        end=from_minutes(s_start),
                        duration_min=gap_len,
                        room="Campus Cafe / Corridor",
                        category="revision" if not prev_was_lab else "break",
                        source="gap_optimizer",
                        reason="30–55 min gap optimized for low-friction recall + room switch.",
                        transition_note=transition,
                    ))
                else:
                    study_alloc = min(gap_len - 15, max(45, gap_len - 15))
                    if day in low_energy_set:
                        blocks.append(TimelineBlock(
                            id=f"gap-{day}-{idx}",
                            day=day,
                            title="Light Reading & Recharge",
                            start=from_minutes(prev_end),
                            end=from_minutes(s_start),
                            duration_min=gap_len,
                            room="Library Lounge",
                            category="break",
                            source="gap_optimizer",
                            reason="Low-energy mode converted this long gap into light review + rest.",
                            transition_note=transition,
                        ))
                    else:
                        if remaining_study_min < 30:
                            blocks.append(TimelineBlock(
                                id=f"gap-{day}-{idx}",
                                day=day,
                                title="Free Recharge / Club Prep",
                                start=from_minutes(prev_end),
                                end=from_minutes(s_start),
                                duration_min=gap_len,
                                room="Campus Lounge / Library",
                                category="break",
                                source="gap_optimizer",
                                reason="Weekly study target already met — keeping this gap guilt-free.",
                                transition_note=transition,
                            ))
                        else:
                            study_alloc = min(gap_len - 15, remaining_study_min)
                            is_coding = idx % 2 == 1
                            cat = "coding" if is_coding else "study"
                            blocks.append(TimelineBlock(
                                id=f"gap-{day}-{idx}",
                                day=day,
                                title="Deep Coding / Assignments" if is_coding else "Focused Library Study",
                                start=from_minutes(prev_end),
                                end=from_minutes(prev_end + study_alloc),
                                duration_min=study_alloc,
                                room="Central Library" if not is_coding else "CS Study Zone",
                                category=cat,  # type: ignore[arg-type]
                                source="gap_optimizer",
                                reason=f"{gap_len} min gap turned into focused block (+15 min transition buffer).",
                                transition_note=transition,
                            ))
                            study_scheduled_min += study_alloc
                            remaining_study_min = max(0, remaining_study_min - study_alloc)
                            if s_start - (prev_end + study_alloc) >= 10:
                                blocks.append(TimelineBlock(
                                    id=f"buf-{day}-{idx}",
                                    day=day,
                                    title="Walk & Water Buffer",
                                    start=from_minutes(prev_end + study_alloc),
                                    end=from_minutes(s_start),
                                    duration_min=s_start - (prev_end + study_alloc),
                                    room=slot.room,
                                    category="commute",
                                    source="gap_optimizer",
                                    reason="Prevents late arrival to next room.",
                                    transition_note=transition,
                                ))

            blocks.append(TimelineBlock(
                id=slot.id,
                day=day,
                title=slot.title,
                start=slot.start,
                end=slot.end,
                duration_min=max(15, s_end - s_start),
                room=slot.room,
                category=slot.kind,
                source="fixed",
                reason="Extracted from your timetable.",
                confidence=slot.confidence,
            ))

        if day_slots:
            first_slot = day_slots[0]
            alerts.insert(0, f"Next alert: {first_slot.title} at {first_slot.start} ({first_slot.room}).")

        # 2. Adaptive Day Balancing AFTER the fixed day ends (light 1 PM vs heavy 6 PM)
        cursor = max(meta["end_min"] + 30, 13 * 60 + 30 if meta["load"] == "light" else meta["end_min"] + 30)

        # Optional morning workout if user prefers morning and first class starts >= 09:00
        first_start = min((to_minutes(s.start) for s in day_slots), default=10 * 60)
        if goals.preferred_workout_window == "morning" and day in gym_days and first_start >= 8 * 60 + 45:
            gym_end = min(first_start - 30, 7 * 60 + goals.gym_duration_min)
            if gym_end - 7 * 60 >= 40:
                blocks.append(TimelineBlock(
                    id=f"gym-{day}",
                    day=day,
                    title="Morning Gym Session",
                    start="07:00",
                    end=from_minutes(gym_end),
                    duration_min=gym_end - 7 * 60,
                    room="Campus / Local Gym",
                    category="gym",
                    source="adaptive_balancer",
                    reason="Scheduled in morning peak window before first class.",
                ))
                gym_scheduled += 1
                gym_days.discard(day)

        if day in gym_days:
            # On heavy 6 PM days, keep it compact (45 min max) to avoid burnout
            dur = min(goals.gym_duration_min, 45) if meta["load"] == "heavy" else goals.gym_duration_min
            blocks.append(TimelineBlock(
                id=f"gym-{day}",
                day=day,
                title="Gym Workout (Strength)" if meta["load"] != "heavy" else "Light Mobility / Gym",
                start=from_minutes(cursor),
                end=from_minutes(cursor + dur),
                duration_min=dur,
                room="Fitness Center",
                category="gym",
                source="adaptive_balancer",
                reason=(
                    "Heavy day (ends late) — capped at 45 min with zero extra cramming."
                    if meta["load"] == "heavy"
                    else f"Light day ends at {from_minutes(meta['end_min'])} — prime slot for full workout."
                ),
            ))
            cursor += dur + 30
            gym_scheduled += 1

        if day in sports_days:
            dur = goals.sports_duration_min if meta["load"] != "heavy" else 45
            blocks.append(TimelineBlock(
                id=f"sports-{day}",
                day=day,
                title="Sports / Outdoor Cardio",
                start=from_minutes(cursor),
                end=from_minutes(cursor + dur),
                duration_min=dur,
                room="Sports Ground / Court",
                category="sports",
                source="adaptive_balancer",
                reason="Auto-placed on a balanced day to keep campus life active.",
            ))
            cursor += dur + 30
            sports_scheduled += 1

        # Add adaptive evening study block on light/moderate days only
        if remaining_study_min >= 45 and meta["load"] != "heavy" and day not in low_energy_set and cursor <= 20 * 60:
            study_block = 90 if (meta["load"] == "light" and remaining_study_min >= 90) else 60
            study_block = min(study_block, remaining_study_min)
            blocks.append(TimelineBlock(
                id=f"study-{day}",
                day=day,
                title="Evening Study & Revision",
                start=from_minutes(cursor),
                end=from_minutes(cursor + study_block),
                duration_min=study_block,
                room="Study Desk",
                category="study",
                source="adaptive_balancer",
                reason=(
                    f"Balanced onto {day} because it finishes early at {from_minutes(meta['end_min'])}."
                    if meta["load"] == "light"
                    else "Steady weekly goal progress without exceeding 9:30 PM cutoff."
                ),
            ))
            study_scheduled_min += study_block
            remaining_study_min -= study_block
            cursor += study_block

        # Wind-down reminder on heavy days
        if meta["load"] == "heavy":
            alerts.append(f"Heavy day ending {from_minutes(meta['end_min'])} — extra study auto-shifted to lighter days.")

        blocks.sort(key=lambda b: to_minutes(b.start))
        gap_hrs = round(sum(b.duration_min for b in blocks if b.source == "gap_optimizer") / 60, 1)
        goal_hrs = round(sum(b.duration_min for b in blocks if b.category in ("gym", "sports", "study", "coding")) / 60, 1)

        day_summaries.append(DaySummary(
            day=day,
            end_time=from_minutes(meta["end_min"]) if day_slots else "Free",
            fixed_hours=round(meta["fixed_min"] / 60, 1),
            gap_hours=gap_hrs,
            scheduled_goal_hours=goal_hrs,
            day_load=meta["load"],
            burnout_risk=meta["burnout"],
            energy_score=meta["energy"],
            blocks=blocks,
            alerts=alerts,
        ))

    light_days = [d.day for d in day_summaries if d.day_load == "light"]
    heavy_days = [d.day for d in day_summaries if d.day_load == "heavy"]
    default_coach = (
        f"Balanced {', '.join(light_days) or 'lighter days'} for full Gym, Sports & Study blocks, "
        f"while protecting {', '.join(heavy_days) or 'busy days'} from burnout. "
        f"Reclaimed {round(reclaimed_gap_min / 60, 1)} hrs of campus gaps automatically."
    )

    return PlanResponse(
        days=day_summaries,
        goal_progress=GoalProgress(
            gym_scheduled=gym_scheduled,
            gym_target=goals.gym_per_week,
            sports_scheduled=sports_scheduled,
            sports_target=goals.sports_per_week,
            study_hours_scheduled=round(study_scheduled_min / 60, 1),
            study_hours_target=goals.study_hours_per_week,
            reclaimed_gap_hours=round(reclaimed_gap_min / 60, 1),
            total_room_changes=total_room_changes,
        ),
        coach_note=coach_note_override or default_coach,
        engine="smart-deterministic-engine",
        changes=changes or [],
    )


def apply_chaos_replan(req: ChaosRequest) -> tuple[list[ScheduleSlot], list[DayName], PlanResponse]:
    """Mutates schedule state for one-click live Chaos Re-Plan and computes a readable diff."""
    before = build_adaptive_plan(req.slots, req.goals, req.energy_days)
    updated_slots = copy.deepcopy(req.slots)
    updated_energy = list(req.energy_days)
    changes: list[ReplanChange] = []

    if req.event_type == "cancel_slot":
        target = next((s for s in updated_slots if s.id == req.slot_id), None)
        if not target:
            target = next((s for s in updated_slots if s.day == req.day and not s.cancelled), None)
        if target:
            target.cancelled = True
            changes.append(ReplanChange(
                day=target.day,
                action=f"Cancelled '{target.title}' ({target.start}–{target.end})",
                impact="Opened a fresh adaptive block and reduced daily fatigue.",
            ))
    elif req.event_type == "extend_day":
        target_end = req.extend_to or "18:00"
        updated_slots.append(ScheduleSlot(
            id=f"chaos-ext-{req.day.lower()}-{len(updated_slots) + 1}",
            day=req.day,
            title="Extended Lab / Overtime",
            start="16:00",
            end=target_end,
            room="Lab 301",
            kind="lab",
            confidence=1.0,
        ))
        changes.append(ReplanChange(
            day=req.day,
            action=f"Extended {req.day} to {target_end}",
            impact="Switched day to Heavy load, capped fitness, shifted extra study to light days.",
        ))
    elif req.event_type == "toggle_low_energy":
        if req.day in updated_energy:
            updated_energy.remove(req.day)
            changes.append(ReplanChange(
                day=req.day,
                action=f"Restored normal energy on {req.day}",
                impact="Deep study and full workout slots restored.",
            ))
        else:
            updated_energy.append(req.day)
            changes.append(ReplanChange(
                day=req.day,
                action=f"Enabled Low-Energy Recovery on {req.day}",
                impact="Converted long gaps into rest & shifted intense sessions to fresher days.",
            ))
    elif req.event_type == "add_urgent_meeting":
        updated_slots.append(ScheduleSlot(
            id=f"chaos-mtg-{req.day.lower()}-{len(updated_slots) + 1}",
            day=req.day,
            title="Urgent Team Sync",
            start="15:00",
            end="16:00",
            room="Room 101 / Meet",
            kind="meeting",
            confidence=1.0,
        ))
        changes.append(ReplanChange(
            day=req.day,
            action=f"Inserted Urgent Sync on {req.day} (15:00–16:00)",
            impact="Re-timed gaps and pushed evening routine cleanly.",
        ))

    after = build_adaptive_plan(updated_slots, req.goals, updated_energy, changes=changes)
    # Tag blocks that moved or changed on affected days
    before_by_day = {d.day: {f"{b.title}|{b.start}|{b.end}" for b in d.blocks} for d in before.days}
    for d in after.days:
        if d.day == req.day:
            for b in d.blocks:
                sig = f"{b.title}|{b.start}|{b.end}"
                if sig not in before_by_day.get(d.day, set()) and b.source != "fixed":
                    b.source = "chaos_replan"
        elif before_by_day.get(d.day, set()) != {f"{b.title}|{b.start}|{b.end}" for b in d.blocks}:
            changes.append(ReplanChange(
                day=d.day,
                action="Auto-rebalanced weekly goals",
                impact="Absorbed shifted Study / Gym / Sports sessions seamlessly.",
            ))

    after.changes = changes
    return updated_slots, updated_energy, after
