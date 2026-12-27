# SchedSync — Upgraded Pitch Deck Content (DreamSpark Hackathon)

> Keep your existing sleek **Deep Navy (`#080E21`) + Electric Blue (`#2B7CFF`) + Mint Green (`#25F0A0`)** visual style — it now matches the live web app 1:1!  
> This update sharpens your story from **"good concept"** to **"winning execution-ready product"**.

---

### Slide 1 — Hero / Title (Sharpen the Wedge)
- **Kicker:** `DREAMSPARK HACKATHON • LIVE MVP`
- **Title:** `SchedSync`
- **Subtitle:** `AI-Powered Adaptive Routine Planner for Irregular Schedules`
- **One-liner:** `Built first for college students juggling 1–2 hr gaps & shifting labs — engineered for working professionals & shift teams.`
- **Team:** `TEAM ERROR 404 — Pankaj Kumar (Leader), Vijay Nandini, Divya, Mohit K Gupta`
- **Visual:** Replace or complement the static bar with a crisp screenshot of the live SchedSync dashboard strip.

---

### Slide 2 — The Problem (Quantify It!)
- **Headline:** `Static calendars break on chaotic days`
- **3 Punchy Bullets:**
  - `4–6 hrs/week` lost in awkward 45 min–2 hr campus gaps
  - `Frequent room/lab changes` cause late arrivals & decision fatigue
  - `Unpredictable end times (1 PM vs 6 PM)` kill gym, sports & sleep consistency
- **Bottom Visual:** Keep your awesome `A TYPICAL IRREGULAR DAY` visual strip (9 AM → 6 PM).

---

### Slide 3 — The Solution (Add Chaos Re-Plan!)
- **Headline:** `A companion that bends around your timetable`
- **4 Feature Cards:**
  1. **Zero-Friction Import + Verify** — Screenshot, PDF, or text → Gemini Vision extracts slots with confidence % + quick edit table.
  2. **Smart Gap Optimizer** — 30–55 min gaps → quick revision / lab recovery break. 1.5–2 hr gaps → coding or library study + walk buffer.
  3. **Adaptive Day Balancing** — Light (1 PM) days carry Gym, Sports & Study. Heavy (6 PM) days trigger **Burnout Shield** and shift load.
  4. **Chaos Re-Plan (NEW!)** — 1-click *"Class Cancelled"*, *"Lab Extended to 6 PM"*, or *"Low Energy"* ripples and rebalances your entire week instantly.

---

### Slide 4 — Who It's For (Wedge → Expansion)
- **Headline:** `Win the campus wedge, scale to every irregular schedule`
- **Primary Launch Wedge (highlighted Electric Blue):**
  - **College Students** — Messy WhatsApp/PDF timetables, changing rooms, 1 PM vs 6 PM finishes.
- **Expansion Markets (Mint Green dots):**
  - **Working Professionals (Hybrid)** — Fragmented meetings & commutes around fitness & upskilling.
  - **Trainees & Interns** — Weekly rotating bootcamp/course schedules.
  - **Rotating Shift Teams** — Split shifts across hospital/support sites protecting recovery.
- *(Note: Tell judges all 3 personas are already selectable live in our MVP!)*

---

### Slide 5 — Locked Technology Stack (Remove "or" / "/"!)
- **Headline:** `A lean, production-ready stack with Gemini at the core`
- Replace slashes with confident, decisive choices:
  - **Frontend:** `React 18 + Vite + Tailwind CSS v4` — Fast, responsive dark-glass dashboard + offline demo fallback engine
  - **Backend:** `Python FastAPI + Pydantic v2` — Typed REST APIs (`/parse`, `/plan`, `/chaos`)
  - **AI & Parsing Engine:** `Google Gemini API (gemini-helium via google-genai SDK)` — Structured JSON vision/PDF extraction + AI coach summary
  - **Deployment & Hosting:** `GitHub • Vercel (Frontend) • Render (Backend)`
  - *(Next phase: Firebase Firestore + Google Calendar 2-way sync + PWA push alerts)*

---

### Slide 6 — Innovation & Uniqueness
- **Headline:** `Built for the days your calendar can't plan`
- Keep your crisp comparison table and add **one killer 5th row**:
  | Aspect | Google Calendar / Notion | SchedSync |
  | --- | --- | --- |
  | Timetable setup | Manual entry per class & room | 1-click screenshot/PDF scan + edit table |
  | Daily planning | Static, rigid checklists | Adaptive weekly goal rebalancing |
  | Campus breaks | Ignores 45 min–2 hr gaps | Smart gap optimizer + room-walk buffers |
  | Long days (6 PM) | Fails & triggers guilt | Burnout Shield shifts load to light days |
  | **Mid-day changes** | **Manual drag-and-drop chaos** | **1-click Chaos Re-Plan with live diff** |

---

### Slide 7 — Live MVP & System Architecture *(Update Your Old Slide 7)*
- **Headline:** `From timetable photo to adaptive timeline in 4 steps`
- Flow: `1. Input (Photo/PDF/Text + Goals)` → `2. Gemini Vision Extraction (Structured JSON)` → `3. Human Verify + Adaptive Balancing Engine` → `4. Interactive Timeline + Chaos Re-Plan`
- **Add 1–2 real screenshots** from your running `http://localhost:5173` app (Timeline view + Week Load view).

---

### Slide 8 — Expected Impact & Pilot Plan *(NEW Winning Slide!)*
- **Headline:** `Balanced days, measurable results`
- **4 Metric Cards:**
  - **`4–6 hrs`** — Wasted weekly gap time reclaimed into focused study/rest
  - **`Zero`** — Decision fatigue between classes & rooms
  - **`< 10 sec`** — Time to import a full week or re-plan after a disruption
  - **`50-student`** — Campus pilot target (Week 1 validation metric: workout & study completion rate)

---

### Slide 9 — Roadmap & Close
- **Phase 1 (Built Today — DreamSpark MVP):** React dashboard, FastAPI + Gemini `gemini-helium` parser, Smart Gap Optimizer, Chaos Re-Plan, 3 persona profiles.
- **Phase 2 (Next 30 Days):** Firebase user auth & persistence, Google Calendar 2-way sync, browser/PWA room-change push alerts.
- **Phase 3 (Scale):** Campus ambassador rollout, club/exam-week templates, B2B licensing for shift-based operations teams.
- **Closing line:** `Thank you! Live Demo Ready — Team ERROR 404`
