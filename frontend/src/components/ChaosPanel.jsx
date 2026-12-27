import React from 'react';
import { BatteryLow, CalendarX2, Clock, PlusCircle, RotateCcw, Zap } from 'lucide-react';

export default function ChaosPanel({ selectedDay, isLowEnergy, onTrigger, onResetDemo, lastChanges }) {
  const buttons = [
    {
      id: 'cancel_slot',
      label: `Cancel a ${selectedDay} Class`,
      desc: 'Frees a slot & upgrades gap plan',
      icon: CalendarX2,
      color: 'hover:border-[#25f0a0] hover:bg-[#25f0a0]/10',
    },
    {
      id: 'extend_day',
      label: `Extend ${selectedDay} to 6 PM`,
      desc: 'Simulates late lab / overtime shift',
      icon: Clock,
      color: 'hover:border-amber-400 hover:bg-amber-500/10',
    },
    {
      id: 'toggle_low_energy',
      label: isLowEnergy ? `Restore Energy (${selectedDay})` : `Low Energy Day (${selectedDay})`,
      desc: 'Activates burnout shield & recovery',
      icon: BatteryLow,
      color: 'hover:border-rose-400 hover:bg-rose-500/10',
    },
    {
      id: 'add_urgent_meeting',
      label: `Urgent Sync on ${selectedDay}`,
      desc: 'Injects 3–4 PM meeting & re-times',
      icon: PlusCircle,
      color: 'hover:border-[#2b7cff] hover:bg-[#2b7cff]/15',
    },
  ];

  return (
    <section className="rounded-2xl border border-[#25f0a0]/35 bg-gradient-to-br from-[#14224a]/95 to-[#0f1936]/95 p-4 shadow-xl shadow-black/25">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25f0a0] text-[#080e21]">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
              Live Demo Feature • Chaos Re-Plan
            </p>
            <h3 className="text-sm font-extrabold text-white">
              Test Real-Time Adaptability on {selectedDay}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1 rounded-lg border border-[#1f336b] bg-[#080e21] px-2.5 py-1 text-[11px] font-semibold text-[#9fb0d6] hover:border-[#2b7cff] hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {buttons.map(({ id, label, desc, icon: Icon, color }) => (
          <button
            key={id}
            type="button"
            onClick={() => onTrigger(id)}
            className={`rounded-xl border border-[#1f336b] bg-[#080e21]/80 p-3 text-left transition cursor-pointer ${color}`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Icon className="h-4 w-4 shrink-0 text-[#25f0a0]" />
              <span className="truncate">{label}</span>
            </div>
            <p className="mt-1 text-[11px] text-[#9fb0d6]">{desc}</p>
          </button>
        ))}
      </div>

      {lastChanges?.length > 0 && (
        <div className="mt-3 rounded-xl border border-[#25f0a0]/30 bg-[#080e21]/75 p-3">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#25f0a0]">
            Last Rebalance Ripple ({lastChanges.length} updates)
          </p>
          <ul className="space-y-1">
            {lastChanges.slice(0, 4).map((c, idx) => (
              <li key={idx} className="text-[11px] text-[#cbd7f5]">
                <span className="font-bold text-white">[{c.day}]</span> {c.action}{' '}
                <span className="text-[#9fb0d6]">— {c.impact}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
