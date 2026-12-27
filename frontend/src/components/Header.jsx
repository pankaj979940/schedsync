import React from 'react';
import { Bell, CalendarClock, Sparkles, Wifi, WifiOff, Zap } from 'lucide-react';
import { format12h } from '../data/fallbackEngine';

export default function Header({ status, nextAlert, onOpenImport, onOpenChaos }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1f336b]/60 bg-[#080e21]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2b7cff] to-[#25f0a0] shadow-lg shadow-[#2b7cff]/25">
            <CalendarClock className="h-5 w-5 text-[#080e21]" strokeWidth={2.4} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">
                Sched<span className="text-[#25f0a0]">Sync</span>
              </span>
              <span className="hidden rounded-full border border-[#25f0a0]/30 bg-[#25f0a0]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#25f0a0] sm:inline-flex">
                Team ERROR 404
              </span>
            </div>
            <p className="text-[11px] text-[#9fb0d6]">
              AI-Powered Adaptive Routine Planner
            </p>
          </div>
        </div>

        {/* Live Next-Class Alert Pill */}
        {nextAlert && (
          <div className="hidden items-center gap-2 rounded-full border border-[#2b7cff]/40 bg-[#14224a]/90 px-3.5 py-1.5 text-xs text-white lg:flex">
            <span className="pulse-dot h-2 w-2 rounded-full bg-[#25f0a0]" />
            <Bell className="h-3.5 w-3.5 text-[#4e95ff]" />
            <span className="font-semibold text-[#9fb0d6]">Next:</span>
            <span className="font-semibold">{nextAlert.title}</span>
            <span className="text-[#25f0a0]">{format12h(nextAlert.start)}</span>
            <span className="rounded bg-[#0f1936] px-1.5 py-0.5 text-[11px] text-[#cbd7f5]">
              {nextAlert.room}
            </span>
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:flex ${
              status.geminiConfigured
                ? 'border-[#25f0a0]/40 bg-[#25f0a0]/10 text-[#25f0a0]'
                : status.online
                  ? 'border-[#2b7cff]/40 bg-[#2b7cff]/10 text-[#6ba6ff]'
                  : 'border-[#334b8a] bg-[#14224a]/70 text-[#9fb0d6]'
            }`}
            title={status.online ? `Connected (${status.model})` : 'Using browser-side mirror engine'}
          >
            {status.online ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            <span>{status.modeLabel}</span>
          </div>

          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b7cff]/50 bg-[#2b7cff]/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#2b7cff]/30 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#4e95ff]" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={onOpenChaos}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#25f0a0] px-3 py-2 text-xs font-bold text-[#080e21] shadow-md shadow-[#25f0a0]/20 transition hover:bg-[#52f5b4] cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Chaos Re-Plan</span>
          </button>
        </div>
      </div>
    </header>
  );
}
