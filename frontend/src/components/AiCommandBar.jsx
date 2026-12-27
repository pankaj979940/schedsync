import React, { useState } from 'react';
import { CheckCircle2, Loader2, Send, Sparkles, Undo2 } from 'lucide-react';

const QUICK_PROMPTS = [
  'Mera 30 min ka gym schedule kar do 6pm ke bad free days me',
  'Wednesday ko low energy recovery day bana do',
  'Thursday aur Saturday ko 1 hour coding add karo 7pm ke bad',
  'Friday ka technical class cancel kar do',
];

export default function AiCommandBar({ onSubmit, isRunning, lastAiResult, canUndo, onUndo }) {
  const [prompt, setPrompt] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned || isRunning) return;
    onSubmit(cleaned);
    setPrompt('');
  };

  return (
    <section className="rounded-2xl border border-[#2b7cff]/55 bg-gradient-to-br from-[#122452]/95 via-[#0f1c40]/95 to-[#0c2b3d]/95 p-4 shadow-xl shadow-[#2b7cff]/10">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2b7cff] to-[#25f0a0] text-[#080e21]">
            <Sparkles className="h-4 w-4" strokeWidth={2.4} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
              Ask SchedSync AI • English &amp; Hinglish
            </p>
            <h3 className="text-sm font-extrabold text-white">
              Apna plan natural language prompt se directly update karo
            </h3>
          </div>
        </div>
        {canUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1f336b] bg-[#080e21]/90 px-2.5 py-1 text-[11px] font-semibold text-[#cbd7f5] transition hover:border-[#25f0a0] hover:text-white cursor-pointer"
          >
            <Undo2 className="h-3 w-3" /> Undo AI Change
          </button>
        )}
      </div>

      <form onSubmit={handleSend} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='e.g. "Mera 30 min ka gym schedule kar do 6pm ke bad free days me"'
          className="flex-1 rounded-xl border border-[#2b7cff]/40 bg-[#080e21]/90 px-3.5 py-2.5 text-xs text-white placeholder-[#7f93c2] outline-none transition focus:border-[#25f0a0] sm:text-sm"
        />
        <button
          type="submit"
          disabled={isRunning || !prompt.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25f0a0] px-4 py-2.5 text-xs font-extrabold text-[#080e21] shadow-md shadow-[#25f0a0]/20 transition hover:bg-[#57f6b7] disabled:opacity-50 cursor-pointer"
        >
          {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          <span>{isRunning ? 'Updating...' : 'Apply AI Plan'}</span>
        </button>
      </form>

      {/* Quick clickable chips */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={isRunning}
            onClick={() => onSubmit(q)}
            className="rounded-full border border-[#1f336b] bg-[#080e21]/70 px-2.5 py-1 text-[10px] font-medium text-[#cbd7f5] transition hover:border-[#25f0a0]/60 hover:bg-[#14224a] hover:text-white cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Result feedback */}
      {lastAiResult && (
        <div className="mt-3 animate-slide-in rounded-xl border border-[#25f0a0]/40 bg-[#080e21]/85 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#25f0a0]" />
            <span className="text-xs font-semibold text-white">{lastAiResult.reply}</span>
            <span className="rounded-full bg-[#25f0a0]/10 px-2 py-0.5 text-[10px] font-bold text-[#25f0a0]">
              {lastAiResult.engine === 'smart-prompt-engine' ? 'Smart AI Engine' : `Gemini • ${lastAiResult.engine}`}
            </span>
          </div>
          {lastAiResult.applied?.length > 0 && (
            <ul className="mt-1.5 space-y-0.5 pl-5 text-[11px] text-[#9fb0d6] list-disc">
              {lastAiResult.applied.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
