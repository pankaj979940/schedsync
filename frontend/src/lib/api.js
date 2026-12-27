import {
  LOCAL_SAMPLES,
  localBuildPlan,
  localChaosReplan,
  localParseAiCommand,
  localParseText,
} from '../data/fallbackEngine';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${API_BASE}${url}`, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(id);
  }
}

function inferMimeType(file) {
  if (file.type && ['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain'].includes(file.type)) {
    return file.type;
  }
  const lower = (file.name || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.txt')) return 'text/plain';
  return file.type || '';
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

// Lightweight client-side extractor for plain text PDFs (e.g. demo-timetable.pdf)
// when no live Gemini API key is configured on the host.
async function tryExtractTextFromPdf(file) {
  try {
    const buf = await file.arrayBuffer();
    const raw = new TextDecoder('latin1').decode(buf);
    const tokens = [];
    const regex = /\(([^()]*)\)\s*Tj/g;
    let match;
    while ((match = regex.exec(raw)) !== null) {
      const cleaned = match[1]
        .replace(/\\\(/g, '(')
        .replace(/\\\)/g, ')')
        .replace(/\\\\/g, '\\')
        .trim();
      if (cleaned) tokens.push(cleaned);
    }
    if (tokens.length < 4) return '';

    const daySet = new Set(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']);
    const lines = [];
    let current = [];
    const flushRow = () => {
      if (!current.length) return;
      if (current.length === 5 && /^(lecture|lab|tutorial|seminar|review|workshop|shift|meeting|class)$/i.test(current[3])) {
        const cleanTitle = current[2].replace(/\s+\b(lab|practical)$/i, (m, w) => (w.toLowerCase() === 'lab' ? '' : ` ${w}`));
        lines.push(`${current[0]} ${current[1]} ${cleanTitle} ${current[4]}`);
      } else {
        lines.push(current.join(' '));
      }
      current = [];
    };
    for (const token of tokens) {
      if (daySet.has(token.toLowerCase())) {
        flushRow();
        current = [token];
      } else if (current.length) {
        if (/schedsync demo highlights/i.test(token)) {
          flushRow();
          break;
        }
        current.push(token);
        if (current.length >= 5) flushRow();
      }
    }
    flushRow();
    return lines.join('\n');
  } catch {
    return '';
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetchWithTimeout('/api/health', {}, 2200);
    if (!res.ok) throw new Error('Health check failed');
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Non-JSON health response');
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
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) throw new Error('Non-JSON samples response');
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
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) return await res.json();
  } catch {
    // Fallback below
  }
  return localParseText(rawText, profileHint);
}

export async function parseTimetableFile(file, profileHint = 'College Student') {
  const mimeType = inferMimeType(file);
  if (!['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain'].includes(mimeType)) {
    return {
      ok: false,
      error: `Unsupported file type "${file.name}". Please upload a PDF, PNG, JPG, WEBP, or TXT file.`,
    };
  }

  // Plain .txt timetable files work instantly right in the browser!
  if (mimeType === 'text/plain') {
    const text = await file.text();
    const parsed = localParseText(text, profileHint);
    if (parsed.slots.length) return { ok: true, data: parsed };
    return { ok: false, error: parsed.warnings?.[0] || 'Could not detect timetable rows in this text file.' };
  }

  // 1) Try FastAPI multipart endpoint when running locally or against custom backend
  try {
    const form = new FormData();
    form.append('file', file);
    form.append('profile_hint', profileHint);
    const res = await fetchWithTimeout('/api/parse/file', { method: 'POST', body: form }, 18000);
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      return { ok: true, data: await res.json() };
    }
    if (!res.ok && ct.includes('application/json') && res.status !== 404 && res.status !== 405) {
      const err = await res.json().catch(() => ({}));
      if (mimeType !== 'application/pdf') {
        return { ok: false, error: err.detail || 'Could not extract timetable from file.' };
      }
    }
  } catch {
    // Continue to Vercel serverless Gemini endpoint below
  }

  // 2) Try Vercel Serverless Function (/api/parse-file) with JSON base64 payload
  if (file.size <= 3.2 * 1024 * 1024) {
    try {
      const data = await fileToBase64(file);
      const res = await fetchWithTimeout('/api/parse-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, mimeType, profileHint }),
      }, 25000);
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        return { ok: true, data: await res.json() };
      }
      if (ct.includes('application/json')) {
        const err = await res.json().catch(() => ({}));
        if (mimeType !== 'application/pdf') {
          return {
            ok: false,
            error: err.detail || 'Add GEMINI_API_KEY in Vercel Settings → Environment Variables to scan images.',
          };
        }
      }
    } catch {
      // Continue to PDF text fallback
    }
  }

  // 3) Smart browser fallback for text-based PDFs (works even before GEMINI_API_KEY is added on Vercel!)
  if (mimeType === 'application/pdf') {
    const extracted = await tryExtractTextFromPdf(file);
    if (extracted) {
      const parsed = localParseText(extracted, profileHint);
      if (parsed.slots.length) {
        return {
          ok: true,
          data: {
            ...parsed,
            source_engine: 'smart-pdf-fallback',
            warnings: [
              'Parsed directly from PDF text. Add GEMINI_API_KEY in Vercel Settings → Environment Variables for full Gemini Vision OCR on scanned/image PDFs.',
              ...parsed.warnings,
            ],
          },
        };
      }
    }
  }

  return {
    ok: false,
    error:
      'To scan scanned PDFs or screenshots live on Vercel, add GEMINI_API_KEY in Vercel Project Settings → Environment Variables and redeploy. Meanwhile, try Paste Text or docs/demo-timetable.pdf!',
  };
}

export async function generateAdaptivePlan(slots, goals, energyDays = [], customBlocks = []) {
  // Always run local engine when user has AI-pinned custom blocks or gym_after_time so Vercel matches 1:1
  if (!customBlocks.length && !goals.gym_after_time && API_BASE) {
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
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) return await res.json();
    } catch {
      // Fallback below
    }
  }
  return localBuildPlan(slots, goals, energyDays, [], customBlocks);
}

export async function runAiCommand(prompt, { slots, goals, energyDays, plan }) {
  const daySummaries = (plan?.days || []).map((d) => ({
    day: d.day,
    day_load: d.day_load,
    end_time: d.end_time,
    fixed_hours: d.fixed_hours,
  }));

  // 1) Try live Vercel Serverless Gemini endpoint (/api/ai-command)
  try {
    const res = await fetchWithTimeout('/api/ai-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        goals,
        daySummaries,
        energyDays,
        slots,
      }),
    }, 20000);
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      const data = await res.json();
      if (Array.isArray(data.actions) && data.actions.length > 0) {
        return data;
      }
    }
  } catch {
    // Graceful fallback to smart English+Hinglish parser below
  }

  // 2) Smart local Hinglish/English fallback engine (always mutates schedule cleanly!)
  return localParseAiCommand(prompt, { slots, goals, energyDays, plan });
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
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) return await res.json();
  } catch {
    // Fallback below
  }
  return localChaosReplan({ slots, goals, energyDays, eventType, day, slotId, extendTo });
}
