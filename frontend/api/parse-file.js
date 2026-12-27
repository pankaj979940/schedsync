// Vercel Serverless Function: POST /api/parse-file
// Uses Gemini Vision / Document understanding (gemini-helium) with GEMINI_API_KEY
// configured safely in Vercel Project Settings -> Environment Variables.

const TIMETABLE_SCHEMA = {
  type: 'object',
  properties: {
    profile_name: { type: 'string' },
    warnings: { type: 'array', items: { type: 'string' } },
    slots: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'string', enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
          title: { type: 'string' },
          start: { type: 'string', description: '24-hour HH:MM format' },
          end: { type: 'string', description: '24-hour HH:MM format' },
          room: { type: 'string' },
          kind: { type: 'string', enum: ['class', 'lab', 'shift', 'meeting'] },
          confidence: { type: 'number', minimum: 0, maximum: 1 },
        },
        required: ['day', 'title', 'start', 'end', 'room', 'kind', 'confidence'],
      },
    },
  },
  required: ['profile_name', 'slots', 'warnings'],
};

function extractOutputText(payload) {
  if (typeof payload?.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }
  const steps = Array.isArray(payload?.steps) ? payload.steps : [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i];
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      const text = step.content
        .filter((part) => part?.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('')
        .trim();
      if (text) return text;
    }
  }
  return '';
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ detail: 'Method not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      code: 'GEMINI_KEY_MISSING',
      detail: 'Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables to enable live Gemini Vision OCR on scanned images & PDFs.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { data, mimeType, profileHint = 'College Student' } = body;

    const allowed = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);
    if (!data || typeof data !== 'string' || !allowed.has(mimeType)) {
      return res.status(400).json({
        detail: 'Upload a valid PNG, JPG, WEBP, or PDF file (max 3 MB on serverless upload).',
      });
    }

    const preferredModel = (process.env.GEMINI_MODEL || 'gemini-helium').trim();
    const fallbackModels = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    const modelsToTry = [preferredModel, ...fallbackModels.filter((m) => m !== preferredModel)];
    const partType = mimeType === 'application/pdf' ? 'document' : 'image';
    const prompt = [
      `You are SchedSync's timetable extraction engine for a ${profileHint}.`,
      'Extract every scheduled class, lab, shift, or meeting from the file.',
      'Normalize times to 24-hour HH:MM format (e.g. 13:45).',
      'Use short day names: Mon, Tue, Wed, Thu, Fri, Sat.',
      "Preserve exact room numbers, lab IDs, or locations (use 'TBD' if missing).",
      'Set confidence between 0 and 1 based on legibility.',
      'Do NOT output free gaps; only output fixed busy blocks.',
    ].join(' ');

    let geminiRes = null;
    let usedModel = preferredModel;
    let lastStatus = 502;
    let lastErrSnippet = '';

    for (const candidateModel of modelsToTry) {
      usedModel = candidateModel;
      geminiRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
          'Api-Revision': '2026-05-20',
        },
        body: JSON.stringify({
          model: candidateModel,
          input: [
            { type: 'text', text: prompt },
            { type: partType, data, mime_type: mimeType },
          ],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: TIMETABLE_SCHEMA,
          },
        }),
      });

      if (geminiRes.ok) break;
      lastStatus = geminiRes.status;
      lastErrSnippet = (await geminiRes.text()).slice(0, 300);
      console.error(`[SchedSync /api/parse-file] ${candidateModel} returned ${lastStatus}:`, lastErrSnippet);
      // Retry fallback model only on temporary overload / rate limit / model busy
      if (![429, 500, 502, 503, 504].includes(lastStatus)) break;
    }

    if (!geminiRes || !geminiRes.ok) {
      return res.status(502).json({
        detail: `Gemini API returned ${lastStatus} across fallback models. Please try again in a moment.`,
      });
    }

    const geminiPayload = await geminiRes.json();
    const outputText = extractOutputText(geminiPayload);
    if (!outputText) {
      return res.status(502).json({ detail: 'Gemini returned an empty response.' });
    }

    const parsed = JSON.parse(outputText);
    const slots = (parsed.slots || []).map((item, idx) => ({
      id: `ai-${idx + 1}`,
      day: item.day,
      title: item.title,
      start: item.start,
      end: item.end,
      room: item.room || 'TBD',
      kind: item.kind || 'class',
      confidence: typeof item.confidence === 'number' ? item.confidence : 0.9,
      cancelled: false,
    }));

    return res.status(200).json({
      profile_name: parsed.profile_name || profileHint,
      source_engine: usedModel,
      slots,
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
    });
  } catch (err) {
    console.error('[SchedSync /api/parse-file] error:', err?.message || err);
    return res.status(500).json({
      detail: 'Failed to parse timetable file. Try a smaller PDF/screenshot or use Paste Text.',
    });
  }
}
