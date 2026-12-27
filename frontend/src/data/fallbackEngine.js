// Browser-side mirror of backend/samples.py + backend/scheduler.py
// Ensures SchedSync works seamlessly even before FastAPI is started or on static Vercel hosting.

export const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DAY_ALIASES = {
  mon: 'Mon', monday: 'Mon',
  tue: 'Tue', tues: 'Tue', tuesday: 'Tue',
  wed: 'Wed', wednesday: 'Wed',
  thu: 'Thu', thur: 'Thu', thurs: 'Thu', thursday: 'Thu',
  fri: 'Fri', friday: 'Fri',
  sat: 'Sat', saturday: 'Sat',
};

export const LOCAL_SAMPLES = [
  {
    id: 'college_cse',
    label: 'B.Tech CSE (Irregular Campus)',
    persona: 'College Student',
    description: 'Swings between 1:00 PM light days and 6:00 PM lab-heavy days with 45 min–2 hr campus gaps.',
    goals: {
      gym_per_week: 4,
      sports_per_week: 2,
      study_hours_per_week: 10,
      gym_duration_min: 60,
      sports_duration_min: 75,
      preferred_workout_window: 'evening',
    },
    slots: [
      { id: 'mon-1', day: 'Mon', title: 'Data Structures Lecture', start: '09:00', end: '10:00', room: 'Room 204', kind: 'class', confidence: 0.98, cancelled: false },
      { id: 'mon-2', day: 'Mon', title: 'OS Systems Lab', start: '11:30', end: '13:00', room: 'Lab 115', kind: 'lab', confidence: 0.96, cancelled: false },
      { id: 'mon-3', day: 'Mon', title: 'DBMS Lecture', start: '13:45', end: '15:15', room: 'Room 308', kind: 'class', confidence: 0.95, cancelled: false },
      { id: 'mon-4', day: 'Mon', title: 'AI Seminar', start: '17:15', end: '18:00', room: 'Hall 102', kind: 'class', confidence: 0.91, cancelled: false },
      { id: 'tue-1', day: 'Tue', title: 'Computer Networks', start: '09:00', end: '10:30', room: 'Room 210', kind: 'class', confidence: 0.97, cancelled: false },
      { id: 'tue-2', day: 'Tue', title: 'Discrete Math Tutorial', start: '11:15', end: '12:45', room: 'Room 104', kind: 'class', confidence: 0.93, cancelled: false },
      { id: 'wed-1', day: 'Wed', title: 'DBMS Lab', start: '09:30', end: '11:30', room: 'Lab 202', kind: 'lab', confidence: 0.96, cancelled: false },
      { id: 'wed-2', day: 'Wed', title: 'Software Engineering', start: '13:00', end: '14:00', room: 'Room 305', kind: 'class', confidence: 0.95, cancelled: false },
      { id: 'wed-3', day: 'Wed', title: 'ML Practical', start: '15:45', end: '17:45', room: 'Lab 301', kind: 'lab', confidence: 0.92, cancelled: false },
      { id: 'thu-1', day: 'Thu', title: 'Operating Systems', start: '09:00', end: '10:00', room: 'Room 204', kind: 'class', confidence: 0.98, cancelled: false },
      { id: 'thu-2', day: 'Thu', title: 'Cloud Foundations', start: '11:45', end: '13:15', room: 'Room 402', kind: 'class', confidence: 0.94, cancelled: false },
      { id: 'fri-1', day: 'Fri', title: 'Algorithms Lecture', start: '09:30', end: '11:00', room: 'Room 201', kind: 'class', confidence: 0.97, cancelled: false },
      { id: 'fri-2', day: 'Fri', title: 'Mini Project Review', start: '12:45', end: '14:15', room: 'Innovation Lab', kind: 'lab', confidence: 0.89, cancelled: false },
      { id: 'fri-3', day: 'Fri', title: 'Technical Communication', start: '15:00', end: '16:15', room: 'Room 108', kind: 'class', confidence: 0.94, cancelled: false },
      { id: 'sat-1', day: 'Sat', title: 'Coding Club Standup', start: '10:00', end: '11:30', room: 'Auditorium B', kind: 'meeting', confidence: 0.91, cancelled: false },
    ],
  },
  {
    id: 'working_pro',
    label: 'Working Professional (Hybrid)',
    persona: 'Working Professional',
    description: 'Fragmented meetings, commute buffers, and late syncs balanced around fitness and upskilling.',
    goals: {
      gym_per_week: 4,
      sports_per_week: 1,
      study_hours_per_week: 8,
      gym_duration_min: 60,
      sports_duration_min: 60,
      preferred_workout_window: 'evening',
    },
    slots: [
      { id: 'wp-m1', day: 'Mon', title: 'Sprint Standup', start: '09:30', end: '10:15', room: 'Zoom A', kind: 'meeting', confidence: 0.99, cancelled: false },
      { id: 'wp-m2', day: 'Mon', title: 'Client Architecture Sync', start: '12:00', end: '13:30', room: 'Conf Room 4B', kind: 'meeting', confidence: 0.96, cancelled: false },
      { id: 'wp-m3', day: 'Mon', title: 'Design Review', start: '16:00', end: '17:30', room: 'Floor 3 Hub', kind: 'meeting', confidence: 0.95, cancelled: false },
      { id: 'wp-t1', day: 'Tue', title: 'Engineering Deep Block', start: '10:00', end: '12:00', room: 'Desk', kind: 'shift', confidence: 0.98, cancelled: false },
      { id: 'wp-t2', day: 'Tue', title: '1:1 Manager Sync', start: '14:00', end: '14:45', room: 'Room 2C', kind: 'meeting', confidence: 0.97, cancelled: false },
      { id: 'wp-w1', day: 'Wed', title: 'Product Planning', start: '09:00', end: '11:00', room: 'Boardroom', kind: 'meeting', confidence: 0.95, cancelled: false },
      { id: 'wp-w2', day: 'Wed', title: 'QA War Room', start: '13:00', end: '15:00', room: 'Lab 5', kind: 'shift', confidence: 0.94, cancelled: false },
      { id: 'wp-w3', day: 'Wed', title: 'Stakeholder Demo', start: '17:00', end: '18:00', room: 'Main Hall', kind: 'meeting', confidence: 0.96, cancelled: false },
      { id: 'wp-th1', day: 'Thu', title: 'API Integration Sprint', start: '09:30', end: '12:30', room: 'Remote', kind: 'shift', confidence: 0.97, cancelled: false },
      { id: 'wp-f1', day: 'Fri', title: 'Release Retro', start: '10:30', end: '12:00', room: 'Zoom B', kind: 'meeting', confidence: 0.98, cancelled: false },
      { id: 'wp-f2', day: 'Fri', title: 'All-Hands Townhall', start: '15:00', end: '16:30', room: 'Auditorium', kind: 'meeting', confidence: 0.95, cancelled: false },
    ],
  },
  {
    id: 'shift_crew',
    label: 'Rotating Shift Team (Support / Hospital)',
    persona: 'Shift Crew',
    description: 'Changing morning/split/evening shifts across sites — protects recovery sleep and workout consistency.',
    goals: {
      gym_per_week: 3,
      sports_per_week: 2,
      study_hours_per_week: 6,
      gym_duration_min: 45,
      sports_duration_min: 60,
      preferred_workout_window: 'flexible',
    },
    slots: [
      { id: 'sh-m1', day: 'Mon', title: 'Morning Ops Shift', start: '08:00', end: '13:00', room: 'Bay North', kind: 'shift', confidence: 0.97, cancelled: false },
      { id: 'sh-t1', day: 'Tue', title: 'Split Shift - Wing A', start: '09:00', end: '12:00', room: 'Wing A', kind: 'shift', confidence: 0.95, cancelled: false },
      { id: 'sh-t2', day: 'Tue', title: 'Split Shift - Wing C', start: '14:30', end: '18:00', room: 'Wing C', kind: 'shift', confidence: 0.94, cancelled: false },
      { id: 'sh-w1', day: 'Wed', title: 'Afternoon Ops Shift', start: '12:00', end: '18:00', room: 'Control Desk 2', kind: 'shift', confidence: 0.96, cancelled: false },
      { id: 'sh-th1', day: 'Thu', title: 'Morning Briefing + Shift', start: '08:30', end: '13:00', room: 'Depot East', kind: 'shift', confidence: 0.93, cancelled: false },
      { id: 'sh-f1', day: 'Fri', title: 'Training & Safety Audit', start: '10:00', end: '12:30', room: 'Training Rm 3', kind: 'meeting', confidence: 0.92, cancelled: false },
      { id: 'sh-f2', day: 'Fri', title: 'Coverage Shift', start: '14:30', end: '17:30', room: 'Bay South', kind: 'shift', confidence: 0.94, cancelled: false },
      { id: 'sh-s1', day: 'Sat', title: 'Weekend Handover', start: '09:00', end: '11:30', room: 'Main Desk', kind: 'shift', confidence: 0.96, cancelled: false },
    ],
  },
];

export const SAMPLE_PASTE_TEXT = `Mon 09:00-10:00 Data Structures Room 204
Mon 11:30-13:00 OS Lab Lab 115
Mon 13:45-15:15 DBMS Lecture Room 308
Mon 17:15-18:00 AI Seminar Hall 102
Tue 09:00-10:30 Computer Networks Room 210
Tue 11:15-12:45 Discrete Math Room 104
Wed 09:30-11:30 DBMS Lab Lab 202
Wed 13:00-14:00 Software Engineering Room 305
Wed 15:45-17:45 ML Practical Lab 301
Thu 09:00-10:00 Operating Systems Room 204
Thu 11:45-13:15 Cloud Foundations Room 402
Fri 09:30-11:00 Algorithms Room 201
Fri 12:45-14:15 Mini Project Review Lab 109`;

export function toMinutes(hhmm) {
  const [h, m] = (hhmm || '09:00').split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(total) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(total)));
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function format12h(hhmm) {
  if (!hhmm || hhmm === 'Free') return hhmm || 'Free';
  const [h, m] = hhmm.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function normalizeTimeToken(token) {
  const clean = token.trim().toLowerCase().replace(/\./g, '');
  const m = clean.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const minute = parseInt(m[2] || '0', 10);
  const meridiem = m[3];
  if (meridiem === 'pm' && hour !== 12) hour += 12;
  else if (meridiem === 'am' && hour === 12) hour = 0;
  else if (!meridiem && hour >= 1 && hour <= 7) hour += 12;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function localParseText(rawText, profileHint = 'College Student') {
  const slots = [];
  const warnings = [];
  let currentDay = 'Mon';
  let counter = 1;

  const timeRangeRe = /(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:-|to|–|—)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i;
  const roomRe = /\b(room|rm|lab|hall|wing|bay|zoom|desk|conf)\s*[-#:]?\s*([A-Za-z0-9]+(?:\s+[A-Za-z0-9]+)?)/i;

  for (const rawLine of rawText.split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line) continue;

    const dayMatch = line.match(/^(monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thur|thu|friday|fri|saturday|sat)\b[:\s-]*/i);
    if (dayMatch) {
      currentDay = DAY_ALIASES[dayMatch[1].toLowerCase()] || 'Mon';
      line = line.slice(dayMatch[0].length).trim();
      if (!line) continue;
    }

    const tr = line.match(timeRangeRe);
    if (!tr) continue;

    const start = normalizeTimeToken(tr[1]);
    const end = normalizeTimeToken(tr[2]);
    if (!start || !end || toMinutes(end) <= toMinutes(start)) {
      warnings.push(`Skipped invalid time range in: "${line}"`);
      continue;
    }

    let leftover = `${line.slice(0, tr.index)} ${line.slice(tr.index + tr[0].length)}`.replace(/^[\s\-|:,]+|[\s\-|:,]+$/g, '');
    let room = 'TBD';
    const rm = leftover.match(roomRe);
    if (rm) {
      room = `${rm[1][0].toUpperCase()}${rm[1].slice(1).toLowerCase()} ${rm[2]}`.trim();
      leftover = `${leftover.slice(0, rm.index)} ${leftover.slice(rm.index + rm[0].length)}`.replace(/^[\s\-|:,]+|[\s\-|:,]+$/g, '');
    }

    const title = leftover.replace(/\s{2,}/g, ' ').trim() || `Session ${counter}`;
    const low = title.toLowerCase();
    const kind = low.includes('lab') || low.includes('practical')
      ? 'lab'
      : low.includes('shift')
        ? 'shift'
        : (low.includes('meeting') || low.includes('sync') || low.includes('standup') || low.includes('review'))
          ? 'meeting'
          : 'class';

    slots.push({
      id: `loc-${currentDay.toLowerCase()}-${counter}`,
      day: currentDay,
      title,
      start,
      end,
      room,
      kind,
      confidence: room === 'TBD' ? 0.78 : 0.88,
      cancelled: false,
    });
    counter += 1;
  }

  if (slots.length === 0) {
    warnings.push('No timetable rows matched. Try: "Mon 09:00-10:00 Data Structures Room 204"');
  }

  return {
    profile_name: profileHint,
    source_engine: 'smart-fallback-parser',
    slots,
    warnings,
  };
}

export function localBuildPlan(slots, goals, energyDays = [], changes = [], customBlocks = []) {
  const lowEnergySet = new Set(energyDays);
  const byDay = Object.fromEntries(DAY_ORDER.map((d) => [d, []]));
  for (const s of slots) {
    if (!s.cancelled && byDay[s.day]) byDay[s.day].push(s);
  }
  const customByDay = Object.fromEntries(DAY_ORDER.map((d) => [d, []]));
  for (const cb of customBlocks || []) {
    if (customByDay[cb.day]) customByDay[cb.day].push(cb);
  }

  const dayMeta = {};
  let totalRoomChanges = 0;

  for (const day of DAY_ORDER) {
    const daySlots = [...byDay[day]].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    const fixedMin = daySlots.reduce((acc, s) => acc + Math.max(0, toMinutes(s.end) - toMinutes(s.start)), 0);
    const endMin = daySlots.length ? Math.max(...daySlots.map((s) => toMinutes(s.end))) : 12 * 60;

    let lastRoom = null;
    let roomChanges = 0;
    for (const s of daySlots) {
      if (lastRoom && s.room && s.room !== lastRoom) roomChanges += 1;
      lastRoom = s.room;
    }
    totalRoomChanges += roomChanges;

    const isHeavy = endMin >= 17 * 60 || fixedMin >= 5 * 60;
    const isLight = endMin <= 14 * 60 && fixedMin <= 3.5 * 60;
    let load = isHeavy ? 'heavy' : isLight ? 'light' : 'moderate';
    if (lowEnergySet.has(day) && load !== 'heavy') load = 'moderate';
    const burnout = isHeavy && lowEnergySet.has(day) ? 'high' : isHeavy ? 'medium' : 'low';
    let energy = isLight ? 88 : load === 'moderate' ? 72 : 52;
    if (lowEnergySet.has(day)) energy = Math.max(25, energy - 22);

    dayMeta[day] = { slots: daySlots, fixedMin, endMin, roomChanges, load, burnout, energy };
  }

  const loadRank = { light: 0, moderate: 1, heavy: 2 };
  const ordered = [...DAY_ORDER].sort((a, b) => {
    const ea = lowEnergySet.has(a) ? 1 : 0;
    const eb = lowEnergySet.has(b) ? 1 : 0;
    if (ea !== eb) return ea - eb;
    if (loadRank[dayMeta[a].load] !== loadRank[dayMeta[b].load]) {
      return loadRank[dayMeta[a].load] - loadRank[dayMeta[b].load];
    }
    if (dayMeta[a].endMin !== dayMeta[b].endMin) return dayMeta[a].endMin - dayMeta[b].endMin;
    return dayMeta[a].fixedMin - dayMeta[b].fixedMin;
  });

  const gymDays = new Set();
  const sportsDays = new Set();

  for (const d of ordered) {
    if (gymDays.size >= goals.gym_per_week) break;
    gymDays.add(d);
  }
  for (const d of ordered) {
    if (sportsDays.size >= goals.sports_per_week) break;
    if ((dayMeta[d].load === 'heavy' || lowEnergySet.has(d)) && gymDays.has(d)) continue;
    sportsDays.add(d);
  }
  if (sportsDays.size < goals.sports_per_week) {
    for (const d of ordered) {
      if (sportsDays.size >= goals.sports_per_week) break;
      if (!sportsDays.has(d)) {
        if (dayMeta[d].load === 'heavy' && gymDays.has(d)) continue;
        sportsDays.add(d);
      }
    }
  }

  let remainingStudyMin = goals.study_hours_per_week * 60;
  let reclaimedGapMin = 0;
  let gymScheduled = 0;
  let sportsScheduled = 0;
  let studyScheduledMin = 0;

  const days = DAY_ORDER.map((day) => {
    const meta = dayMeta[day];
    const blocks = [];
    const alerts = [];

    if (lowEnergySet.has(day)) alerts.push('Low-energy mode active — heavy study shifted off today.');
    if (meta.roomChanges >= 2) alerts.push(`${meta.roomChanges} room changes detected — transition buffers added.`);

    meta.slots.forEach((slot, idx) => {
      const sStart = toMinutes(slot.start);
      const sEnd = toMinutes(slot.end);
      const prevEnd = idx > 0 ? toMinutes(meta.slots[idx - 1].end) : null;
      const prevRoom = idx > 0 ? meta.slots[idx - 1].room : null;

      if (prevEnd !== null && sStart > prevEnd) {
        const gapLen = sStart - prevEnd;
        if (gapLen >= 25) reclaimedGapMin += gapLen;
        const transition = prevRoom && slot.room && prevRoom !== slot.room ? `Move ${prevRoom} → ${slot.room}` : null;
        const prevWasLab = meta.slots[idx - 1].kind === 'lab';

        if (gapLen < 30) {
          blocks.push({
            id: `gap-${day}-${idx}`,
            day,
            title: 'Room Transition & Reset',
            start: fromMinutes(prevEnd),
            end: fromMinutes(sStart),
            duration_min: gapLen,
            room: slot.room,
            category: 'break',
            source: 'gap_optimizer',
            reason: 'Micro-buffer between consecutive slots.',
            transition_note: transition,
          });
        } else if (gapLen <= 55) {
          blocks.push({
            id: `gap-${day}-${idx}`,
            day,
            title: prevWasLab ? 'Lab Recovery Break + Notes' : 'Quick Revision & Coffee',
            start: fromMinutes(prevEnd),
            end: fromMinutes(sStart),
            duration_min: gapLen,
            room: 'Campus Cafe / Corridor',
            category: prevWasLab ? 'break' : 'revision',
            source: 'gap_optimizer',
            reason: '30–55 min gap optimized for quick recall + room switch.',
            transition_note: transition,
          });
        } else if (lowEnergySet.has(day)) {
          blocks.push({
            id: `gap-${day}-${idx}`,
            day,
            title: 'Light Reading & Recharge',
            start: fromMinutes(prevEnd),
            end: fromMinutes(sStart),
            duration_min: gapLen,
            room: 'Library Lounge',
            category: 'break',
            source: 'gap_optimizer',
            reason: 'Low-energy mode turned this long gap into rest + light review.',
            transition_note: transition,
          });
        } else if (remainingStudyMin < 30) {
          blocks.push({
            id: `gap-${day}-${idx}`,
            day,
            title: 'Free Recharge / Club Prep',
            start: fromMinutes(prevEnd),
            end: fromMinutes(sStart),
            duration_min: gapLen,
            room: 'Campus Lounge / Library',
            category: 'break',
            source: 'gap_optimizer',
            reason: 'Weekly study target already met — keeping this gap guilt-free.',
            transition_note: transition,
          });
        } else {
          const studyAlloc = Math.min(gapLen - 15, remainingStudyMin);
          const isCoding = idx % 2 === 1;
          blocks.push({
            id: `gap-${day}-${idx}`,
            day,
            title: isCoding ? 'Deep Coding / Assignments' : 'Focused Library Study',
            start: fromMinutes(prevEnd),
            end: fromMinutes(prevEnd + studyAlloc),
            duration_min: studyAlloc,
            room: isCoding ? 'CS Study Zone' : 'Central Library',
            category: isCoding ? 'coding' : 'study',
            source: 'gap_optimizer',
            reason: `${gapLen} min gap reclaimed (+15 min walk buffer).`,
            transition_note: transition,
          });
          studyScheduledMin += studyAlloc;
          remainingStudyMin = Math.max(0, remainingStudyMin - studyAlloc);
          if (sStart - (prevEnd + studyAlloc) >= 10) {
            blocks.push({
              id: `buf-${day}-${idx}`,
              day,
              title: 'Walk & Water Buffer',
              start: fromMinutes(prevEnd + studyAlloc),
              end: fromMinutes(sStart),
              duration_min: sStart - (prevEnd + studyAlloc),
              room: slot.room,
              category: 'commute',
              source: 'gap_optimizer',
              reason: 'Prevents late arrival to next room.',
              transition_note: transition,
            });
          }
        }
      }

      blocks.push({
        id: slot.id,
        day,
        title: slot.title,
        start: slot.start,
        end: slot.end,
        duration_min: Math.max(15, sEnd - sStart),
        room: slot.room,
        category: slot.kind,
        source: 'fixed',
        reason: 'Extracted from your timetable.',
        confidence: slot.confidence,
      });
    });

    if (meta.slots.length) {
      const first = meta.slots[0];
      alerts.unshift(`Next alert: ${first.title} at ${format12h(first.start)} (${first.room}).`);
    }

    let cursor = Math.max(meta.endMin + 30, meta.load === 'light' ? 13 * 60 + 30 : meta.endMin + 30);
    const gymAfterMin = goals.gym_after_time ? toMinutes(goals.gym_after_time) : 0;
    const firstStart = meta.slots.length ? Math.min(...meta.slots.map((s) => toMinutes(s.start))) : 10 * 60;

    // Insert AI-pinned / user-prompted custom blocks for this day first
    const dayCustom = customByDay[day] || [];
    const customCategoriesToday = new Set(dayCustom.map((cb) => cb.category));
    for (const cb of dayCustom) {
      const cbStart = toMinutes(cb.start);
      const cbEnd = toMinutes(cb.end);
      const dur = Math.max(15, cbEnd - cbStart);
      blocks.push({
        id: cb.id || `ai-${day}-${cb.category}-${cb.start}`,
        day,
        title: cb.title,
        start: cb.start,
        end: cb.end,
        duration_min: dur,
        room: cb.room || (cb.category === 'gym' ? 'Fitness Center' : cb.category === 'sports' ? 'Sports Ground / Court' : 'Study Desk'),
        category: cb.category || 'gym',
        source: 'ai_command',
        reason: cb.reason || 'Added from your AI prompt.',
      });
      if (cb.category === 'gym') gymScheduled += 1;
      else if (cb.category === 'sports') sportsScheduled += 1;
      else if (cb.category === 'study' || cb.category === 'coding') {
        studyScheduledMin += dur;
        remainingStudyMin = Math.max(0, remainingStudyMin - dur);
      }
      if (cb.category === 'gym') gymDays.delete(day);
      if (cb.category === 'sports') sportsDays.delete(day);
    }

    if (goals.preferred_workout_window === 'morning' && gymDays.has(day) && !gymAfterMin && firstStart >= 8 * 60 + 45) {
      const gymEnd = Math.min(firstStart - 30, 7 * 60 + goals.gym_duration_min);
      if (gymEnd - 7 * 60 >= 40) {
        blocks.push({
          id: `gym-${day}`,
          day,
          title: 'Morning Gym Session',
          start: '07:00',
          end: fromMinutes(gymEnd),
          duration_min: gymEnd - 7 * 60,
          room: 'Fitness Center',
          category: 'gym',
          source: 'adaptive_balancer',
          reason: 'Scheduled in morning peak window before first class.',
        });
        gymScheduled += 1;
        gymDays.delete(day);
      }
    }

    if (gymDays.has(day) && !customCategoriesToday.has('gym')) {
      const dur = meta.load === 'heavy' ? Math.min(goals.gym_duration_min, 45) : goals.gym_duration_min;
      const gymStart = gymAfterMin ? Math.max(cursor, gymAfterMin) : cursor;
      blocks.push({
        id: `gym-${day}`,
        day,
        title: meta.load === 'heavy' ? 'Light Mobility / Gym' : `Gym Workout (${dur} min)`,
        start: fromMinutes(gymStart),
        end: fromMinutes(gymStart + dur),
        duration_min: dur,
        room: 'Fitness Center',
        category: 'gym',
        source: 'adaptive_balancer',
        reason: gymAfterMin
          ? `Scheduled after ${format12h(goals.gym_after_time)} per your preference.`
          : meta.load === 'heavy'
            ? 'Heavy day (late finish) — capped at 45 min with zero extra cramming.'
            : `Light day finishes at ${format12h(fromMinutes(meta.endMin))} — ideal for full workout.`,
      });
      if (!gymAfterMin) cursor = gymStart + dur + 30;
      gymScheduled += 1;
    }

    if (sportsDays.has(day) && !customCategoriesToday.has('sports')) {
      const dur = meta.load === 'heavy' ? 45 : goals.sports_duration_min;
      blocks.push({
        id: `sports-${day}`,
        day,
        title: 'Sports / Outdoor Cardio',
        start: fromMinutes(cursor),
        end: fromMinutes(cursor + dur),
        duration_min: dur,
        room: 'Sports Ground / Court',
        category: 'sports',
        source: 'adaptive_balancer',
        reason: 'Auto-placed on a balanced day for consistent campus fitness.',
      });
      cursor += dur + 30;
      sportsScheduled += 1;
    }

    if (remainingStudyMin >= 45 && meta.load !== 'heavy' && !lowEnergySet.has(day) && cursor <= 20 * 60) {
      const baseStudy = meta.load === 'light' && remainingStudyMin >= 90 ? 90 : 60;
      const dur = Math.min(baseStudy, remainingStudyMin);
      blocks.push({
        id: `study-${day}`,
        day,
        title: 'Evening Study & Revision',
        start: fromMinutes(cursor),
        end: fromMinutes(cursor + dur),
        duration_min: dur,
        room: 'Study Desk',
        category: 'study',
        source: 'adaptive_balancer',
        reason:
          meta.load === 'light'
            ? `Balanced onto ${day} because it ends early at ${format12h(fromMinutes(meta.endMin))}.`
            : 'Steady weekly goal progress before 9:30 PM cutoff.',
      });
      studyScheduledMin += dur;
      remainingStudyMin -= dur;
    }

    if (meta.load === 'heavy') {
      alerts.push(`Heavy day ending ${format12h(fromMinutes(meta.endMin))} — extra study auto-shifted to lighter days.`);
    }

    blocks.sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    const gapHours = Number((blocks.filter((b) => b.source === 'gap_optimizer').reduce((a, b) => a + b.duration_min, 0) / 60).toFixed(1));
    const goalHours = Number((blocks.filter((b) => ['gym', 'sports', 'study', 'coding'].includes(b.category)).reduce((a, b) => a + b.duration_min, 0) / 60).toFixed(1));

    return {
      day,
      end_time: meta.slots.length ? fromMinutes(meta.endMin) : 'Free',
      fixed_hours: Number((meta.fixedMin / 60).toFixed(1)),
      gap_hours: gapHours,
      scheduled_goal_hours: goalHours,
      day_load: meta.load,
      burnout_risk: meta.burnout,
      energy_score: meta.energy,
      blocks,
      alerts,
    };
  });

  const lightDays = days.filter((d) => d.day_load === 'light').map((d) => d.day);
  const heavyDays = days.filter((d) => d.day_load === 'heavy').map((d) => d.day);
  const reclaimedHours = Number((reclaimedGapMin / 60).toFixed(1));

  return {
    days,
    goal_progress: {
      gym_scheduled: gymScheduled,
      gym_target: goals.gym_per_week,
      sports_scheduled: sportsScheduled,
      sports_target: goals.sports_per_week,
      study_hours_scheduled: Number((studyScheduledMin / 60).toFixed(1)),
      study_hours_target: goals.study_hours_per_week,
      reclaimed_gap_hours: reclaimedHours,
      total_room_changes: totalRoomChanges,
    },
    coach_note: `Balanced ${lightDays.join(', ') || 'lighter days'} for full Gym, Sports & Study blocks, while protecting ${heavyDays.join(', ') || 'busy days'} from burnout. Reclaimed ${reclaimedHours} hrs of irregular gaps automatically.`,
    engine: 'smart-deterministic-engine',
    changes,
  };
}

export function localChaosReplan({ slots, goals, energyDays, eventType, day, slotId, extendTo = '18:00' }) {
  const before = localBuildPlan(slots, goals, energyDays);
  const updatedSlots = slots.map((s) => ({ ...s }));
  const updatedEnergy = [...energyDays];
  const changes = [];

  if (eventType === 'cancel_slot') {
    const target = updatedSlots.find((s) => s.id === slotId) || updatedSlots.find((s) => s.day === day && !s.cancelled);
    if (target) {
      target.cancelled = true;
      changes.push({
        day: target.day,
        action: `Cancelled "${target.title}" (${format12h(target.start)}–${format12h(target.end)})`,
        impact: 'Opened a fresh adaptive block and reduced daily fatigue.',
      });
    }
  } else if (eventType === 'extend_day') {
    updatedSlots.push({
      id: `chaos-ext-${day.toLowerCase()}-${updatedSlots.length + 1}`,
      day,
      title: 'Extended Lab / Overtime',
      start: '16:00',
      end: extendTo,
      room: 'Lab 301',
      kind: 'lab',
      confidence: 1,
      cancelled: false,
    });
    changes.push({
      day,
      action: `Extended ${day} to ${format12h(extendTo)}`,
      impact: 'Switched day to Heavy load, capped fitness, shifted extra study to light days.',
    });
  } else if (eventType === 'toggle_low_energy') {
    const idx = updatedEnergy.indexOf(day);
    if (idx >= 0) {
      updatedEnergy.splice(idx, 1);
      changes.push({
        day,
        action: `Restored normal energy on ${day}`,
        impact: 'Deep study and full workout slots restored.',
      });
    } else {
      updatedEnergy.push(day);
      changes.push({
        day,
        action: `Enabled Low-Energy Recovery on ${day}`,
        impact: 'Converted long gaps into rest & shifted intense sessions to fresher days.',
      });
    }
  } else if (eventType === 'add_urgent_meeting') {
    updatedSlots.push({
      id: `chaos-mtg-${day.toLowerCase()}-${updatedSlots.length + 1}`,
      day,
      title: 'Urgent Team Sync',
      start: '15:00',
      end: '16:00',
      room: 'Room 101 / Meet',
      kind: 'meeting',
      confidence: 1,
      cancelled: false,
    });
    changes.push({
      day,
      action: `Inserted Urgent Sync on ${day} (3:00–4:00 PM)`,
      impact: 'Re-timed gaps and pushed evening routine cleanly.',
    });
  }

  const after = localBuildPlan(updatedSlots, goals, updatedEnergy, changes);
  const sigSet = (d) => new Set(d.blocks.map((b) => `${b.title}|${b.start}|${b.end}`));
  const beforeMap = Object.fromEntries(before.days.map((d) => [d.day, sigSet(d)]));

  for (const d of after.days) {
    if (d.day === day) {
      d.blocks.forEach((b) => {
        if (!beforeMap[day].has(`${b.title}|${b.start}|${b.end}`) && b.source !== 'fixed') {
          b.source = 'chaos_replan';
        }
      });
    } else {
      const aSet = sigSet(d);
      const bSet = beforeMap[d.day];
      const changed = aSet.size !== bSet.size || [...aSet].some((x) => !bSet.has(x));
      if (changed) {
        changes.push({
          day: d.day,
          action: 'Auto-rebalanced weekly goals',
          impact: 'Absorbed shifted Study / Gym / Sports sessions seamlessly.',
        });
      }
    }
  }

  after.changes = changes;
  return { slots: updatedSlots, energy_days: updatedEnergy, plan: after };
}

export function applyAiActions(actions, state) {
  let nextSlots = state.slots.map((s) => ({ ...s }));
  let nextGoals = { ...state.goals };
  let nextEnergy = [...state.energyDays];
  let nextCustom = [...(state.customBlocks || [])];
  const applied = [];
  let focusDay = null;

  for (const act of actions || []) {
    if (!act || !act.type) continue;

    if (act.type === 'clear_custom_blocks') {
      const cat = act.category;
      const beforeLen = nextCustom.length;
      nextCustom = cat ? nextCustom.filter((cb) => cb.category !== cat) : [];
      if (nextCustom.length < beforeLen) {
        applied.push(cat ? `Cleared old custom ${cat} blocks` : 'Cleared custom AI blocks');
      }
    } else if (act.type === 'update_goals') {
      const updates = [];
      if (typeof act.gym_per_week === 'number') {
        nextGoals.gym_per_week = Math.max(0, Math.min(6, Math.round(act.gym_per_week)));
        updates.push(`gym ${nextGoals.gym_per_week} days/wk`);
      }
      if (typeof act.sports_per_week === 'number') {
        nextGoals.sports_per_week = Math.max(0, Math.min(5, Math.round(act.sports_per_week)));
        updates.push(`sports ${nextGoals.sports_per_week} days/wk`);
      }
      if (typeof act.study_hours_per_week === 'number') {
        nextGoals.study_hours_per_week = Math.max(0, Math.min(30, Math.round(act.study_hours_per_week)));
        updates.push(`study ${nextGoals.study_hours_per_week} hrs/wk`);
      }
      if (typeof act.gym_duration_min === 'number') {
        nextGoals.gym_duration_min = Math.max(15, Math.min(120, Math.round(act.gym_duration_min)));
        updates.push(`gym ${nextGoals.gym_duration_min} min`);
      }
      if (typeof act.sports_duration_min === 'number') {
        nextGoals.sports_duration_min = Math.max(20, Math.min(150, Math.round(act.sports_duration_min)));
        updates.push(`sports ${nextGoals.sports_duration_min} min`);
      }
      if (['evening', 'morning', 'flexible'].includes(act.preferred_workout_window)) {
        nextGoals.preferred_workout_window = act.preferred_workout_window;
        updates.push(`window: ${act.preferred_workout_window}`);
      }
      if (typeof act.gym_after_time === 'string' && /^\d{2}:\d{2}$/.test(act.gym_after_time)) {
        nextGoals.gym_after_time = act.gym_after_time;
        updates.push(`gym after ${format12h(act.gym_after_time)}`);
      }
      if (updates.length) applied.push(`Updated goals (${updates.join(', ')})`);
    } else if (act.type === 'add_custom_block') {
      const targetDays = Array.isArray(act.days) && act.days.length
        ? act.days.filter((d) => DAY_ORDER.includes(d))
        : (act.day && DAY_ORDER.includes(act.day) ? [act.day] : []);
      const start = /^\d{2}:\d{2}$/.test(act.start || '') ? act.start : '18:00';
      const end = /^\d{2}:\d{2}$/.test(act.end || '') ? act.end : fromMinutes(toMinutes(start) + 30);
      const category = ['gym', 'sports', 'study', 'coding', 'revision', 'break'].includes(act.category) ? act.category : 'gym';
      const title = act.title || `${category[0].toUpperCase()}${category.slice(1)} (${Math.max(15, toMinutes(end) - toMinutes(start))} min)`;
      const room = act.room || (category === 'gym' ? 'Fitness Center' : category === 'sports' ? 'Sports Ground / Court' : 'Study Desk');

      if (targetDays.length && toMinutes(end) > toMinutes(start)) {
        for (const d of targetDays) {
          nextCustom.push({
            id: `ai-${category}-${d}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            day: d,
            title,
            start,
            end,
            room,
            category,
            reason: `Scheduled by SchedSync AI (${format12h(start)}–${format12h(end)}).`,
          });
        }
        if (!focusDay) focusDay = targetDays[0];
        applied.push(`Scheduled "${title}" on ${targetDays.join(', ')} (${format12h(start)}–${format12h(end)})`);
      }
    } else if (act.type === 'set_low_energy') {
      const targetDays = Array.isArray(act.days) && act.days.length
        ? act.days.filter((d) => DAY_ORDER.includes(d))
        : (act.day && DAY_ORDER.includes(act.day) ? [act.day] : []);
      const enable = act.enabled !== false;
      for (const d of targetDays) {
        if (enable && !nextEnergy.includes(d)) nextEnergy.push(d);
        if (!enable) nextEnergy = nextEnergy.filter((x) => x !== d);
      }
      if (targetDays.length) {
        if (!focusDay) focusDay = targetDays[0];
        applied.push(`${enable ? 'Enabled' : 'Disabled'} Low-Energy Recovery on ${targetDays.join(', ')}`);
      }
    } else if (act.type === 'cancel_matching') {
      const kw = (act.keyword || '').toLowerCase().trim();
      const targetDay = act.day && DAY_ORDER.includes(act.day) ? act.day : null;
      let count = 0;
      nextSlots = nextSlots.map((s) => {
        if (s.cancelled) return s;
        if (targetDay && s.day !== targetDay) return s;
        if (kw && !s.title.toLowerCase().includes(kw) && !s.room.toLowerCase().includes(kw)) return s;
        if (!kw && !targetDay) return s;
        if (!kw && count >= 1) return s;
        count += 1;
        if (!focusDay) focusDay = s.day;
        return { ...s, cancelled: true };
      });
      if (count > 0) applied.push(`Cancelled ${count} matching session(s)${targetDay ? ` on ${targetDay}` : ''}`);
    }
  }

  return {
    slots: nextSlots,
    goals: nextGoals,
    energyDays: nextEnergy,
    customBlocks: nextCustom,
    applied,
    focusDay,
  };
}

export function localParseAiCommand(rawPrompt, { slots, goals, energyDays, plan }) {
  const text = (rawPrompt || '').trim();
  const low = text.toLowerCase();
  const actions = [];

  // 1) Detect explicit days mentioned
  const dayRegexMap = [
    ['Mon', /\b(mon|monday|somvar)\b/i],
    ['Tue', /\b(tue|tues|tuesday|mangalvar)\b/i],
    ['Wed', /\b(wed|wednesday|budhvar)\b/i],
    ['Thu', /\b(thu|thur|thurs|thursday|guruvar)\b/i],
    ['Fri', /\b(fri|friday|shukravar)\b/i],
    ['Sat', /\b(sat|saturday|shanivar)\b/i],
  ];
  let matchedDays = dayRegexMap.filter(([, re]) => re.test(low)).map(([d]) => d);

  const wantsFreeOrLight = /(free day|light day|khali din|halke din|early day|kam class|free days|light days)/i.test(low);
  const wantsHeavy = /(heavy day|busy day|late day)/i.test(low);

  if (matchedDays.length === 0 && wantsFreeOrLight) {
    const light = (plan?.days || []).filter((d) => d.day_load === 'light').map((d) => d.day);
    matchedDays = light.length ? light : ['Tue', 'Thu', 'Sat'];
  } else if (matchedDays.length === 0 && wantsHeavy) {
    const heavy = (plan?.days || []).filter((d) => d.day_load === 'heavy').map((d) => d.day);
    matchedDays = heavy.length ? heavy : ['Mon', 'Wed'];
  }

  // 2) Detect duration in minutes (English + Hinglish!)
  let durationMin = null;
  const minMatch = low.match(/(\d{1,3})\s*(?:min|mins|minute|minutes|m)\b/);
  const hrMatch = low.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours|ghanta|ghante)\b/);
  if (minMatch) durationMin = Math.max(15, Math.min(180, parseInt(minMatch[1], 10)));
  else if (/aadha\s*ghanta|half\s*(?:an\s*)?hour/.test(low)) durationMin = 30;
  else if (/ek\s*ghanta/.test(low)) durationMin = 60;
  else if (hrMatch) durationMin = Math.max(15, Math.min(180, Math.round(parseFloat(hrMatch[1]) * 60)));

  // 3) Detect start time (e.g. "6pm ke bad", "after 6pm", "at 7:30 pm", "subah 7 baje")
  let startHHMM = null;
  const afterMatch = low.match(/(?:after|ke\s*bad|ke\s*baad|at|from|pe|par)\s*(\d{1,2}(?::\d{2})?)\s*(am|pm|baje)?/i);
  const beforeTimeMatch = low.match(/(\d{1,2}(?::\d{2})?)\s*(am|pm|baje)\s*(?:ke\s*bad|ke\s*baad|after|se|onwards|tak)/i);
  const bareAmPm = low.match(/\b(\d{1,2}(?::\d{2})?)\s*(am|pm)\b/i);
  const tMatch = beforeTimeMatch || afterMatch || bareAmPm;

  if (tMatch) {
    const token = tMatch[1];
    const mer = (tMatch[2] || '').toLowerCase();
    if (mer === 'baje') {
      const h = parseInt(token, 10);
      startHHMM = `${String(h >= 1 && h <= 11 && /(shaam|evening|night|raat)/.test(low) ? h + 12 : h).padStart(2, '0')}:00`;
    } else {
      startHHMM = normalizeTimeToken(`${token}${mer}`);
    }
  } else if (/(subah|morning)/.test(low)) {
    startHHMM = '07:00';
  } else if (/(shaam|evening)/.test(low)) {
    startHHMM = '18:00';
  }

  // 4) Reset / clear command
  if (/(clear|reset|hata do)\s*(?:all\s*)?(?:custom|ai)/i.test(low)) {
    actions.push({ type: 'clear_custom_blocks' });
    return {
      reply: 'Custom AI blocks hata diye — timeline wapas auto-balanced schedule par hai!',
      actions,
      engine: 'smart-prompt-engine',
    };
  }

  // 5) Low energy / recovery intent
  if (/(low energy|tired|thak|recovery|rest day|aram)/i.test(low)) {
    const days = matchedDays.length ? matchedDays : ['Wed'];
    actions.push({ type: 'set_low_energy', days, enabled: !/(remove|disable|normal|off)/i.test(low) });
  }

  // 6) Cancel intent
  if (/(cancel|hata|drop|nahi hai|no class|skip)/i.test(low) && !/(custom|ai)/i.test(low)) {
    const knownKeywords = [
      'technical', 'communication', 'networks', 'discrete', 'software', 'project',
      'data structures', 'operating', 'cloud', 'algorithms', 'workshop',
      'seminar', 'lab', 'lecture', 'tutorial', 'meeting', 'sync', 'dbms', 'os', 'math', 'ml',
    ];
    const kw = knownKeywords.find((k) => new RegExp(`\\b${k}\\b`, 'i').test(low)) || '';
    if (matchedDays.length) {
      actions.push({ type: 'cancel_matching', day: matchedDays[0], keyword: kw });
    } else if (kw) {
      actions.push({ type: 'cancel_matching', keyword: kw });
    }
  }

  // 7) Gym / Workout scheduling intent
  if (/\b(gym|workout|exercise|fitness|chest|cardio|legs)\b/i.test(low)) {
    const dur = durationMin || goals.gym_duration_min || 30;
    const days = matchedDays.length ? matchedDays : ((plan?.days || []).filter((d) => d.day_load === 'light').map((d) => d.day));
    const finalDays = days.length ? days : ['Tue', 'Thu', 'Sat'];
    const sTime = startHHMM || '18:00';
    const eTime = fromMinutes(toMinutes(sTime) + dur);
    const windowPref = toMinutes(sTime) < 12 * 60 ? 'morning' : 'evening';

    actions.push({ type: 'clear_custom_blocks', category: 'gym' });
    actions.push({
      type: 'update_goals',
      gym_duration_min: dur,
      gym_per_week: finalDays.length,
      preferred_workout_window: windowPref,
      gym_after_time: windowPref === 'evening' ? sTime : undefined,
    });
    actions.push({
      type: 'add_custom_block',
      days: finalDays,
      title: `Gym Workout (${dur} min)`,
      start: sTime,
      end: eTime,
      room: 'Fitness Center',
      category: 'gym',
    });

    return {
      reply: `Done! ${dur} min ka Gym ${format12h(sTime)}–${format12h(eTime)} par ${finalDays.join(', ')} (free/light days) me schedule kar diya hai!`,
      actions,
      engine: 'smart-prompt-engine',
    };
  }

  // 8) Sports scheduling intent
  if (/\b(sports|cricket|football|badminton|running|jog|walk|basketball)\b/i.test(low)) {
    const dur = durationMin || goals.sports_duration_min || 60;
    const days = matchedDays.length ? matchedDays : ((plan?.days || []).filter((d) => d.day_load === 'light').map((d) => d.day)).slice(0, 2);
    const finalDays = days.length ? days : ['Thu', 'Sat'];
    const sTime = startHHMM || '17:30';
    const eTime = fromMinutes(toMinutes(sTime) + dur);

    const sportName = low.includes('cricket') ? 'Cricket'
      : low.includes('football') ? 'Football'
        : low.includes('badminton') ? 'Badminton'
          : low.includes('running') || low.includes('jog') ? 'Running / Cardio'
            : 'Sports Session';

    actions.push({ type: 'clear_custom_blocks', category: 'sports' });
    actions.push({
      type: 'update_goals',
      sports_duration_min: dur,
      sports_per_week: finalDays.length,
    });
    actions.push({
      type: 'add_custom_block',
      days: finalDays,
      title: `${sportName} (${dur} min)`,
      start: sTime,
      end: eTime,
      room: 'Sports Ground / Court',
      category: 'sports',
    });

    return {
      reply: `Done! ${sportName} (${dur} min) ${finalDays.join(', ')} ko ${format12h(sTime)}–${format12h(eTime)} par add kar diya!`,
      actions,
      engine: 'smart-prompt-engine',
    };
  }

  // 9) Study / Coding scheduling intent
  if (/\b(study|padhai|coding|code|dsa|revision|assign|assignment)\b/i.test(low)) {
    const weeklyHrsMatch = low.match(/(\d{1,2})\s*(?:hr|hrs|hour|hours|ghanta|ghante).*(?:week|hafte)?/);
    if (!matchedDays.length && !startHHMM && weeklyHrsMatch) {
      const hrs = Math.max(2, Math.min(24, parseInt(weeklyHrsMatch[1], 10)));
      actions.push({ type: 'update_goals', study_hours_per_week: hrs });
      return {
        reply: `Weekly study target update karke ${hrs} hrs/week kar diya aur timeline rebalance ho gaya!`,
        actions,
        engine: 'smart-prompt-engine',
      };
    }

    const dur = durationMin || 60;
    const days = matchedDays.length ? matchedDays : ['Tue', 'Thu'];
    const sTime = startHHMM || '19:00';
    const eTime = fromMinutes(toMinutes(sTime) + dur);
    const cat = /coding|code|dsa/.test(low) ? 'coding' : 'study';
    const label = cat === 'coding' ? `Coding Practice (${dur} min)` : `Study Session (${dur} min)`;

    actions.push({
      type: 'add_custom_block',
      days,
      title: label,
      start: sTime,
      end: eTime,
      room: cat === 'coding' ? 'CS Study Desk' : 'Study Desk',
      category: cat,
    });

    return {
      reply: `Done! "${label}" ko ${days.join(', ')} (${format12h(sTime)}–${format12h(eTime)}) par schedule kar diya!`,
      actions,
      engine: 'smart-prompt-engine',
    };
  }

  if (actions.length > 0) {
    return {
      reply: 'Done! Tumhare prompt ke hisaab se schedule update kar diya hai.',
      actions,
      engine: 'smart-prompt-engine',
    };
  }

  return {
    reply: 'Thoda clear likho jaise: "Mera 30 min ka gym 6pm ke bad free days me schedule karo", "Cricket add karo Sat morning", ya "Wednesday low energy mark karo".',
    actions: [],
    engine: 'smart-prompt-engine',
  };
}
