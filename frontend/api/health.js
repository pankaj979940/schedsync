// Vercel Serverless Function: GET /api/health
// Reports live serverless + Gemini configuration status without exposing secrets.

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const geminiReady = Boolean((process.env.GEMINI_API_KEY || '').trim());
  const model = (process.env.GEMINI_MODEL || 'gemini-helium').trim();

  return res.status(200).json({
    status: 'ok',
    service: 'SchedSync Vercel API',
    team: 'ERROR 404',
    gemini_configured: geminiReady,
    model,
    mode: geminiReady ? 'gemini-ai' : 'smart-deterministic-fallback',
  });
}
