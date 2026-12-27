from __future__ import annotations

from schemas import GoalConfig, ScheduleSlot

SAMPLES: dict[str, dict] = {
    "college_cse": {
        "id": "college_cse",
        "label": "B.Tech CSE (Irregular Campus)",
        "persona": "College Student",
        "description": "Swings between 1:00 PM light days and 6:00 PM lab-heavy days with 45 min–2 hr campus gaps.",
        "goals": GoalConfig(
            gym_per_week=4,
            sports_per_week=2,
            study_hours_per_week=10,
            gym_duration_min=60,
            sports_duration_min=75,
            preferred_workout_window="evening",
        ).model_dump(),
        "slots": [
            # Monday (1 PM - 6 PM mix with exact deck-like gaps!)
            {"id": "mon-1", "day": "Mon", "title": "Data Structures Lecture", "start": "09:00", "end": "10:00", "room": "Room 204", "kind": "class", "confidence": 0.98},
            {"id": "mon-2", "day": "Mon", "title": "OS Systems Lab", "start": "11:30", "end": "13:00", "room": "Lab 115", "kind": "lab", "confidence": 0.96},
            {"id": "mon-3", "day": "Mon", "title": "DBMS Lecture", "start": "13:45", "end": "15:15", "room": "Room 308", "kind": "class", "confidence": 0.95},
            {"id": "mon-4", "day": "Mon", "title": "AI Seminar", "start": "17:15", "end": "18:00", "room": "Hall 102", "kind": "class", "confidence": 0.91},
            # Tuesday (Light day ends at 1 PM!)
            {"id": "tue-1", "day": "Tue", "title": "Computer Networks", "start": "09:00", "end": "10:30", "room": "Room 210", "kind": "class", "confidence": 0.97},
            {"id": "tue-2", "day": "Tue", "title": "Discrete Math Tutorial", "start": "11:15", "end": "12:45", "room": "Room 104", "kind": "class", "confidence": 0.93},
            # Wednesday (Heavy lab day ends 5:45 PM)
            {"id": "wed-1", "day": "Wed", "title": "DBMS Lab", "start": "09:30", "end": "11:30", "room": "Lab 202", "kind": "lab", "confidence": 0.96},
            {"id": "wed-2", "day": "Wed", "title": "Software Engineering", "start": "13:00", "end": "14:00", "room": "Room 305", "kind": "class", "confidence": 0.95},
            {"id": "wed-3", "day": "Wed", "title": "ML Practical", "start": "15:45", "end": "17:45", "room": "Lab 301", "kind": "lab", "confidence": 0.92},
            # Thursday (Light day ends 1:15 PM)
            {"id": "thu-1", "day": "Thu", "title": "Operating Systems", "start": "09:00", "end": "10:00", "room": "Room 204", "kind": "class", "confidence": 0.98},
            {"id": "thu-2", "day": "Thu", "title": "Cloud Foundations", "start": "11:45", "end": "13:15", "room": "Room 402", "kind": "class", "confidence": 0.94},
            # Friday (Moderate day ends 4:15 PM)
            {"id": "fri-1", "day": "Fri", "title": "Algorithms Lecture", "start": "09:30", "end": "11:00", "room": "Room 201", "kind": "class", "confidence": 0.97},
            {"id": "fri-2", "day": "Fri", "title": "Mini Project Review", "start": "12:45", "end": "14:15", "room": "Innovation Lab", "kind": "lab", "confidence": 0.89},
            {"id": "fri-3", "day": "Fri", "title": "Technical Communication", "start": "15:00", "end": "16:15", "room": "Room 108", "kind": "class", "confidence": 0.94},
            # Saturday (Super light morning)
            {"id": "sat-1", "day": "Sat", "title": "Coding Club Standup", "start": "10:00", "end": "11:30", "room": "Auditorium B", "kind": "meeting", "confidence": 0.91},
        ],
    },
    "working_pro": {
        "id": "working_pro",
        "label": "Working Professional (Hybrid)",
        "persona": "Working Professional",
        "description": "Fragmented meetings, commute buffers, and late syncs balanced around fitness and upskilling.",
        "goals": GoalConfig(
            gym_per_week=4,
            sports_per_week=1,
            study_hours_per_week=8,
            gym_duration_min=60,
            sports_duration_min=60,
            preferred_workout_window="evening",
        ).model_dump(),
        "slots": [
            {"id": "wp-m1", "day": "Mon", "title": "Sprint Standup", "start": "09:30", "end": "10:15", "room": "Zoom A", "kind": "meeting", "confidence": 0.99},
            {"id": "wp-m2", "day": "Mon", "title": "Client Architecture Sync", "start": "12:00", "end": "13:30", "room": "Conf Room 4B", "kind": "meeting", "confidence": 0.96},
            {"id": "wp-m3", "day": "Mon", "title": "Design Review", "start": "16:00", "end": "17:30", "room": "Floor 3 Hub", "kind": "meeting", "confidence": 0.95},
            {"id": "wp-t1", "day": "Tue", "title": "Engineering Deep Block", "start": "10:00", "end": "12:00", "room": "Desk", "kind": "shift", "confidence": 0.98},
            {"id": "wp-t2", "day": "Tue", "title": "1:1 Manager Sync", "start": "14:00", "end": "14:45", "room": "Room 2C", "kind": "meeting", "confidence": 0.97},
            {"id": "wp-w1", "day": "Wed", "title": "Product Planning", "start": "09:00", "end": "11:00", "room": "Boardroom", "kind": "meeting", "confidence": 0.95},
            {"id": "wp-w2", "day": "Wed", "title": "QA War Room", "start": "13:00", "end": "15:00", "room": "Lab 5", "kind": "shift", "confidence": 0.94},
            {"id": "wp-w3", "day": "Wed", "title": "Stakeholder Demo", "start": "17:00", "end": "18:00", "room": "Main Hall", "kind": "meeting", "confidence": 0.96},
            {"id": "wp-th1", "day": "Thu", "title": "API Integration Sprint", "start": "09:30", "end": "12:30", "room": "Remote", "kind": "shift", "confidence": 0.97},
            {"id": "wp-f1", "day": "Fri", "title": "Release Retro", "start": "10:30", "end": "12:00", "room": "Zoom B", "kind": "meeting", "confidence": 0.98},
            {"id": "wp-f2", "day": "Fri", "title": "All-Hands Townhall", "start": "15:00", "end": "16:30", "room": "Auditorium", "kind": "meeting", "confidence": 0.95},
        ],
    },
    "shift_crew": {
        "id": "shift_crew",
        "label": "Rotating Shift Team (Support / Hospital)",
        "persona": "Shift Crew",
        "description": "Changing morning/split/evening shifts across sites — protects recovery sleep and workout consistency.",
        "goals": GoalConfig(
            gym_per_week=3,
            sports_per_week=2,
            study_hours_per_week=6,
            gym_duration_min=45,
            sports_duration_min=60,
            preferred_workout_window="flexible",
        ).model_dump(),
        "slots": [
            {"id": "sh-m1", "day": "Mon", "title": "Morning Ops Shift", "start": "08:00", "end": "13:00", "room": "Bay North", "kind": "shift", "confidence": 0.97},
            {"id": "sh-t1", "day": "Tue", "title": "Split Shift - Wing A", "start": "09:00", "end": "12:00", "room": "Wing A", "kind": "shift", "confidence": 0.95},
            {"id": "sh-t2", "day": "Tue", "title": "Split Shift - Wing C", "start": "14:30", "end": "18:00", "room": "Wing C", "kind": "shift", "confidence": 0.94},
            {"id": "sh-w1", "day": "Wed", "title": "Afternoon Ops Shift", "start": "12:00", "end": "18:00", "room": "Control Desk 2", "kind": "shift", "confidence": 0.96},
            {"id": "sh-th1", "day": "Thu", "title": "Morning Briefing + Shift", "start": "08:30", "end": "13:00", "room": "Depot East", "kind": "shift", "confidence": 0.93},
            {"id": "sh-f1", "day": "Fri", "title": "Training & Safety Audit", "start": "10:00", "end": "12:30", "room": "Training Rm 3", "kind": "meeting", "confidence": 0.92},
            {"id": "sh-f2", "day": "Fri", "title": "Coverage Shift", "start": "14:30", "end": "17:30", "room": "Bay South", "kind": "shift", "confidence": 0.94},
            {"id": "sh-s1", "day": "Sat", "title": "Weekend Handover", "start": "09:00", "end": "11:30", "room": "Main Desk", "kind": "shift", "confidence": 0.96},
        ],
    },
}


def list_sample_summaries() -> list[dict]:
    return [
        {
            "id": s["id"],
            "label": s["label"],
            "persona": s["persona"],
            "description": s["description"],
            "goals": s["goals"],
            "slots": [ScheduleSlot(**slot).model_dump() for slot in s["slots"]],
        }
        for s in SAMPLES.values()
    ]
