import React, { useState } from 'react';
import { CheckCircle2, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DAY_ORDER } from '../data/fallbackEngine';

export default function SlotEditor({ slots, onUpdateSlot, onDeleteSlot, onRestoreAll, onAddSlot }) {
  const [draft, setDraft] = useState({
    day: 'Mon',
    title: '',
    start: '14:00',
    end: '15:00',
    room: 'Room 204',
    kind: 'class',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    onAddSlot({
      ...draft,
      id: `manual-${Date.now()}`,
      confidence: 1,
      cancelled: false,
    });
    setDraft((prev) => ({ ...prev, title: '' }));
  };

  const cancelledCount = slots.filter((s) => s.cancelled).length;

  return (
    <div className="rounded-2xl border border-[#1f336b]/80 bg-[#0f1936]/90 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
            AI Parse Verification
          </p>
          <h2 className="text-base font-bold text-white">
            Confirm &amp; Edit Extracted Timetable
          </h2>
          <p className="mt-0.5 text-xs text-[#9fb0d6]">
            Because college PDFs &amp; WhatsApp screenshots are messy, review confidence scores and tweak any room or time instantly.
          </p>
        </div>
        {cancelledCount > 0 && (
          <button
            type="button"
            onClick={onRestoreAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#25f0a0]/40 bg-[#25f0a0]/10 px-3 py-1.5 text-xs font-semibold text-[#25f0a0] hover:bg-[#25f0a0]/20 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore {cancelledCount} cancelled
          </button>
        )}
      </div>

      {/* Add new row */}
      <form onSubmit={handleAdd} className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-[#1f336b] bg-[#080e21]/80 p-3 lg:grid-cols-7">
        <select
          value={draft.day}
          onChange={(e) => setDraft({ ...draft, day: e.target.value })}
          className="rounded-lg border border-[#1f336b] bg-[#14224a] px-2 py-1.5 text-xs text-white outline-none"
        >
          {DAY_ORDER.map((d) => <option key={d}>{d}</option>)}
        </select>
        <input
          type="text"
          placeholder="Class / Shift name"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className="col-span-1 rounded-lg border border-[#1f336b] bg-[#14224a] px-2.5 py-1.5 text-xs text-white placeholder-[#7f93c2] outline-none lg:col-span-2"
        />
        <input
          type="time"
          value={draft.start}
          onChange={(e) => setDraft({ ...draft, start: e.target.value })}
          className="rounded-lg border border-[#1f336b] bg-[#14224a] px-2 py-1.5 text-xs text-white outline-none"
        />
        <input
          type="time"
          value={draft.end}
          onChange={(e) => setDraft({ ...draft, end: e.target.value })}
          className="rounded-lg border border-[#1f336b] bg-[#14224a] px-2 py-1.5 text-xs text-white outline-none"
        />
        <input
          type="text"
          placeholder="Room"
          value={draft.room}
          onChange={(e) => setDraft({ ...draft, room: e.target.value })}
          className="rounded-lg border border-[#1f336b] bg-[#14224a] px-2.5 py-1.5 text-xs text-white placeholder-[#7f93c2] outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#25f0a0] px-3 py-1.5 text-xs font-bold text-[#080e21] hover:bg-[#52f5b4] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </form>

      {/* Editable table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#1f336b] text-[10px] uppercase tracking-wider text-[#9fb0d6]">
              <th className="py-2 pr-2">Day</th>
              <th className="py-2 pr-2">Session Title</th>
              <th className="py-2 pr-2">Start</th>
              <th className="py-2 pr-2">End</th>
              <th className="py-2 pr-2">Room / Loc</th>
              <th className="py-2 pr-2">Conf.</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f336b]/50">
            {slots.map((s) => (
              <tr key={s.id} className={s.cancelled ? 'opacity-45 line-through' : ''}>
                <td className="py-2 pr-2">
                  <select
                    value={s.day}
                    onChange={(e) => onUpdateSlot(s.id, { day: e.target.value })}
                    className="rounded-md border border-[#1f336b] bg-[#080e21] px-1.5 py-1 text-xs text-white"
                  >
                    {DAY_ORDER.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </td>
                <td className="py-2 pr-2">
                  <input
                    value={s.title}
                    onChange={(e) => onUpdateSlot(s.id, { title: e.target.value })}
                    className="w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 text-white focus:border-[#2b7cff] focus:bg-[#080e21] focus:outline-none"
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="time"
                    value={s.start}
                    onChange={(e) => onUpdateSlot(s.id, { start: e.target.value })}
                    className="rounded-md border border-[#1f336b] bg-[#080e21] px-1.5 py-1 text-white"
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="time"
                    value={s.end}
                    onChange={(e) => onUpdateSlot(s.id, { end: e.target.value })}
                    className="rounded-md border border-[#1f336b] bg-[#080e21] px-1.5 py-1 text-white"
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    value={s.room}
                    onChange={(e) => onUpdateSlot(s.id, { room: e.target.value })}
                    className="w-28 rounded-md border border-transparent bg-transparent px-1.5 py-1 text-[#cbd7f5] focus:border-[#2b7cff] focus:bg-[#080e21] focus:outline-none"
                  />
                </td>
                <td className="py-2 pr-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#25f0a0]/10 px-2 py-0.5 text-[10px] font-bold text-[#25f0a0]">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {Math.round((s.confidence ?? 0.9) * 100)}%
                  </span>
                </td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onDeleteSlot(s.id)}
                    className="rounded-lg p-1.5 text-[#9fb0d6] hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                    title="Delete slot"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
