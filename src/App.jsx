import { useEffect, useMemo, useRef, useState } from "react";
import ExerciseDetail from "./components/ExerciseDetail.jsx";
import ExercisesTab from "./components/ExercisesTab.jsx";
import RatingControl from "./components/RatingControl.jsx";
import SwapSheet from "./components/SwapSheet.jsx";
import {
  exercises,
  performedId,
  reconstructHistoryItems,
  sessionSlots,
} from "./data/catalog.js";
import { cooldownDrills, sessions, warmupDrills } from "./data/library.js";
import { ratingSummary, ratingTone } from "./lib/ratings.js";
import {
  exportState,
  importState,
  loadState,
  nextSessionId,
  saveState,
  sessionsThisWeek,
} from "./lib/storage.js";

const TABS = [
  { id: "workout", label: "Workout" },
  { id: "exercises", label: "Moves" },
  { id: "history", label: "History" },
  { id: "guide", label: "Guide" },
];

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function CheckButton({ checked, label, onToggle }) {
  return (
    <button
      type="button"
      className={`check ${checked ? "is-on" : ""}`}
      aria-pressed={checked}
      aria-label={label}
      onClick={onToggle}
    >
      <span aria-hidden="true">{checked ? "✓" : ""}</span>
    </button>
  );
}

function slotStarted(sessionState, slot) {
  if (slot.kind === "lift") {
    return Array.from({ length: slot.sets }, (_, index) => sessionState.checks[`set:${slot.slotId}:${index + 1}`]).some(Boolean);
  }
  return !!sessionState.checks[slot.checkId];
}

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [tab, setTab] = useState("workout");
  const [detailId, setDetailId] = useState(null);
  const [libraryId, setLibraryId] = useState(null);
  const [swapSlotId, setSwapSlotId] = useState(null);
  const [swapDefault, setSwapDefault] = useState(false);
  const [openRating, setOpenRating] = useState({});
  const [openHistoryId, setOpenHistoryId] = useState(null);
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [customSeconds, setCustomSeconds] = useState("90");
  const [confirmComplete, setConfirmComplete] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const overlayOpen = Boolean(detailId || swapSlotId || timerOpen || confirmComplete);

  useEffect(() => {
    if (!overlayOpen) return undefined;
    const scrollY = window.scrollY;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [overlayOpen]);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(id);
          setRunning(false);
          if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const sessionId = state.selected;
  const session = sessions[sessionId];
  const sessionState = state.sessions[sessionId];
  const slots = useMemo(() => sessionSlots(sessionId), [sessionId]);
  const checkIds = useMemo(() => {
    const ids = ["cardio"];
    for (const drill of warmupDrills) ids.push(`wu:${drill.exerciseId}`);
    for (const slot of slots) {
      if (slot.kind === "lift") {
        for (let set = 1; set <= slot.sets; set += 1) ids.push(`set:${slot.slotId}:${set}`);
      }
    }
    for (const drill of cooldownDrills) ids.push(`cd:${drill.exerciseId}`);
    ids.push("sauna");
    return ids;
  }, [slots]);
  const doneCount = checkIds.filter((id) => sessionState.checks[id]).length;
  const progress = Math.round((doneCount / checkIds.length) * 100);
  const nextUp = nextSessionId(state.lastCompleted);
  const weekCount = sessionsThisWeek(state.history);
  const detail = detailId ? exercises[detailId] : null;

  function currentId(slotId) {
    return performedId(slotId, sessionState.swaps, state.defaultSwaps);
  }

  function updateSession(patch) {
    setState((current) => ({
      ...current,
      sessions: {
        ...current.sessions,
        [sessionId]: { ...current.sessions[sessionId], ...patch },
      },
    }));
  }

  function toggleCheck(id) {
    updateSession({
      checks: { ...sessionState.checks, [id]: !sessionState.checks[id] },
    });
  }

  function fieldValue(map, slotId, performed) {
    return map[performed] ?? map[slotId] ?? "";
  }

  function setWeight(slotId, value) {
    const performed = currentId(slotId);
    updateSession({
      weights: { ...sessionState.weights, [performed]: value },
    });
    setState((current) => ({
      ...current,
      lastWeights: { ...current.lastWeights, [performed]: value },
    }));
  }

  function setNote(slotId, value) {
    const performed = currentId(slotId);
    updateSession({
      notes: { ...sessionState.notes, [performed]: value },
    });
  }

  function setRating(slotId, rating) {
    const performed = currentId(slotId);
    updateSession({
      ratings: { ...sessionState.ratings, [performed]: rating },
    });
  }

  function applySwap(slotId, nextId) {
    const previous = currentId(slotId);
    const swaps = { ...sessionState.swaps };
    if (nextId === slotId && !state.defaultSwaps[slotId]) {
      delete swaps[slotId];
    } else {
      swaps[slotId] = nextId;
    }
    const weights = { ...sessionState.weights };
    const notes = { ...sessionState.notes };
    const ratings = { ...sessionState.ratings };
    if (previous !== nextId) {
      if (weights[previous] && !weights[nextId]) weights[nextId] = weights[previous];
      if (notes[previous] && !notes[nextId]) notes[nextId] = notes[previous];
      if (ratings[previous] && !ratings[nextId]) ratings[nextId] = ratings[previous];
    }
    setState((current) => {
      const defaultSwaps = { ...current.defaultSwaps };
      if (swapDefault) {
        if (nextId === slotId) delete defaultSwaps[slotId];
        else defaultSwaps[slotId] = nextId;
      }
      return {
        ...current,
        defaultSwaps,
        lastWeights:
          weights[nextId] && !current.lastWeights[nextId]
            ? { ...current.lastWeights, [nextId]: weights[nextId] }
            : current.lastWeights,
        sessions: {
          ...current.sessions,
          [sessionId]: {
            ...current.sessions[sessionId],
            swaps,
            weights,
            notes,
            ratings,
          },
        },
      };
    });
    setSwapSlotId(null);
    setDetailId(nextId);
  }

  function startTimer(seconds) {
    setTimerSeconds(seconds);
    setRemaining(seconds);
    setRunning(true);
    setTimerOpen(true);
  }

  function completeSession() {
    const items = slots.map((slot) => {
      const exerciseId = currentId(slot.slotId);
      return {
        slotId: slot.slotId,
        exerciseId,
        name: exercises[exerciseId]?.name || exerciseId,
        kind: slot.kind,
        weight: fieldValue(sessionState.weights, slot.slotId, exerciseId),
        notes: fieldValue(sessionState.notes, slot.slotId, exerciseId),
        rating: sessionState.ratings[exerciseId] || sessionState.ratings[slot.slotId] || null,
        swapped: exerciseId !== slot.slotId,
        setsDone:
          slot.kind === "lift"
            ? Array.from({ length: slot.sets }, (_, index) => sessionState.checks[`set:${slot.slotId}:${index + 1}`]).filter(Boolean).length
            : sessionState.checks[slot.checkId]
              ? 1
              : 0,
        sets: slot.sets || 1,
      };
    });
    const weights = {};
    const notes = {};
    const ratings = {};
    const performed = {};
    for (const item of items) {
      performed[item.slotId] = item.exerciseId;
      if (item.weight) weights[item.exerciseId] = item.weight;
      if (item.notes) notes[item.exerciseId] = item.notes;
      if (item.rating) ratings[item.exerciseId] = item.rating;
    }
    const entry = {
      id: `${Date.now()}`,
      sessionId,
      title: session.title,
      completedAt: new Date().toISOString(),
      doneCount,
      totalCount: checkIds.length,
      weights,
      notes,
      ratings,
      performed,
      items,
    };
    setState((current) => ({
      ...current,
      lastCompleted: sessionId,
      selected: nextSessionId(sessionId),
      history: [entry, ...current.history].slice(0, 80),
      sessions: {
        ...current.sessions,
        [sessionId]: { checks: {}, weights: {}, notes: {}, ratings: {}, swaps: {} },
      },
    }));
    setConfirmComplete(false);
    setOpenRating({});
    setTab("history");
    setOpenHistoryId(entry.id);
  }

  function updateHistoryRating(historyId, exerciseId, rating) {
    setState((current) => ({
      ...current,
      history: current.history.map((entry) => {
        if (entry.id !== historyId) return entry;
        const ratings = { ...entry.ratings, [exerciseId]: rating };
        const items = reconstructHistoryItems(entry).map((item) =>
          item.exerciseId === exerciseId ? { ...item, rating } : item,
        );
        return { ...entry, ratings, items };
      }),
    }));
  }

  function downloadBackup() {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `golf-mobility-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function onImportFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setState(importState(text));
    } catch (error) {
      window.alert(error.message || "Could not import that backup.");
    }
    event.target.value = "";
  }

  function renderRating(slot) {
    const performed = currentId(slot.slotId);
    const rating = sessionState.ratings[performed] || sessionState.ratings[slot.slotId];
    const started = slotStarted(sessionState, slot);
    const open = openRating[slot.slotId] || !!rating || started;
    return (
      <div className="rate-block">
        <button
          type="button"
          className="text-btn"
          onClick={() => setOpenRating((current) => ({ ...current, [slot.slotId]: !open }))}
        >
          {rating ? ratingSummary(rating) || "Edit rating" : "Rate this move"}
        </button>
        {open ? (
          <RatingControl
            compact
            value={rating}
            onChange={(next) => setRating(slot.slotId, next)}
          />
        ) : null}
      </div>
    );
  }

  function SlotActions({ slotId }) {
    const performed = currentId(slotId);
    return (
      <div className="slot-actions">
        {performed !== slotId ? <em className="swap-flag">Swapped</em> : null}
        {state.defaultSwaps[slotId] ? <em className="swap-flag">Default</em> : null}
        <button
          type="button"
          className="swap-btn"
          onClick={() => {
            setSwapDefault(!!state.defaultSwaps[slotId]);
            setSwapSlotId(slotId);
          }}
        >
          Swap
        </button>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="top">
        <div>
          <p className="eyebrow">Country club · 45 min + sauna</p>
          <h1>Golf Mobility</h1>
        </div>
        <div className="top-actions">
          <button type="button" className="timer-chip" onClick={() => setTimerOpen(true)}>
            {running || remaining > 0 ? `${remaining}s` : "Timer"}
          </button>
          <div className="next-chip">
            <span>Next up</span>
            <strong>Session {nextUp}</strong>
          </div>
        </div>
      </header>

      {tab === "workout" ? (
        <main className="main">
          <section className="safety-banner">
            <strong>Warm first, never force a stretch.</strong>
            <p>Ten minutes of easy cardio before mobility. Mild tension is fine. Sharp pulling or neck strain means back off. Keep shoulders down on every row and press.</p>
          </section>

          <div className="session-switch" role="tablist" aria-label="Session">
            {["A", "B", "C"].map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={sessionId === id}
                className={sessionId === id ? "is-active" : ""}
                onClick={() => setState((current) => ({ ...current, selected: id }))}
              >
                Session {id}
                {nextUp === id ? <em>Next</em> : null}
              </button>
            ))}
          </div>

          <section className="progress-card">
            <div className="progress-meta">
              <div>
                <p className="eyebrow">Session {sessionId}</p>
                <h2>{session.title}</h2>
              </div>
              <strong>
                {doneCount}/{checkIds.length}
              </strong>
            </div>
            <div className="bar" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="muted">This week: {weekCount} of 2–3 sessions</p>
          </section>

          <FlowBlock
            time="0–10 min"
            title="Warm-up cardio"
            copy="Incline treadmill walk, Precor elliptical, or recumbent bike. Easy to moderate, until you are warm."
          >
            <DrillRow
              checked={!!sessionState.checks.cardio}
              title={exercises[currentId("cardio-warmup")].name}
              detail="10 min · easy to moderate"
              onToggle={() => toggleCheck("cardio")}
              onOpen={() => setDetailId(currentId("cardio-warmup"))}
              actions={<SlotActions slotId="cardio-warmup" />}
            />
            {renderRating(slots[0])}
          </FlowBlock>

          <FlowBlock
            time="10–15 min"
            title="Dynamic mobility & activation"
            copy="Move smoothly in a comfortable range after you are warm."
          >
            {warmupDrills.map((drill) => {
              const slot = slots.find((item) => item.slotId === drill.exerciseId);
              const performed = currentId(drill.exerciseId);
              return (
                <div key={drill.exerciseId} className="slot-stack">
                  <DrillRow
                    checked={!!sessionState.checks[`wu:${drill.exerciseId}`]}
                    title={exercises[performed].name}
                    detail={drill.detail}
                    onToggle={() => toggleCheck(`wu:${drill.exerciseId}`)}
                    onOpen={() => setDetailId(performed)}
                    actions={<SlotActions slotId={drill.exerciseId} />}
                  />
                  {renderRating(slot)}
                </div>
              );
            })}
          </FlowBlock>

          <FlowBlock
            time="15–40 min"
            title="Strength & golf power"
            copy="Pair the work in supersets. Rest 45–60 seconds so the session finishes on time."
          >
            {session.supersets.map((superset) => (
              <div key={superset.id} className="superset">
                <p className="superset-label">Superset {superset.id}</p>
                {superset.items.map((item, index) => {
                  const slot = slots.find((entry) => entry.slotId === item.exerciseId);
                  const performed = currentId(item.exerciseId);
                  const exercise = exercises[performed];
                  const storedWeight = fieldValue(sessionState.weights, item.exerciseId, performed);
                  const weightValue = storedWeight !== "" ? storedWeight : state.lastWeights[performed] || "";
                  return (
                    <article key={item.exerciseId} className="lift">
                      <div className="lift-head">
                        <button type="button" className="lift-title" onClick={() => setDetailId(performed)}>
                          <span>
                            {superset.id}
                            {index === 0 ? "A" : "B"}
                          </span>
                          <strong>{exercise.name}</strong>
                          <em>
                            {item.sets} × {item.reps}
                          </em>
                        </button>
                        <SlotActions slotId={item.exerciseId} />
                      </div>
                      {performed !== item.exerciseId ? (
                        <p className="muted">Instead of {exercises[item.exerciseId].name}</p>
                      ) : null}
                      <p className="cue">{performed === item.exerciseId ? item.cue : exercise.steps[0]}</p>
                      <div className="sets">
                        {Array.from({ length: item.sets }, (_, setIndex) => {
                          const setNumber = setIndex + 1;
                          const key = `set:${item.exerciseId}:${setNumber}`;
                          return (
                            <button
                              key={key}
                              type="button"
                              className={`set-btn ${sessionState.checks[key] ? "is-on" : ""}`}
                              aria-pressed={!!sessionState.checks[key]}
                              onClick={() => toggleCheck(key)}
                            >
                              Set {setNumber}
                            </button>
                          );
                        })}
                      </div>
                      <div className="fields">
                        <label>
                          Weight
                          <input
                            inputMode="decimal"
                            placeholder={state.lastWeights[performed] || "lb or kg"}
                            value={weightValue}
                            onChange={(event) => setWeight(item.exerciseId, event.target.value)}
                          />
                        </label>
                        <label>
                          Notes
                          <input
                            placeholder="Optional"
                            value={fieldValue(sessionState.notes, item.exerciseId, performed)}
                            onChange={(event) => setNote(item.exerciseId, event.target.value)}
                          />
                        </label>
                      </div>
                      {renderRating(slot)}
                    </article>
                  );
                })}
              </div>
            ))}
          </FlowBlock>

          <FlowBlock
            time="40–45 min"
            title="Warm cool-down"
            copy="Stay warm. Hold each stretch only to mild tension."
          >
            {cooldownDrills.map((drill) => {
              const slot = slots.find((item) => item.slotId === drill.exerciseId);
              const performed = currentId(drill.exerciseId);
              return (
                <div key={drill.exerciseId} className="slot-stack">
                  <DrillRow
                    checked={!!sessionState.checks[`cd:${drill.exerciseId}`]}
                    title={exercises[performed].name}
                    detail={drill.detail}
                    onToggle={() => toggleCheck(`cd:${drill.exerciseId}`)}
                    onOpen={() => setDetailId(performed)}
                    timed
                    onTimer={() => startTimer(30)}
                    actions={<SlotActions slotId={drill.exerciseId} />}
                  />
                  {renderRating(slot)}
                </div>
              );
            })}
          </FlowBlock>

          <FlowBlock time="45–75 min" title="Sauna + hydrate" copy="About 30 minutes, then water and electrolytes.">
            <DrillRow
              checked={!!sessionState.checks.sauna}
              title="Sauna + hydrate"
              detail="~30 min"
              onToggle={() => toggleCheck("sauna")}
              onOpen={() => setDetailId("sauna")}
            />
          </FlowBlock>

          <button type="button" className="complete" onClick={() => setConfirmComplete(true)}>
            Complete session
          </button>
        </main>
      ) : null}

      {tab === "exercises" ? (
        <ExercisesTab history={state.history} selectedId={libraryId} onSelect={setLibraryId} />
      ) : null}

      {tab === "history" ? (
        <main className="main">
          <section className="progress-card">
            <p className="eyebrow">Weekly target</p>
            <h2>
              {weekCount} session{weekCount === 1 ? "" : "s"} this week
            </h2>
            <p className="muted">Aim for 2–3 early-morning visits. Open a session to add or edit ratings if you are sore the next day.</p>
          </section>
          {state.history.length === 0 ? (
            <p className="empty">No completed sessions yet. Finish a workout and tap Complete session.</p>
          ) : (
            <ul className="history-list">
              {state.history.map((entry) => {
                const items = reconstructHistoryItems(entry);
                const open = openHistoryId === entry.id;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className="history-toggle"
                      onClick={() => setOpenHistoryId(open ? null : entry.id)}
                    >
                      <div>
                        <strong>
                          Session {entry.sessionId} · {entry.title}
                        </strong>
                        <p>{formatDate(entry.completedAt)}</p>
                        <p className="muted">
                          {entry.doneCount}/{entry.totalCount} checks
                        </p>
                      </div>
                      <span>{open ? "Hide" : "Review"}</span>
                    </button>
                    {open ? (
                      <ul className="history-items">
                        {items.map((item) => (
                          <li key={`${entry.id}-${item.slotId}`}>
                            <button type="button" className="history-exercise" onClick={() => setDetailId(item.exerciseId)}>
                              <strong>{item.name || exercises[item.exerciseId]?.name || item.exerciseId}</strong>
                              <span>
                                {item.swapped ? "Swapped in · " : ""}
                                {item.weight ? `${item.weight} · ` : ""}
                                {item.notes || "No session note"}
                              </span>
                              {ratingSummary(entry.ratings?.[item.exerciseId] || item.rating) ? (
                                <span className={ratingTone(entry.ratings?.[item.exerciseId] || item.rating)}>
                                  {ratingSummary(entry.ratings?.[item.exerciseId] || item.rating)}
                                </span>
                              ) : (
                                <span className="muted">No rating yet</span>
                              )}
                            </button>
                            <RatingControl
                              compact
                              value={entry.ratings?.[item.exerciseId] || item.rating}
                              onChange={(rating) => updateHistoryRating(entry.id, item.exerciseId, rating)}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : Object.keys(entry.weights || {}).length > 0 ? (
                      <ul className="weight-log">
                        {Object.entries(entry.weights)
                          .filter(([, value]) => value)
                          .map(([id, value]) => (
                            <li key={id}>
                              {exercises[id]?.name || id}: {value}
                              {entry.notes?.[id] ? ` · ${entry.notes[id]}` : ""}
                            </li>
                          ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </main>
      ) : null}

      {tab === "guide" ? (
        <main className="main">
          <section className="guide-card">
            <p className="eyebrow">Safety</p>
            <h2>Warm first, never force a stretch</h2>
            <p>Skip static stretching while cold. Raise body temperature with 10 minutes of cardio first, then move smoothly within a comfortable range. Mild tension is fine. Sharp pulling or neck strain means back off. Keep shoulders down and away from the ears on every row and press to protect the cervical spine.</p>
          </section>
          <section className="guide-card">
            <p className="eyebrow">Ratings</p>
            <h2>Feel and help, two quick taps</h2>
            <p>After a movement, mark Feel as Pain, Sore, Fine, or Good, and Help as Low, OK, or High. Add a short note if something felt off. You can change the rating later from History if you are sore the next day.</p>
          </section>
          <section className="guide-card">
            <p className="eyebrow">Schedule</p>
            <h2>Rotate A → B → C</h2>
            <p>Train 2–3 early mornings per week. The visit is 45 minutes of cardio and lifting, then about 30 minutes of sauna and a quick shower. On a 2-day week, take the next session in order. The app marks Next up from the last completed session.</p>
          </section>
          <section className="guide-card">
            <p className="eyebrow">No cable stack</p>
            <h2>Swap when a station is busy or painful</h2>
            <ul>
              <li>Use Swap on any move to pick a similar alternative from the gym floor: dumbbells, kettlebells, TRX, bands, benches, balls, and the Life Fitness machines.</li>
              <li>Keep the swap for this visit only, or tick Make this swap my default going forward.</li>
              <li>History and ratings record the exercise you actually did.</li>
              <li>Optional gym-bag add: one light and one medium 41-inch loop band for face pulls and golf-swing resistance.</li>
            </ul>
          </section>
          <section className="guide-card">
            <p className="eyebrow">Backup</p>
            <h2>Export or restore this phone</h2>
            <p>Checkoffs, weights, ratings, swaps, and history stay on this device. Export a JSON file before clearing the browser, or import a backup to restore it. Older backups still import.</p>
            <div className="backup-row">
              <button type="button" onClick={downloadBackup}>
                Export backup
              </button>
              <button type="button" onClick={() => fileRef.current?.click()}>
                Import backup
              </button>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImportFile} />
            </div>
          </section>
        </main>
      ) : null}

      <nav className="tabs" aria-label="Primary">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "is-active" : ""}
            onClick={() => {
              setTab(item.id);
              if (item.id !== "workout") setDetailId(null);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {timerOpen ? (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Rest timer">
          <div className="sheet-card">
            <div className="sheet-head">
              <h2>Rest timer</h2>
              <button type="button" onClick={() => setTimerOpen(false)}>
                Close
              </button>
            </div>
            <p className="timer-readout">{remaining || timerSeconds}s</p>
            <div className="timer-presets">
              <button type="button" onClick={() => startTimer(30)}>
                30s hold
              </button>
              <button type="button" onClick={() => startTimer(45)}>
                45s
              </button>
              <button type="button" onClick={() => startTimer(60)}>
                60s
              </button>
            </div>
            <label className="custom-timer">
              Custom seconds
              <input
                inputMode="numeric"
                value={customSeconds}
                onChange={(event) => setCustomSeconds(event.target.value)}
              />
            </label>
            <div className="timer-actions">
              <button
                type="button"
                onClick={() => startTimer(Math.max(5, Number(customSeconds) || 45))}
              >
                Start custom
              </button>
              <button type="button" onClick={() => setRunning((value) => !value)} disabled={!remaining}>
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRemaining(0);
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {detail ? (
        <div className="sheet detail-sheet" role="dialog" aria-modal="true" aria-label={detail.name}>
          <div className="sheet-card detail">
            <div className="sheet-head">
              <h2>{detail.name}</h2>
              <button type="button" onClick={() => setDetailId(null)}>
                Close
              </button>
            </div>
            <ExerciseDetail exercise={detail} />
          </div>
        </div>
      ) : null}

      {swapSlotId ? (
        <SwapSheet
          slotId={swapSlotId}
          currentId={currentId(swapSlotId)}
          history={state.history}
          makeDefault={swapDefault}
          onMakeDefault={setSwapDefault}
          onPick={(nextId) => applySwap(swapSlotId, nextId)}
          onClose={() => setSwapSlotId(null)}
        />
      ) : null}

      {confirmComplete ? (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Complete session">
          <div className="sheet-card">
            <h2>Log Session {sessionId}?</h2>
            <p>
              {doneCount} of {checkIds.length} items are checked. Completing saves this visit, including swaps and ratings, and clears the checkboxes for next time. Weights and default swaps stay remembered.
            </p>
            <div className="timer-actions">
              <button type="button" className="complete" onClick={completeSession}>
                Save and reset
              </button>
              <button type="button" onClick={() => setConfirmComplete(false)}>
                Keep working
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FlowBlock({ time, title, copy, children }) {
  return (
    <section className="block">
      <p className="eyebrow">{time}</p>
      <h2>{title}</h2>
      <p className="muted">{copy}</p>
      <div className="stack">{children}</div>
    </section>
  );
}

function DrillRow({ checked, title, detail, onToggle, onOpen, timed, onTimer, actions }) {
  return (
    <div className={`drill ${actions ? "has-actions" : ""}`}>
      <CheckButton checked={checked} label={`Mark ${title} complete`} onToggle={onToggle} />
      <button type="button" className="drill-copy" onClick={onOpen}>
        <strong>{title}</strong>
        <span>{detail}</span>
      </button>
      <div className="drill-side">
        {timed ? (
          <button type="button" className="mini-timer" onClick={onTimer}>
            30s
          </button>
        ) : null}
        {actions}
      </div>
    </div>
  );
}
