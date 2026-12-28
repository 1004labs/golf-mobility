const KEY = "golf-mobility-v1";

export const SESSION_ORDER = ["A", "B", "C"];

export function nextSessionId(lastCompleted) {
  if (!lastCompleted) return "A";
  const index = SESSION_ORDER.indexOf(lastCompleted);
  return SESSION_ORDER[(index + 1) % SESSION_ORDER.length];
}

function emptySession() {
  return { checks: {}, weights: {}, notes: {} };
}

export function defaultState() {
  return {
    selected: "A",
    sessions: { A: emptySession(), B: emptySession(), C: emptySession() },
    lastWeights: {},
    history: [],
    lastCompleted: null,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      sessions: {
        A: { ...emptySession(), ...(parsed.sessions?.A || {}) },
        B: { ...emptySession(), ...(parsed.sessions?.B || {}) },
        C: { ...emptySession(), ...(parsed.sessions?.C || {}) },
      },
      lastWeights: parsed.lastWeights || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function exportState(state) {
  return JSON.stringify(
    {
      app: "golf-mobility",
      version: 1,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2,
  );
}

export function importState(text) {
  const parsed = JSON.parse(text);
  const state = parsed.state || parsed;
  if (!state || typeof state !== "object") {
    throw new Error("Backup file is not a Golf Mobility export.");
  }
  const next = {
    ...defaultState(),
    ...state,
    sessions: {
      A: { ...emptySession(), ...(state.sessions?.A || {}) },
      B: { ...emptySession(), ...(state.sessions?.B || {}) },
      C: { ...emptySession(), ...(state.sessions?.C || {}) },
    },
    history: Array.isArray(state.history) ? state.history : [],
    lastWeights: state.lastWeights || {},
  };
  saveState(next);
  return next;
}

export function weekStart(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? 6 : day - 1;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - diff);
  return copy;
}

export function sessionsThisWeek(history) {
  const start = weekStart().getTime();
  return history.filter((entry) => new Date(entry.completedAt).getTime() >= start).length;
}
