# SchedSync — AI-Powered Adaptive Routine Planner

> **Turning chaotic timetables, shifts, and schedules into balanced, burnout-free daily routines.**  
> Built for **DreamSpark Hackathon** by **Team ERROR 404** — *Pankaj Kumar (Leader), Vijay Nandini, Divya, Mohit K Gupta*.

---

## Why SchedSync?

Traditional calendars (Google Calendar, Notion) assume predictable 9-to-5 routines. Real college students, interns, and shift workers deal with:
- Random **45 min to 2 hr gaps** wasted between classes/shifts
- Frequent **room or location switches**
- End times swinging from **1:00 PM** (light day) to **6:00 PM** (heavy lab day)

**SchedSync** bends your daily routine *around* your timetable — automatically turning gaps into useful blocks, placing **Gym / Sports / Study** realistically on lighter days, and rebalancing in real time whenever plans change.

---

## Key Features

| Feature | What it does |
| --- | --- |
| **Zero-Friction Timetable Import** | Load 1-click sample profiles, paste raw text, or upload a **screenshot / PDF** parsed via **Gemini Vision (`gemini-helium`)**. |
| **AI Parse Verification Table** | Review extracted classes, rooms, timings & confidence scores; add, edit, or restore any slot before planning. |
| **Smart Gap Optimizer** | 30–55 min gaps get quick revision/coffee + lab recovery breaks; 1.5–2 hr gaps get coding/library study **with room-transition buffers**. |
| **Adaptive Day Balancing** | Light days (ending ~1 PM) carry Gym, Sports & Study. Heavy days (ending ~6 PM) cap fitness and shift heavy study to lighter days. |
| **Chaos Re-Plan (Live Demo Star)** | One click to **Cancel a Class**, **Extend Day to 6 PM**, **Enable Low-Energy Mode**, or **Add Urgent Sync** — watch the week ripple-rebalance with a readable diff log. |
| **Graceful Fallback Engine** | Works 100% out-of-the-box with zero crashes even without a Gemini API key or when the backend is offline (transparent live/demo mode badge in header). |

---

## Locked Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Backend:** Python 3.10+, FastAPI, Pydantic v2, Uvicorn
- **AI & Vision Engine:** Google Gemini API via the current **`google-genai`** SDK (`gemini-helium`, structured JSON output + inline image/PDF vision)
- **Hosting:** Frontend → **Vercel** • Backend → **Render**

---

## Project Structure

```text
dreamspark/
├── backend/
│   ├── main.py              # FastAPI server & REST endpoints (/api/*)
│   ├── gemini_service.py    # Gemini Vision/PDF/Text extraction + AI coach note
│   ├── scheduler.py         # Smart Gap Optimizer, Adaptive Balancer & Chaos Re-Plan
│   ├── schemas.py           # Strict Pydantic v2 data models
│   ├── samples.py           # Realistic College, Working Pro & Shift Crew profiles
│   ├── requirements.txt     # Python dependencies (incl. google-genai>=3.8.0)
│   └── .env.example         # GEMINI_API_KEY & config template
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main responsive dashboard
│   │   ├── components/      # Header, InputPanel, TimelineView, WeekOverview, SlotEditor, ChaosPanel
│   │   ├── data/fallbackEngine.js  # Browser-side mirror engine for offline/static demos
│   │   └── lib/api.js       # FastAPI client with graceful fallback
│   ├── package.json
│   └── vite.config.js       # Proxies /api → http://127.0.0.1:8000
├── docs/
│   ├── ARCHITECTURE.md      # System diagram, API reference, judge Q&A cheat sheet
│   ├── PPT_UPDATE.md        # Upgraded Slide 1–9 pitch deck copy for DreamSpark
│   └── DEMO_SCRIPT.md       # 2.5–3 min timestamped hackathon demo video script
└── start.bat                # One-click Windows launcher
```

---

## Quick Start (Local)

### 1. Run the Frontend (React + Vite)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open **http://localhost:5173**. The UI works immediately using the built-in Interactive Demo Engine.

### 2. Run the Backend (FastAPI + Gemini AI)
Requires **Python 3.10+**:
```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Add your GEMINI_API_KEY from https://aistudio.google.com/ into backend/.env
uvicorn main:app --reload --port 8000
```
- API Docs (Swagger UI): **http://127.0.0.1:8000/docs**
- Health check: **http://127.0.0.1:8000/api/health**

> **Shortcut on Windows:** Double-click [`start.bat`](./start.bat) after installing Python/Node dependencies.

---

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend & Gemini API status |
| `GET` | `/api/samples` | Pre-built College, Working Pro & Shift Crew schedules |
| `POST` | `/api/parse/text` | Extract structured timetable slots from pasted text |
| `POST` | `/api/parse/file` | Extract timetable slots from PNG/JPG/WEBP/PDF via Gemini Vision |
| `POST` | `/api/plan` | Compute adaptive weekly timeline, gap plan & AI coach note |
| `POST` | `/api/chaos` | Simulate live schedule disruption & return ripple-rebalance diff |

---

## Deployment (Free Tier)

1. **Backend (Render):** Root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT`, add env vars `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-helium`, `ALLOWED_ORIGINS=https://your-app.vercel.app`.
2. **Frontend (Vercel):** Root directory `frontend`, framework **Vite**, add env var `VITE_API_BASE_URL=https://your-api.onrender.com`.

---

## Documentation Pack

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — System architecture, algorithm breakdown & judge Q&A
- [`docs/PPT_UPDATE.md`](./docs/PPT_UPDATE.md) — Upgraded pitch deck slide-by-slide copy
- [`docs/DEMO_SCRIPT.md`](./docs/DEMO_SCRIPT.md) — Timestamped demo video script & recording tips

---

*Team ERROR 404 — DreamSpark Hackathon 2026*
