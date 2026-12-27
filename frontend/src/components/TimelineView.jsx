import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  BookOpen,
  Code2,
  Coffee,
  Dumbbell,
  Footprints,
  FlaskConical,
  MapPin,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { format12h } from '../data/fallbackEngine';

const CATEGORY_STYLE = {
  class: {
    bar: 'bg-[#2b7cff]',
    card: 'border-[#2b7cff]/45 bg-[#2b7cff]/15',
    badge: 'bg-[#2b7cff] text-white',
    label: 'Class',
    icon: BookOpen,
  },
  lab: {
    bar: 'bg-[#4e6bff]',
    card: 'border-[#4e6bff]/45 bg-[#4e6bff]/15',
    badge: 'bg-[#4e6bff] text-white',
    label: 'Lab',
    icon: FlaskConical,
  },
  shift: {
    bar: 'bg-[#3b82f6]',
    card: 'border-[#3b82f6]/45 bg-[#3b82f6]/15',
    badge: 'bg-[#3b82f6] text-white',
    label: 'Shift',
    icon: BookOpen,
  },
  meeting: {
    bar: 'bg-[#38bdf8]',
    card: 'border-[#38bdf8]/45 bg-[#38bdf8]/12',
    badge: 'bg-[#38bdf8] text-[#080e21]',
    label: 'Meeting',
    icon: BookOpen,
  },
  gym: {
    bar: 'bg-[#25f0a0]',
    card: 'border-[#25f0a0]/50 bg-[#25f0a0]/12',
    badge: 'bg-[#25f0a0] text-[#080e21]',
    label: 'Gym',
    icon: Dumbbell,
  },
  sports: {
    bar: 'bg-[#34d399]',
    card: 'border-[#34d399]/50 bg-[#34d399]/12',
    badge: 'bg-[#34d399] text-[#080e21]',
    label: 'Sports',
    icon: Trophy,
  },
  study: {
    bar: 'bg-[#2dd4bf]',
    card: 'border-[#2dd4bf]/45 bg-[#2dd4bf]/10',
    badge: 'bg-[#2dd4bf] text-[#080e21]',
    label: 'Study',
    icon: BookOpen,
  },
  coding: {
    bar: 'bg-[#a78bfa]',
    card: 'border-[#a78bfa]/45 bg-[#a78bfa]/12',
    badge: 'bg-[#a78bfa] text-[#080e21]',
    label: 'Coding Gap',
    icon: Code2,
  },
  revision: {
    bar: 'bg-[#fbbf24]',
    card: 'border-[#fbbf24]/40 bg-[#fbbf24]/10',
    badge: 'bg-[#fbbf24] text-[#080e21]',
    label: 'Quick Rev',
    icon: Coffee,
  },
  break: {
    bar: 'bg-[#64748b]',
    card: 'border-[#64748b]/40 bg-[#14224a]/70',
    badge: 'bg-[#334155] text-[#e2e8f0]',
    label: 'Recharge',
    icon: Coffee,
  },
  commute: {
    bar: 'bg-[#94a3b8]',
    card: 'border-dashed border-[#475569] bg-[#080e21]/50',
    badge: 'bg-[#1e293b] text-[#cbd5e1]',
    label: 'Buffer',
    icon: Footprints,
  },
};

export default function TimelineView({ daySummary, onQuickCancel }) {
  if (!daySummary) return null;

  const loadBadge =
    daySummary.day_load === 'light'
      ? 'border-[#25f0a0]/45 bg-[#25f0a0]/15 text-[#25f0a0]'
      : daySummary.day_load === 'heavy'
        ? 'border-amber-400/45 bg-amber-500/15 text-amber-300'
        : 'border-[#2b7cff]/45 bg-[#2b7cff]/15 text-[#7eb2ff]';

  return (
    <div className="space-y-4">
      {/* Day Header Summary */}
      <div className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-white">{daySummary.day} Adaptive Timeline</h2>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${loadBadge}`}>
                {daySummary.day_load} day
              </span>
              {daySummary.burnout_risk === 'high' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                  <AlertTriangle className="h-3 w-3" /> Burnout Shield Active
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#9fb0d6]">
              Fixed schedule ends at{' '}
              <span className="font-bold text-white">{format12h(daySummary.end_time)}</span>
              {' '}•{' '}
              <span className="font-semibold text-[#25f0a0]">{daySummary.gap_hours}h gaps optimized</span>
              {' '}•{' '}
              <span className="font-semibold text-[#7eb2ff]">{daySummary.scheduled_goal_hours}h goals scheduled</span>
            </p>
          </div>

          {/* Energy Score Pill */}
          <div className="flex items-center gap-3 rounded-xl border border-[#1f336b] bg-[#080e21] px-3.5 py-2">
            <BatteryCharging className="h-5 w-5 text-[#25f0a0]" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9fb0d6]">
                Energy Score
              </p>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-white">{daySummary.energy_score}</span>
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#1f336b]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2b7cff] to-[#25f0a0] transition-all duration-300"
                    style={{ width: `${daySummary.energy_score}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Horizontal Strip (echoes Slide 1 pitch graphic!) */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          {daySummary.blocks.map((block) => {
            const style = CATEGORY_STYLE[block.category] || CATEGORY_STYLE.class;
            const flexGrow = Math.max(1, Math.round(block.duration_min / 30));
            return (
              <div
                key={`strip-${block.id}`}
                style={{ flex: `${flexGrow} 0 84px` }}
                className={`rounded-xl px-2.5 py-2 text-[#080e21] ${style.badge} ${
                  block.source === 'chaos_replan' ? 'ring-2 ring-white/80' : ''
                }`}
                title={`${block.title} (${format12h(block.start)}–${format12h(block.end)})`}
              >
                <p className="truncate text-[10px] font-extrabold">{block.title}</p>
                <p className="text-[9px] font-semibold opacity-80">{block.duration_min} min</p>
              </div>
            );
          })}
        </div>

        {/* Alerts */}
        {daySummary.alerts?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {daySummary.alerts.map((alert, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f336b] bg-[#14224a]/70 px-2.5 py-1 text-[11px] text-[#cbd7f5]"
              >
                <Sparkles className="h-3 w-3 text-[#25f0a0]" />
                {alert}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Vertical Timeline */}
      <div className="space-y-2.5">
        {daySummary.blocks.map((block) => {
          const style = CATEGORY_STYLE[block.category] || CATEGORY_STYLE.class;
          const Icon = style.icon;
          const isAdaptive = block.source !== 'fixed';
          const isChaos = block.source === 'chaos_replan';
          const isAiCommand = block.source === 'ai_command';

          return (
            <div
              key={block.id}
              className={`animate-slide-in group relative flex gap-3 rounded-2xl border p-3.5 transition hover:translate-x-0.5 sm:gap-4 ${style.card} ${
                isChaos || isAiCommand ? 'ring-1 ring-[#25f0a0] shadow-lg shadow-[#25f0a0]/15' : ''
              }`}
            >
              {/* Left color indicator */}
              <div className={`w-1.5 shrink-0 rounded-full ${style.bar}`} />

              {/* Time column */}
              <div className="w-20 shrink-0 pt-0.5 sm:w-24">
                <p className="text-xs font-extrabold text-white">{format12h(block.start)}</p>
                <p className="text-[11px] text-[#9fb0d6]">{format12h(block.end)}</p>
                <span className="mt-1 inline-block rounded bg-[#080e21]/70 px-1.5 py-0.5 text-[10px] font-semibold text-[#cbd7f5]">
                  {block.duration_min} min
                </span>
              </div>

              {/* Body */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}>
                    <Icon className="h-3 w-3" />
                    {style.label}
                  </span>
                  {(isChaos || isAiCommand) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#080e21]">
                      {isAiCommand ? <Sparkles className="h-2.5 w-2.5" /> : <Zap className="h-2.5 w-2.5" />}
                      {isAiCommand ? 'AI Updated' : 'Re-Planned'}
                    </span>
                  )}
                  {isAdaptive && !isChaos && !isAiCommand && (
                    <span className="rounded-full border border-[#25f0a0]/35 bg-[#080e21]/60 px-2 py-0.5 text-[10px] font-semibold text-[#25f0a0]">
                      {block.source === 'gap_optimizer' ? 'Smart Gap' : 'Auto-Balanced'}
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 text-sm font-bold text-white sm:text-[15px]">
                  {block.title}
                </h3>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#cbd7f5]">
                  {block.room && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#4e95ff]" />
                      {block.room}
                    </span>
                  )}
                  {block.transition_note && (
                    <span className="inline-flex items-center gap-1 text-[#25f0a0]">
                      <ArrowRight className="h-3 w-3" />
                      {block.transition_note}
                    </span>
                  )}
                  {typeof block.confidence === 'number' && (
                    <span className="text-[#9fb0d6]">
                      AI parse {Math.round(block.confidence * 100)}%
                    </span>
                  )}
                </div>

                {block.reason && isAdaptive && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#9fb0d6]">
                    {block.reason}
                  </p>
                )}
              </div>

              {/* Quick cancel button on fixed blocks for instant live demo */}
              {block.source === 'fixed' && onQuickCancel && (
                <button
                  type="button"
                  onClick={() => onQuickCancel(block)}
                  className="self-start rounded-lg border border-white/10 bg-[#080e21]/70 px-2.5 py-1 text-[10px] font-semibold text-[#9fb0d6] opacity-100 transition hover:border-rose-400/50 hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                  title="Simulate this class/shift being cancelled"
                >
                  Cancel
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
