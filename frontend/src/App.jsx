import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, LayoutGrid, Sparkles, TableProperties } from 'lucide-react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import TimelineView from './components/TimelineView';
import WeekOverview from './components/WeekOverview';
import SlotEditor from './components/SlotEditor';
import ChaosPanel from './components/ChaosPanel';
import AiCommandBar from './components/AiCommandBar';
import { applyAiActions, DAY_ORDER, LOCAL_SAMPLES } from './data/fallbackEngine';
import {
  checkBackendHealth,
  fetchSamples,
  generateAdaptivePlan,
  parseTimetableFile,
  parseTimetableText,
  runAiCommand,
  triggerChaosEvent,
} from './lib/api';

export default function App() {
  const [samples, setSamples] = useState(LOCAL_SAMPLES);
  const [activeSampleId, setActiveSampleId] = useState(LOCAL_SAMPLES[0].id);
  const [slots, setSlots] = useState(LOCAL_SAMPLES[0].slots);
  const [goals, setGoals] = useState(LOCAL_SAMPLES[0].goals);
  const [energyDays, setEnergyDays] = useState([]);
  const [customBlocks, setCustomBlocks] = useState([]);
  const [aiHistory, setAiHistory] = useState([]);
  const [isAiRunning, setIsAiRunning] = useState(false);
  const [lastAiResult, setLastAiResult] = useState(null);
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [view, setView] = useState('timeline');
  const [plan, setPlan] = useState(null);
  const [lastChanges, setLastChanges] = useState([]);
  const [status, setStatus] = useState({
    online: false,
    geminiConfigured: false,
    model: 'local-engine',
    modeLabel: 'Interactive Demo Engine',
  });
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [toast, setToast] = useState(null);

  const importRef = useRef(null);
  const chaosRef = useRef(null);

  const showToast = (text) => {
    setToast(text);
    window.clearTimeout(window.__schedsyncToast);
    window.__schedsyncToast = window.setTimeout(() => setToast(null), 3600);
  };

  // Boot: check backend health + samples
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [h, s] = await Promise.all([checkBackendHealth(), fetchSamples()]);
      if (!mounted) return;
      setStatus(h);
      if (s?.length) {
        setSamples(s);
        setActiveSampleId(s[0].id);
        setSlots(s[0].slots);
        setGoals(s[0].goals);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Recompute adaptive plan whenever slots, goals, energyDays, or AI custom blocks change
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const next = await generateAdaptivePlan(slots, goals, energyDays, customBlocks);
      if (!cancelled) setPlan(next);
    }, 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slots, goals, energyDays, customBlocks]);

  const activeDaySummary = useMemo(
    () => plan?.days?.find((d) => d.day === selectedDay) || plan?.days?.[0],
    [plan, selectedDay]
  );

  const nextAlert = useMemo(() => {
    const fixed = activeDaySummary?.blocks?.find((b) => b.source === 'fixed');
    return fixed || null;
  }, [activeDaySummary]);

  const handleSelectSample = (sample) => {
    setActiveSampleId(sample.id);
    setSlots(sample.slots.map((s) => ({ ...s, cancelled: false })));
    setGoals({ ...sample.goals });
    setEnergyDays([]);
    setCustomBlocks([]);
    setLastAiResult(null);
    setAiHistory([]);
    setLastChanges([]);
    setStatusMessage({ tone: 'ok', text: `Loaded "${sample.label}" (${sample.slots.length} slots).` });
    showToast(`Switched profile to ${sample.persona}`);
  };

  const handleParseText = async (rawText, profileHint) => {
    setIsBusy(true);
    try {
      const result = await parseTimetableText(rawText, profileHint);
      if (result.slots?.length) {
        setActiveSampleId('custom');
        setSlots(result.slots);
        setEnergyDays([]);
        setLastChanges([]);
        setStatusMessage({
          tone: 'ok',
          text: `Extracted ${result.slots.length} slots via ${result.source_engine}. ${result.warnings?.[0] || ''}`.trim(),
        });
        showToast(`Parsed ${result.slots.length} timetable slots!`);
      } else {
        setStatusMessage({
          tone: 'error',
          text: result.warnings?.[0] || 'Could not detect any valid timetable entries.',
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleParseFile = async (file, profileHint) => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await parseTimetableFile(file, profileHint);
      if (res.ok && res.data?.slots?.length) {
        setActiveSampleId('custom');
        setSlots(res.data.slots);
        setEnergyDays([]);
        setLastChanges([]);
        const usedGemini = !['smart-pdf-fallback', 'smart-fallback-parser'].includes(res.data.source_engine);
        setStatusMessage({
          tone: 'ok',
          text: `${usedGemini ? 'Gemini Vision' : 'Smart PDF Parser'} extracted ${res.data.slots.length} slots from "${file.name}". Review them in the Edit Table tab.`,
        });
        setView('editor');
        showToast(`OCR extracted ${res.data.slots.length} slots!`);
      } else {
        setStatusMessage({ tone: 'error', text: res.error });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleChaos = async (eventType, specificSlotId = null) => {
    const result = await triggerChaosEvent({
      slots,
      goals,
      energyDays,
      eventType,
      day: selectedDay,
      slotId: specificSlotId,
      extendTo: '18:00',
    });
    setSlots(result.slots);
    setEnergyDays(result.energy_days);
    setPlan(result.plan);
    setLastChanges(result.plan?.changes || []);
    setView('timeline');
    showToast(`Chaos Re-Plan applied to ${selectedDay}!`);
  };

  const handleResetDemo = () => {
    const sample = samples.find((s) => s.id === activeSampleId) || samples[0];
    setSlots(sample.slots.map((s) => ({ ...s, cancelled: false })));
    setGoals({ ...sample.goals });
    setEnergyDays([]);
    setCustomBlocks([]);
    setLastAiResult(null);
    setAiHistory([]);
    setLastChanges([]);
    showToast('Reset timeline to original schedule');
  };

  const handleAiCommand = async (promptText) => {
    setIsAiRunning(true);
    try {
      const result = await runAiCommand(promptText, { slots, goals, energyDays, plan });
      if (result.actions?.length) {
        // Save snapshot for 1-click Undo
        setAiHistory((prev) => [
          ...prev.slice(-9),
          {
            slots: slots.map((s) => ({ ...s })),
            goals: { ...goals },
            energyDays: [...energyDays],
            customBlocks: [...customBlocks],
            selectedDay,
          },
        ]);

        const next = applyAiActions(result.actions, {
          slots,
          goals,
          energyDays,
          customBlocks,
        });
        setSlots(next.slots);
        setGoals(next.goals);
        setEnergyDays(next.energyDays);
        setCustomBlocks(next.customBlocks);
        setLastAiResult({
          reply: result.reply,
          engine: result.engine,
          applied: next.applied,
        });
        if (next.focusDay) setSelectedDay(next.focusDay);
        setView('timeline');
        showToast(next.applied[0] || 'AI updated your plan!');
      } else {
        setLastAiResult({
          reply: result.reply,
          engine: result.engine,
          applied: [],
        });
      }
    } finally {
      setIsAiRunning(false);
    }
  };

  const handleUndoAi = () => {
    setAiHistory((prev) => {
      if (!prev.length) return prev;
      const snapshot = prev[prev.length - 1];
      setSlots(snapshot.slots);
      setGoals(snapshot.goals);
      setEnergyDays(snapshot.energyDays);
      setCustomBlocks(snapshot.customBlocks);
      setSelectedDay(snapshot.selectedDay);
      setLastAiResult(null);
      showToast('Reverted last AI change');
      return prev.slice(0, -1);
    });
  };

  const handleUpdateSlot = (id, patch) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleDeleteSlot = (id) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const handleRestoreAll = () => {
    setSlots((prev) => prev.map((s) => ({ ...s, cancelled: false })));
    setLastChanges([]);
    showToast('Restored all cancelled sessions');
  };

  const handleAddSlot = (slot) => {
    setSlots((prev) => [...prev, slot]);
    setSelectedDay(slot.day);
    showToast(`Added "${slot.title}" on ${slot.day}`);
  };

  return (
    <div className="min-h-screen pb-14">
      <Header
        status={status}
        nextAlert={nextAlert}
        onOpenImport={() => importRef.current?.scrollIntoView({ behavior: 'smooth' })}
        onOpenChaos={() => chaosRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6">
        {/* AI Coach Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2b7cff]/35 bg-gradient-to-r from-[#14224a] via-[#10204d] to-[#0d2a38] px-4 py-3.5 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#25f0a0]/15 text-[#25f0a0]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#25f0a0]">
                  SchedSync Coach • {plan?.engine === 'gemini-helium' ? 'Gemini AI' : 'Adaptive Engine'}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#e6eeff] sm:text-sm">
                {plan?.coach_note || 'Analyzing your schedule and balancing daily energy...'}
              </p>
            </div>
          </div>

          {/* Quick view switcher */}
          <div className="flex items-center gap-1 rounded-xl bg-[#080e21]/90 p-1">
            {[
              { id: 'timeline', label: 'Timeline', icon: CalendarDays },
              { id: 'week', label: 'Week Load', icon: LayoutGrid },
              { id: 'editor', label: 'Edit Table', icon: TableProperties },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  view === id
                    ? 'bg-[#2b7cff] text-white shadow-sm'
                    : 'text-[#9fb0d6] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main 2-column Workspace */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Column: Import + Goals */}
          <aside ref={importRef} className="lg:col-span-4">
            <InputPanel
              samples={samples}
              activeSampleId={activeSampleId}
              onSelectSample={handleSelectSample}
              goals={goals}
              onGoalsChange={setGoals}
              onParseText={handleParseText}
              onParseFile={handleParseFile}
              isBusy={isBusy}
              statusMessage={statusMessage}
            />
          </aside>

          {/* Right Column: AI Prompt Bar + Day Pills + Chaos + Active View */}
          <section className="space-y-4 lg:col-span-8">
            <AiCommandBar
              onSubmit={handleAiCommand}
              isRunning={isAiRunning}
              lastAiResult={lastAiResult}
              canUndo={aiHistory.length > 0}
              onUndo={handleUndoAi}
            />

            {/* Day Selector Pills */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {DAY_ORDER.map((day) => {
                const summary = plan?.days?.find((d) => d.day === day);
                const active = selectedDay === day;
                const dotColor =
                  summary?.day_load === 'light'
                    ? 'bg-[#25f0a0]'
                    : summary?.day_load === 'heavy'
                      ? 'bg-amber-400'
                      : 'bg-[#2b7cff]';

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`rounded-xl border px-2 py-2.5 text-center transition cursor-pointer ${
                      active
                        ? 'border-[#25f0a0] bg-[#14224a] shadow-md shadow-[#25f0a0]/10'
                        : 'border-[#1f336b]/80 bg-[#0f1936]/80 hover:border-[#2b7cff]/70'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      <span className="text-xs font-extrabold text-white">{day}</span>
                    </div>
                    <p className="mt-1 text-[10px] font-medium text-[#9fb0d6]">
                      {summary?.day_load ? `${summary.day_load}` : '—'}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Killer Live-Demo Feature: Chaos Re-Plan */}
            <div ref={chaosRef}>
              <ChaosPanel
                selectedDay={selectedDay}
                isLowEnergy={energyDays.includes(selectedDay)}
                onTrigger={(type) => handleChaos(type)}
                onResetDemo={handleResetDemo}
                lastChanges={lastChanges}
              />
            </div>

            {/* View Switch */}
            {view === 'timeline' && (
              <TimelineView
                daySummary={activeDaySummary}
                onQuickCancel={(block) => handleChaos('cancel_slot', block.id)}
              />
            )}

            {view === 'week' && (
              <WeekOverview
                plan={plan}
                selectedDay={selectedDay}
                onSelectDay={(d) => {
                  setSelectedDay(d);
                  setView('timeline');
                }}
              />
            )}

            {view === 'editor' && (
              <SlotEditor
                slots={slots}
                onUpdateSlot={handleUpdateSlot}
                onDeleteSlot={handleDeleteSlot}
                onRestoreAll={handleRestoreAll}
                onAddSlot={handleAddSlot}
              />
            )}
          </section>
        </div>

        {/* Subtle Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f336b]/60 pt-5 text-[11px] text-[#7f93c2]">
          <span>
            <strong className="text-white">SchedSync</strong> • Built for{' '}
            <span className="text-[#25f0a0]">DreamSpark Hackathon</span>
          </span>
          <span>
            Team ERROR 404 — Pankaj Kumar (Leader), Vijay Nandini, Divya, Mohit K Gupta
          </span>
        </footer>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-slide-in rounded-xl border border-[#25f0a0]/50 bg-[#14224a] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl shadow-black/40">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#25f0a0]" />
          {toast}
        </div>
      )}
    </div>
  );
}
