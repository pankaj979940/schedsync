# SchedSync — Hackathon Demo Video Script (2 min 45 sec)

**Team:** ERROR 404  
**Event:** DreamSpark Hackathon  
**Ideal Recording Setup:** 1080p screen recording (OBS / Loom / Win+G), browser zoomed to `100%` or `110%`, dark mode desktop, clean tab bar, clear mic audio.

---

## Timeline & Shot-by-Shot Script

### 0:00 – 0:25 | Hook & Problem
- **On Screen:** Slide 1 (SchedSync title) → quick cut to Slide 2 irregular timetable graphic (9 AM → 6 PM).
- **Voiceover (energetic, crisp):**
  > "Ever planned to hit the gym and finish assignments… then your Tuesday ends at 1 PM, your Wednesday lab drags till 6 PM, and you waste 2 random hours sitting in the corridor? Google Calendar and Notion were built for predictable 9-to-5s. Real students and shift workers don't live like that. Meet **SchedSync** — by **Team ERROR 404**."

---

### 0:25 – 0:50 | Zero-Friction Import & AI Verification
- **On Screen:** Switch to live **SchedSync** web app (`http://localhost:5173`). Hover over the **Import** panel: briefly click **Photo/PDF** (mention Gemini Vision `gemini-helium`), then click **Paste Text** → hit **"Extract & Generate Adaptive Plan"** (or switch directly to **B.Tech CSE** sample). Quickly open the **Edit Table** tab to show confidence scores (`98%`, `96%`) and editable rooms.
- **Voiceover:**
  > "Instead of typing 20 classes manually, upload a messy timetable screenshot, PDF, or raw text. **Gemini Vision** parses every class, time, and room into structured JSON — and if OCR is unsure, our **Verify Table** shows confidence scores so you fix any typo in two seconds."

---

### 0:50 – 1:25 | Smart Gap Optimizer & Adaptive Day Balancing
- **On Screen:** Switch back to **Timeline** view. Click **Mon** (show the horizontal strip, `45 min` Quick Revision/Lab Recovery, `2 hr` Deep Coding + `Walk & Water Buffer`, and `Move Room 204 → Lab 115`). Then click **Tue** (light day ending ~12:45 PM — full **Gym + Sports + Study**!) vs **Wed** (heavy day ending ~5:45 PM — Burnout Shield!).
- **Voiceover:**
  > "Watch how SchedSync transforms chaos into clarity. On Monday, a short gap becomes a **lab recovery break with a room-switch alert**, while a 2-hour gap becomes **focused coding plus a walk buffer**. Compare **Tuesday** — which ends at 12:45 PM, so SchedSync stacks **Gym, Sports, and Evening Study** — with **Wednesday**, which runs late, so it protects your energy instead of burning you out."

---

### 1:25 – 2:05 | The "Whoa" Moment: Chaos Re-Plan!
- **On Screen:** Scroll slightly so the **Chaos Re-Plan** panel AND the timeline are both visible.
  1. Click **"Extend Tue to 6 PM"** → highlight the instant shift to `HEAVY DAY`, capped fitness, and the **Last Rebalance Ripple** box showing updates across other days!
  2. Click **"Low Energy Day"** → show Energy Score drop + **Burnout Shield Active** badge + long gaps converting into recharge.
  3. Click **"Cancel a Mon Class"** (switch to Mon or click the `Cancel` hover button right on a class card).
- **Voiceover:**
  > "Here's what no static calendar can do: **real life happens**. Suppose Tuesday's lab gets extended to 6 PM. One click — *Extend to 6 PM* — and SchedSync immediately caps fitness, switches Tuesday to heavy load, and **ripples extra study onto lighter days**. Feeling drained? Toggle **Low Energy**, and it activates Burnout Shield and turns heavy gaps into recovery. Every single change is logged clearly."

---

### 2:05 – 2:25 | Week Load + Multi-Persona Scalability
- **On Screen:** Click **Week Load** tab to show the 4 KPI cards (`Gym`, `Sports`, `Study`, `Gaps Reclaimed`) and the 6-day bar grid. Then click **Working Professional (Hybrid)** and **Rotating Shift Team** samples briefly.
- **Voiceover:**
  > "The **Week Load** view tracks every reclaimed hour and room change. And even though we lead with college students, the **same engine** adapts instantly for hybrid working professionals and rotating shift teams."

---

### 2:25 – 2:45 | Architecture & Closing
- **On Screen:** Slide 5 (Locked Stack) or Slide 8 (Impact Metrics) → finish on Team ERROR 404 card.
- **Voiceover:**
  > "Under the hood: **React + Tailwind** on the frontend, **FastAPI** on the backend, and **Gemini API (`gemini-helium`)** powering multimodal timetable parsing and coaching — with a built-in fallback engine so it never fails in front of users. Zero decision fatigue, balanced days, zero burnout. This is **SchedSync** by **Team ERROR 404**. Thank you!"

---

## Pre-Recording Checklist
- [ ] Click **Reset** in Chaos Panel before starting the recording so metrics look clean.
- [ ] Test mic volume (aim for clear voice, zero fan noise).
- [ ] Keep mouse movements slow and deliberate so judges can read the badges.
- [ ] Optional: If `GEMINI_API_KEY` is added to `backend/.env` and FastAPI is running, record a real 3-second screenshot upload so judges see the **Backend Live • Gemini AI** green pill in the top header!
- [ ] Export at `1080p / 30fps`, upload unlisted to YouTube/Google Drive, and test the link in incognito before submitting.
