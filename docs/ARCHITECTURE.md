# SchedSync — System Architecture & Judge Q&A

## 1. End-to-End Architecture

```mermaid
flowchart LR
    A["Input Layer\n(Photo / PDF / Raw Text / Goals)"] --> B["FastAPI Gateway\n(/api/parse/*, /api/plan, /api/chaos)"]
    B --> C["AI Extraction Layer\nGemini API (gemini-helium)\nStructured JSON Schema"]
    C --> D["Human-in-the-Loop Verification\nEditable Slot Table + Confidence %"]
    D --> E["Adaptive Scheduling Engine\nSmart Gap Optimizer +\nLight/Heavy Day Balancer"]
    E --> F["Chaos Re-Plan Engine\nCancel / Extend / Low Energy / Urgent Sync"]
    F --> G["React + Tailwind Dashboard\nTimeline • Week Load • Live Room Alerts"]
```

---

## 2. How the Scheduling Algorithm Works

1. **Classify Each Day (`light` / `moderate` / `heavy`)**
   - **Light day:** Finishes ≤ `2:00 PM` and ≤ `3.5 hrs` fixed classes → prime slot for full **Gym**, **Sports**, and **90 min Study**.
   - **Moderate day:** Balanced finish → steady goals without exceeding `9:30 PM`.
   - **Heavy day:** Finishes ≥ `5:00 PM` or ≥ `5 hrs` fixed → **Burnout Shield** caps fitness at 45 min, blocks extra evening study, and shifts load onto lighter days.
   - **Low-Energy Override:** Drops energy score by 22 points and converts long gaps into light review & recharge.

2. **Smart Gap Optimizer**
   - `< 30 min`: Room transition & reset buffer (with explicit `Move Room A → Room B` cue).
   - `30–55 min`: Quick revision & coffee (or **Lab Recovery Break** immediately after a lab session).
   - `> 55 min`: Focused coding or library study block + reserved **15 min walk & water buffer** so the user never misses the next room.

3. **Weekly Goal Balancing**
   - Ranks days by lightness and energy availability (excluding low-energy days first).
   - Prevents stacking two intense physical sessions on a heavy or low-energy day.
   - Tracks reclaimed gap hours and total room changes across the week.

4. **Chaos Re-Plan Diffing**
   - Snapshots the schedule before applying an event (`cancel_slot`, `extend_day`, `toggle_low_energy`, `add_urgent_meeting`).
   - Re-runs the adaptive balancer and tags newly shifted blocks as `chaos_replan` with a plain-English summary per affected day.

---

## 3. Gemini Integration (`google-genai` SDK)

SchedSync uses the **current** `google-genai >= 3.8.0` Interactions API:
- **Multimodal Extraction:** Passes images inline (`{"type": "image", "data": base64, "mime_type": ...}`) and PDFs as `{"type": "document", ...}` to `gemini-helium`.
- **Guaranteed Structure:** Uses `response_format={"type": "text", "mime_type": "application/json", "schema": TIMETABLE_SCHEMA}` so every extracted slot conforms to strict `day`, `start`, `end`, `room`, `kind`, and `confidence` fields.
- **Resilience:** When `GEMINI_API_KEY` is absent or rate-limited, SchedSync automatically switches to its deterministic parser/scheduler so demos never crash.

---

## 4. Expected Judge Q&A Cheat Sheet

**Q1: How is this different from Google Calendar or Notion?**  
> Google Calendar stores *fixed* events and leaves gaps blank; Notion gives *static* checklists that break the moment a lab runs till 6 PM. SchedSync actively fills 45 min–2 hr gaps, balances weekly goals across light vs heavy days, and ripple-replans in one click.

**Q2: What if Gemini OCR misreads a messy WhatsApp timetable screenshot?**  
> Every extracted slot carries a **confidence score** and opens in an **editable verification table** before locking the routine. Users fix a typo once in 5 seconds instead of entering 25 classes manually.

**Q3: Why build a fallback engine alongside Gemini?**  
> Production AI apps should degrade gracefully. If a user has no network or hits an API quota limit during campus rush hour, the core scheduling and Chaos Re-Plan engine still runs instantaneously at 0 ms latency.

**Q4: How does this scale beyond college students?**  
> Our sample switcher already demonstrates **3 personas** using the exact same engine: **B.Tech CSE Students**, **Hybrid Working Professionals**, and **Rotating Shift Teams**. Future roadmap adds Google Calendar 2-way sync, PWA push alerts for room changes, and hostel/campus club rosters.

**Q5: What's your business/sustainability angle?**  
> Freemium B2C for students (free timetable scan + daily timeline; Pro tier for unlimited PDF re-scans, calendar sync & habit analytics) and B2B campus/enterprise licensing for colleges and shift-based ops teams.
