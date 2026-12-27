import React from 'react';
import { BookOpen, Dumbbell, Flame, MapPin, Trophy } from 'lucide-react';
import { format12h } from '../data/fallbackEngine';

export default function WeekOverview({ plan, selectedDay, onSelectDay }) {
  if (!plan) return null;
  const gp = plan.goal_progress;

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Dumbbell}
          label="Gym Scheduled"
          value={`${gp.gym_scheduled} / ${gp.gym_target}`}
          sub="sessions this week"
          pct={gp.gym_target ? (gp.gym_scheduled / gp.gym_target) * 100 : 100}
          accent="mint"
        />
        <KpiCard
          icon={Trophy}
          label="Sports Scheduled"
          value={`${gp.sports_scheduled} / ${gp.sports_target}`}
          sub="outdoor sessions"
          pct={gp.sports_target ? (gp.sports_scheduled / gp.sports_target) * 100 : 100}
          accent="mint"
        />
        <KpiCard
          icon={BookOpen}
          label="Study + Coding"
          value={`${gp.study_hours_scheduled} / ${gp.study_hours_target}h`}
          sub="auto-placed in gaps & evenings"
          pct={gp.study_hours_target ? (gp.study_hours_scheduled / gp.study_hours_target) * 100 : 100}
          accent="blue"
        />
        <KpiCard
          icon={Flame}
          label="Gaps Reclaimed"
          value={`${gp.reclaimed_gap_hours} hrs`}
          sub={`${gp.total_room_changes} room transitions buffered`}
          pct={Math.min(100, gp.reclaimed_gap_hours * 16)}
          accent="blue"
        />
      </div>

      {/* 6-Day Adaptive Balance Grid */}
      <div className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
              Weekly Adaptive Balance
            </p>
            <h2 className="text-base font-bold text-white">
              Light (1 PM) vs Heavy (6 PM) Distribution
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#9fb0d6]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2b7cff]" /> Fixed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#25f0a0]" /> Adaptive Goals
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plan.days.map((d) => {
            const active = d.day === selectedDay;
            const total = Math.max(1, d.fixed_hours + d.scheduled_goal_hours);
            const fixedPct = Math.min(100, (d.fixed_hours / 8) * 100);
            const goalPct = Math.min(100 - fixedPct, (d.scheduled_goal_hours / 8) * 100);
            const loadColor =
              d.day_load === 'light'
                ? 'text-[#25f0a0]'
                : d.day_load === 'heavy'
                  ? 'text-amber-300'
                  : 'text-[#7eb2ff]';

            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onSelectDay(d.day)}
                className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#25f0a0] bg-[#14224a]'
                    : 'border-[#1f336b] bg-[#080e21]/70 hover:border-[#2b7cff]/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-white">{d.day}</span>
                  <span className={`text-[10px] font-bold uppercase ${loadColor}`}>
                    {d.day_load}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-[#9fb0d6]">
                  <MapPin className="h-3 w-3 text-[#4e95ff]" />
                  Ends {format12h(d.end_time)}
                </p>

                <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#14224a]">
                  <div className="h-full bg-[#2b7cff]" style={{ width: `${fixedPct}%` }} />
                  <div className="h-full bg-[#25f0a0]" style={{ width: `${goalPct}%` }} />
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-[#cbd7f5]">
                  <span>{d.fixed_hours}h fixed</span>
                  <span className="font-semibold text-[#25f0a0]">{d.scheduled_goal_hours}h goals</span>
                  <span className="text-[#9fb0d6]">{total.toFixed(1)}h</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, pct, accent }) {
  return (
    <div className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-[#9fb0d6]">{label}</span>
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${
            accent === 'mint'
              ? 'bg-[#25f0a0]/15 text-[#25f0a0]'
              : 'bg-[#2b7cff]/15 text-[#4e95ff]'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mt-2 text-xl font-extrabold text-white">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-[#9fb0d6]">{sub}</p>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#14224a]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            accent === 'mint' ? 'bg-[#25f0a0]' : 'bg-[#2b7cff]'
          }`}
          style={{ width: `${Math.max(4, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
}
