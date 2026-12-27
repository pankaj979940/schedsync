import { LOCAL_SAMPLES, localBuildPlan, localChaosReplan, localParseText } from '../data/fallbackEngine';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      signal: controller.signal,
    });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetchWithTimeout('/api/health', {}, 2200);
    if (!res.ok) throw new Error('Health check failed');
    const data = await res.json();
    return {
      online: true,
      geminiConfigured: Boolean(data.gemini_configured),
      model: data.model || 'gemini-helium',
      modeLabel: data.gemini_configured ? 'Backend Live • Gemini AI' : 'Backend Live • Smart Engine',
    };
  } catch {
    return {
      online: false,
      geminiConfigured: false,
      model: 'local-engine',
      modeLabel: 'Interactive Demo Engine',
    };
  }
}

export async function fetchSamples() {
  try {
    const res = await fetchWithTimeout('/api/samples', {}, 2200);
    if (!res.ok) throw new Error('Samples failed');
    const data = await res.json();
    if (Array.isArray(data.samples) && data.samples.length) return data.samples;
  } catch {
    // Graceful local fallback
  }
  return LOCAL_SAMPLES;
}

export async function parseTimetableText(rawText, profileHint) {
  try {
    const res = await fetchWithTimeout('/api/parse/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_text: rawText, profile_hint: profileHint }),
    }, 8000);
    if (res.ok) return await res.json();
  } catch {
    // Fallback below
  }
  return localParseText(rawText, profileHint);
}

export async function parseTimetableFile(file, profileHint = 'College Student') {
  const form = new FormData();
  form.append('file', file);
  form.append('profile_hint', profileHint);
  try {
    const res = await fetchWithTimeout('/api/parse/file', {
      method: 'POST',
      body: form,
    }, 18000);
    if (res.ok) return { ok: true, data: await res.json() };
    const err = await res.json().catch(() => ({}));
    return { ok: false, error: err.detail || 'Could not extract timetable from file.' };
  } catch {
    return {
      ok: false,
      error: 'Start the FastAPI backend with GEMINI_API_KEY in backend/.env to run live Gemini Vision OCR on screenshots/PDFs. Meanwhile, try pasting text or loading a 1-click sample!',
    };
  }
}

export async function generateAdaptivePlan(slots, goals, energyDays = []) {
  try {
    const res = await fetchWithTimeout('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slots,
        goals,
        energy_days: energyDays,
        use_ai_coach: true,
      }),
    }, 8000);
    if (res.ok) return await res.json();
  } catch {
    // Fallback below
  }
  return localBuildPlan(slots, goals, energyDays);
}

export async function triggerChaosEvent({ slots, goals, energyDays, eventType, day, slotId, extendTo }) {
  try {
    const res = await fetchWithTimeout('/api/chaos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slots,
        goals,
        energy_days: energyDays,
        event_type: eventType,
        day,
        slot_id: slotId || null,
        extend_to: extendTo || '18:00',
      }),
    }, 5000);
    if (res.ok) return await res.json();
  } catch {
    // Fallback below
  }
  return localChaosReplan({ slots, goals, energyDays, eventType, day, slotId, extendTo });
}
