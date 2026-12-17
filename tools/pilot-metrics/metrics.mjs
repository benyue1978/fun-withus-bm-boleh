// Operates on minimized, normalized study observations in restricted memory.
// It never reads files, exports records, or sends data.

const fail = () => { throw new TypeError('INVALID-PILOT-OBSERVATION'); };
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, allowed) => { if (!object(v) || Object.keys(v).some(k => !allowed.includes(k))) fail(); };
const instant = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)) fail();
  const n = Date.parse(value);
  if (!Number.isFinite(n) || new Date(n).toISOString() !== (value.includes('.') ? value : value.replace('Z', '.000Z'))) fail();
  return n;
};
function localDay(ms, zone) {
  if (typeof zone !== 'string' || !zone.length) fail();
  try {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ms);
    const part = type => Number(parts.find(p => p.type === type)?.value);
    return Math.floor(Date.UTC(part('year'), part('month') - 1, part('day')) / 86400000);
  } catch { return fail(); }
}
function ratio(n, d) { return { numerator: n, denominator: d, rate: d ? n / d : null }; }
const allowedActions = ['offered', 'answered', 'deferred', 'skipped', 'unobserved'];

/** coverageThrough means a complete consented observation from firstOpen through that instant. */
export function summarizePilot(rows) {
  if (!Array.isArray(rows)) fail();
  const codes = new Set();
  let lessonN = 0, lessonD = 0, start60 = 0;
  const startSeconds = [];
  let coreN = 0, coreD = 0, activationN = 0, activationD = 0, activationCensored = 0, activationUnavailable = 0;
  let d7N = 0, d7D = 0, d7Censored = 0, d30N = 0, d30D = 0, d30Censored = 0;
  const transfer = { eligible: 0, offered: 0, answered: 0, acceptable: 0, incorrect: 0, deferred: 0, skipped: 0, unobserved: 0 };
  for (const row of rows) {
    keys(row, ['code', 'coreTasks', 'firstLessonObservation', 'firstOpen', 'firstEditionComplete', 'firstStoryOpen', 'activationAt', 'activationZone', 'coverageThrough', 'sessions', 'transfers']);
    if (typeof row.code !== 'string' || !/^study-[a-z0-9-]{1,48}$/.test(row.code) || codes.has(row.code)) fail();
    codes.add(row.code);
    if (row.firstLessonObservation !== null) {
      const o = row.firstLessonObservation;
      keys(o, ['startedAfterSeconds', 'completedIndependently']);
      if (typeof o.completedIndependently !== 'boolean' || (o.startedAfterSeconds !== null
        && (!Number.isFinite(o.startedAfterSeconds) || o.startedAfterSeconds < 0))
        || (o.startedAfterSeconds === null && o.completedIndependently)) fail();
      lessonD++;
      if (o.completedIndependently) lessonN++;
      if (o.startedAfterSeconds !== null) {
        startSeconds.push(o.startedAfterSeconds);
        if (o.startedAfterSeconds <= 60) start60++;
      }
    }
    if (row.coreTasks !== null) {
      if (!Array.isArray(row.coreTasks) || row.coreTasks.length !== 5 || row.coreTasks.some(v => typeof v !== 'boolean')) fail();
      coreD++; if (row.coreTasks.every(Boolean)) coreN++;
    }
    const first = row.firstOpen === null ? null : instant(row.firstOpen);
    const through = row.coverageThrough === null ? null : instant(row.coverageThrough);
    if ((first === null) !== (through === null) || (first !== null && through < first)) fail();
    const complete = row.firstEditionComplete === null ? null : instant(row.firstEditionComplete);
    const story = row.firstStoryOpen === null ? null : instant(row.firstStoryOpen);
    const activated = row.activationAt === null ? null : instant(row.activationAt);
    if (first === null && (complete !== null || story !== null || activated !== null)) fail();
    if ([complete, story, activated].some(t => t !== null && (t < first || t > through))) fail();
    if (activated !== null && (complete === null || story === null || activated !== Math.max(complete, story)
        || activated - first > 86400000)) fail();
    if (complete !== null && story !== null && Math.max(complete, story) - first <= 86400000 && activated === null) fail();
    if (first === null) activationUnavailable++;
    else if (through - first < 86400000) activationCensored++;
    else { activationD++; if (activated !== null) activationN++; }
    if (!Array.isArray(row.sessions) || !Array.isArray(row.transfers)) fail();
    const sessionIds = new Set();
    const sessions = row.sessions.map(s => {
      keys(s, ['id', 'at', 'kind']);
      if (typeof s.id !== 'string' || !/^session-[a-z0-9-]+$/.test(s.id) || sessionIds.has(s.id)
        || !['initial', 'subsequent'].includes(s.kind)) fail();
      sessionIds.add(s.id);
      const at = instant(s.at);
      if (first === null || at < first || at > through) fail();
      return { at, kind: s.kind };
    });
    if (first === null ? sessions.length !== 0
      : sessions.filter(s => s.kind === 'initial' && s.at === first).length !== 1
        || sessions.filter(s => s.kind === 'initial').length !== 1) fail();
    if (activated !== null) {
      if (typeof row.activationZone !== 'string') fail();
      const anchor = localDay(activated, row.activationZone), end = localDay(through, row.activationZone);
      const days = sessions.filter(s => s.kind === 'subsequent' && s.at > activated)
        .map(s => localDay(s.at, row.activationZone) - anchor);
      // The entire final local calendar day must have elapsed.
      if (end >= anchor + 8) { d7D++; if (days.some(d => d >= 2 && d <= 7)) d7N++; } else d7Censored++;
      if (end >= anchor + 31) { d30D++; if (days.includes(30)) d30N++; } else d30Censored++;
    } else if (row.activationZone !== null) fail();
    const prompts = new Set();
    for (const t of row.transfers) {
      keys(t, ['id', 'stage1CorrectAt', 'timezone', 'actionAt', 'action', 'outcome']);
      if (typeof t.id !== 'string' || !/^opportunity-[a-z0-9-]+$/.test(t.id) || prompts.has(t.id)
        || !allowedActions.includes(t.action)) fail();
      prompts.add(t.id);
      const stage1 = instant(t.stage1CorrectAt), at = instant(t.actionAt);
      if (first === null || stage1 < first || at > through || localDay(at, t.timezone) - localDay(stage1, t.timezone) < 3 || at < stage1) fail();
      if (t.action === 'answered' ? !['acceptable', 'incorrect'].includes(t.outcome) : t.outcome !== undefined) fail();
      transfer.eligible++;
      if (t.action !== 'unobserved') transfer.offered++;
      if (t.action === 'answered') { transfer.answered++; transfer[t.outcome]++; }
      else if (t.action !== 'offered') transfer[t.action]++;
    }
  }
  // Counts only. Pseudonyms and timestamps never appear in the result.
  startSeconds.sort((a, b) => a - b);
  const middle = Math.floor(startSeconds.length / 2);
  const median = startSeconds.length === 0 ? null : startSeconds.length % 2
    ? startSeconds[middle] : (startSeconds[middle - 1] + startSeconds[middle]) / 2;
  return { participants: rows.length, firstLesson: {
    independentCompletion: ratio(lessonN, lessonD), startWithin60Seconds: ratio(start60, lessonD),
    started: startSeconds.length, medianSecondsToStart: median, missing: rows.length - lessonD,
  }, core: { ...ratio(coreN, coreD), missing: rows.length - coreD },
    activation: { ...ratio(activationN, activationD), censored: activationCensored, unavailable: activationUnavailable },
    d7: { ...ratio(d7N, d7D), censored: d7Censored },
    d30: { ...ratio(d30N, d30D), censored: d30Censored },
    transfer: { ...transfer, accuracy: ratio(transfer.acceptable, transfer.answered) } };
}
