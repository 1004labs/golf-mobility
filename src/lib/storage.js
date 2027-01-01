import { reconstructHistoryItems } from "../data/catalog.js";
import { normalizeRating } from "./ratings.js";

const KEY = "golf-mobility-v1";

export const SESSION_ORDER = ["A", "B", "C"];
export const SCHEMA_VERSION = 2;

export function nextSessionId(lastCompleted) {
  if (!lastCompleted) return "A";
  const index = SESSION_ORDER.indexOf(lastCompleted);
  return SESSION_ORDER[(index + 1) % SESSION_ORDER.length];
}

function emptySession() {
  return { checks: {}, weights: {}, notes: {}, ratings: {}, swaps: {} };
}

export function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    selected: "A",
    sessions: { A: emptySession(), B: emptySession(), C: emptySession() },
    lastWeights: {},
    history: [],
    lastCompleted: null,
    defaultSwaps: {},
  };
}

function migrateRatings(ratings) {
  if (!ratings || typeof ratings !== "object") return {};
  const next = {};
  for (const [id, rating] of Object.entries(ratings)) {
    const clean = normalizeRating(rating);
    if (clean) next[id] = clean;
  }
  return next;
}

function migrateSession(session) {
  const base = emptySession();
  if (!session || typeof session !== "object") return base;
  return {
    checks: session.checks && typeof session.checks === "object" ? session.checks : {},
    weights: session.weights && typeof session.weights === "object" ? session.weights : {},
    notes: session.notes && typeof session.notes === "object" ? session.notes : {},
    ratings: migrateRatings(session.ratings),
    swaps: session.swaps && typeof session.swaps === "object" ? session.swaps : {},
  };
}

function migrateHistoryEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const next = {
    ...entry,
    weights: entry.weights && typeof entry.weights === "object" ? entry.weights : {},
    notes: entry.notes && typeof entry.notes === "object" ? entry.notes : {},
    ratings: migrateRatings(entry.ratings),
    performed: entry.performed && typeof entry.performed === "object" ? entry.performed : {},
  };
  next.items = reconstructHistoryItems(next);
  return next;
}

export function migrateState(parsed) {
  const base = defaultState();
  if (!parsed || typeof parsed !== "object") return base;
  const history = Array.isArray(parsed.history)
    ? parsed.history.map(migrateHistoryEntry).filter(Boolean)
    : [];
  return {
    ...base,
    ...parsed,
    schemaVersion: SCHEMA_VERSION,
    selected: SESSION_ORDER.includes(parsed.selected) ? parsed.selected : "A",
    sessions: {
      A: migrateSession(parsed.sessions?.A),
      B: migrateSession(parsed.sessions?.B),
      C: migrateSession(parsed.sessions?.C),
    },
    lastWeights: parsed.lastWeights && typeof parsed.lastWeights === "object" ? parsed.lastWeights : {},
    history,
    lastCompleted: SESSION_ORDER.includes(parsed.lastCompleted) ? parsed.lastCompleted : null,
    defaultSwaps:
      parsed.defaultSwaps && typeof parsed.defaultSwaps === "object" ? parsed.defaultSwaps : {},
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return migrateState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(migrateState(state)));
}

export function exportState(state) {
  return JSON.stringify(
    {
      app: "golf-mobility",
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      state: migrateState(state),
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
  if (parsed.app && parsed.app !== "golf-mobility") {
    throw new Error("Backup file is not a Golf Mobility export.");
  }
  const next = migrateState(state);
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

export function exerciseHistory(history, exerciseId) {
  const rows = [];
  for (const entry of history) {
    const items = reconstructHistoryItems(entry);
    for (const item of items) {
      if (item.exerciseId === exerciseId) {
        rows.push({
          historyId: entry.id,
          sessionId: entry.sessionId,
          title: entry.title,
          completedAt: entry.completedAt,
          ...item,
          rating: normalizeRating(entry.ratings?.[exerciseId] || item.rating),
        });
      }
    }
  }
  return rows;
}

export function lastDone(history, exerciseId) {
  return exerciseHistory(history, exerciseId)[0] || null;
}
