import React, { useRef, useState } from 'react';
import {
  FileText,
  ImagePlus,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { SAMPLE_PASTE_TEXT } from '../data/fallbackEngine';

export default function InputPanel({
  samples,
  activeSampleId,
  onSelectSample,
  goals,
  onGoalsChange,
  onParseText,
  onParseFile,
  isBusy,
  statusMessage,
}) {
  const [tab, setTab] = useState('samples');
  const [rawText, setRawText] = useState(SAMPLE_PASTE_TEXT);
  const [profileHint, setProfileHint] = useState('College Student');
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    onParseFile(file, profileHint);
  };

  return (
    <div className="space-y-4">
      {/* Import Card */}
      <section className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-4 shadow-xl shadow-black/20">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
              Step 1 • Zero-Friction Import
            </p>
            <h2 className="text-base font-bold text-white">Timetable Source</h2>
          </div>
          <select
            value={profileHint}
            onChange={(e) => setProfileHint(e.target.value)}
            className="rounded-lg border border-[#1f336b] bg-[#080e21] px-2 py-1 text-[11px] font-medium text-[#cbd7f5] outline-none focus:border-[#2b7cff]"
          >
            <option>College Student</option>
            <option>Working Professional</option>
            <option>Trainee / Intern</option>
            <option>Shift Team</option>
          </select>
        </div>

        {/* Source tabs */}
        <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[#080e21] p-1">
          {[
            { id: 'samples', label: 'Samples', icon: Users },
            { id: 'upload', label: 'Photo/PDF', icon: ImagePlus },
            { id: 'text', label: 'Paste Text', icon: FileText },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === id
                  ? 'bg-[#2b7cff] text-white shadow-sm'
                  : 'text-[#9fb0d6] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === 'samples' && (
          <div className="space-y-2">
            {samples.map((s) => {
              const active = s.id === activeSampleId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSample(s)}
                  className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                    active
                      ? 'border-[#25f0a0] bg-[#25f0a0]/10'
                      : 'border-[#1f336b] bg-[#14224a]/55 hover:border-[#2b7cff]/70 hover:bg-[#14224a]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{s.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? 'bg-[#25f0a0] text-[#080e21]'
                          : 'bg-[#080e21] text-[#9fb0d6]'
                      }`}
                    >
                      {s.slots.length} slots
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9fb0d6]">
                    {s.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'upload' && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
              dragActive
                ? 'border-[#25f0a0] bg-[#25f0a0]/10'
                : 'border-[#2b7cff]/40 bg-[#080e21]/70 hover:border-[#25f0a0]/70'
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,image/png,image/jpeg,image/webp,application/pdf,text/plain"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#2b7cff]/15 text-[#4e95ff]">
              {isBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
            </div>
            <p className="text-xs font-bold text-white">
              Drop PDF, screenshot, or TXT timetable
            </p>
            <p className="mt-1 text-[11px] text-[#9fb0d6]">
              Powered by <span className="font-semibold text-[#25f0a0]">Gemini Vision (gemini-helium)</span>
            </p>
            <p className="mt-2 rounded-full bg-[#14224a] px-2.5 py-0.5 text-[10px] text-[#9fb0d6]">
              PDF • PNG • JPG • WEBP • TXT
            </p>
          </div>
        )}

        {tab === 'text' && (
          <div className="space-y-2.5">
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={6}
              placeholder="Mon 09:00-10:00 Data Structures Room 204..."
              className="w-full rounded-xl border border-[#1f336b] bg-[#080e21] p-2.5 font-mono text-[11px] leading-relaxed text-[#e6eeff] placeholder-[#566b9d] outline-none focus:border-[#25f0a0]"
            />
            <button
              type="button"
              disabled={isBusy || !rawText.trim()}
              onClick={() => onParseText(rawText, profileHint)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2b7cff] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#3f88ff] disabled:opacity-50 cursor-pointer"
            >
              {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>Extract &amp; Generate Adaptive Plan</span>
            </button>
          </div>
        )}

        {statusMessage && (
          <div
            className={`mt-3 rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
              statusMessage.tone === 'error'
                ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                : 'border-[#25f0a0]/35 bg-[#25f0a0]/10 text-[#aefad9]'
            }`}
          >
            {statusMessage.text}
          </div>
        )}
      </section>

      {/* Weekly Goals Sliders */}
      <section className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-4 shadow-xl shadow-black/20">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#25f0a0]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
              Step 2 • Weekly Targets
            </p>
            <h2 className="text-base font-bold text-white">Adaptive Goal Engine</h2>
          </div>
        </div>

        <div className="space-y-3.5">
          <GoalSlider
            label="Gym Sessions / week"
            value={goals.gym_per_week}
            min={0}
            max={6}
            unit="days"
            onChange={(v) => onGoalsChange({ ...goals, gym_per_week: v })}
          />
          <GoalSlider
            label="Sports / Outdoor / week"
            value={goals.sports_per_week}
            min={0}
            max={5}
            unit="days"
            onChange={(v) => onGoalsChange({ ...goals, sports_per_week: v })}
          />
          <GoalSlider
            label="Study / Upskill Hours"
            value={goals.study_hours_per_week}
            min={2}
            max={24}
            unit="hrs"
            onChange={(v) => onGoalsChange({ ...goals, study_hours_per_week: v })}
          />

          <div className="pt-1">
            <p className="mb-1.5 text-[11px] font-semibold text-[#9fb0d6]">
              Preferred Workout Window
            </p>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#080e21] p-1">
              {['evening', 'morning', 'flexible'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onGoalsChange({ ...goals, preferred_workout_window: opt })}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold capitalize transition cursor-pointer ${
                    goals.preferred_workout_window === opt
                      ? 'bg-[#25f0a0] text-[#080e21]'
                      : 'text-[#9fb0d6] hover:text-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function GoalSlider({ label, value, min, max, unit, onChange }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-[#cbd7f5]">{label}</span>
        <span className="rounded-md bg-[#14224a] px-2 py-0.5 font-bold text-[#25f0a0]">
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer rounded-full bg-[#1f336b]"
      />
    </div>
  );
}
