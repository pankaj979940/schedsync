// Vercel Serverless Function: POST /api/ai-command
// Converts natural-language English/Hinglish prompts into structured schedule mutations
// using Gemini (gemini-helium + fast fallback models) with GEMINI_API_KEY from Vercel Env.

const COMMAND_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Short 1-2 sentence confirmation matching the user language (English or Hinglish).' },
    actions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['update_goals', 'add_custom_block', 'clear_custom_blocks', 'set_low_energy', 'cancel_matching'],
          },
          gym_per_week: { type: 'integer' },
          sports_per_week: { type: 'integer' },
          study_hours_per_week: { type: 'integer' },
          gym_duration_min: { type: 'integer' },
          sports_duration_min: { type: 'integer' },
          preferred_workout_window: { type: 'string', enum: ['evening', 'morning', 'flexible'] },
          gym_after_time: { type: 'string', description: '24-hour HH:MM earliest gym start time' },
          days: {
            type: 'array',
            items: { type: 'string', enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
          },
          title: { type: 'string' },
          start: { type: 'string', description: '24-hour HH:MM' },
          end: { type: 'string', description: '24-hour HH:MM' },
          room: { type: 'string' },
          category: { type: 'string', enum: ['gym', 'sports', 'study', 'coding', 'revision', 'break'] },
          enabled: { type: 'boolean' },
          day: { type: 'string', enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
          keyword: { type: 'string' },
        },
        required: ['type'],
      },
    },
  },
  required: ['reply', 'actions'],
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

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ detail: 'Method not allowed' });

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      code: 'GEMINI_KEY_MISSING',
      detail: 'GEMINI_API_KEY is not configured in Vercel.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { prompt, goals, daySummaries = [], energyDays = [], slots = [] } = body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 2) {
      return res.status(400).json({ detail: 'Prompt is required.' });
    }

    const preferredModel = (process.env.GEMINI_MODEL || 'gemini-helium').trim();
    const modelsToTry = [preferredModel, ...['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].filter((m) => m !== preferredModel)];

    const systemPrompt = [
      'You are SchedSync AI, an intelligent routine-planning assistant that DIRECTLY MODIFIES the user schedule.',
      'The user may write in English or Hinglish (e.g., "mera 30 min ka gym schedule kar do 6pm ke bad free days me").',
      'Always convert their request into concrete actions using the JSON schema.',
      'Rules:',
      '- When user says "free days" or "light days" or "khali din", pick the days with day_load === "light" from daySummaries (if none, pick earliest-ending days).',
      '- If user asks for a specific activity duration and time (e.g. "30 min gym after 6pm"), emit BOTH update_goals (if applicable, e.g. gym_duration_min=30, gym_after_time="18:00") AND add_custom_block on those exact days (e.g. start="18:00", end="18:30", category="gym") so the user immediately sees the change on their timeline!',
      '- Before adding replacement custom blocks of a category (like gym or sports), include clear_custom_blocks for that category if they are rescheduling it.',
      '- Keep start/end strictly in 24-hour HH:MM format.',
      '- Do NOT conflict with fixed classes/labs listed in slots.',
      '- Reply concisely in the same tone/language (English or Hinglish) confirming the exact days and times updated.',
      `Current goals: ${JSON.stringify(goals || {})}`,
      `Current day summaries: ${JSON.stringify(daySummaries)}`,
      `Current low-energy days: ${JSON.stringify(energyDays)}`,
      `Current fixed slots (active): ${JSON.stringify(slots.filter((s) => !s.cancelled).map((s) => ({ day: s.day, title: s.title, start: s.start, end: s.end })))}`,
    ].join('\n');

    let geminiRes = null;
    let usedModel = preferredModel;
    let lastStatus = 502;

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
          input: `${systemPrompt}\n\nUser request: ${prompt}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: COMMAND_SCHEMA,
          },
        }),
      });
      if (geminiRes.ok) break;
      lastStatus = geminiRes.status;
      if (![429, 500, 502, 503, 504].includes(lastStatus)) break;
    }

    if (!geminiRes || !geminiRes.ok) {
      return res.status(502).json({ detail: `Gemini API returned ${lastStatus}.` });
    }

    const payload = await geminiRes.json();
    const outputText = extractOutputText(payload);
    if (!outputText) return res.status(502).json({ detail: 'Gemini returned empty output.' });

    const parsed = JSON.parse(outputText);
    return res.status(200).json({
      reply: parsed.reply || 'Updated your schedule!',
      actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      engine: usedModel,
    });
  } catch (err) {
    console.error('[SchedSync /api/ai-command] error:', err?.message || err);
    return res.status(500).json({ detail: 'AI command failed.' });
  }
}
