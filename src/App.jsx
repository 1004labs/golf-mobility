import { useEffect, useMemo, useRef, useState } from "react";
import FigureDemo from "./demo/FigureDemo.jsx";
import {
  cooldownDrills,
  exercises,
  sessionCheckIds,
  sessions,
  warmupDrills,
  youtubeSearchUrl,
} from "./data/library.js";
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

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [tab, setTab] = useState("workout");
  const [detailId, setDetailId] = useState(null);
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
  const checkIds = useMemo(() => sessionCheckIds(sessionId), [sessionId]);
  const doneCount = checkIds.filter((id) => sessionState.checks[id]).length;
  const progress = Math.round((doneCount / checkIds.length) * 100);
  const nextUp = nextSessionId(state.lastCompleted);
  const weekCount = sessionsThisWeek(state.history);
  const detail = detailId ? exercises[detailId] : null;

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

  function setWeight(exerciseId, value) {
    updateSession({
      weights: { ...sessionState.weights, [exerciseId]: value },
    });
    setState((current) => ({
      ...current,
      lastWeights: { ...current.lastWeights, [exerciseId]: value },
    }));
  }

  function setNote(exerciseId, value) {
    updateSession({
      notes: { ...sessionState.notes, [exerciseId]: value },
    });
  }

  function startTimer(seconds) {
    setTimerSeconds(seconds);
    setRemaining(seconds);
    setRunning(true);
    setTimerOpen(true);
  }

  function completeSession() {
    const entry = {
      id: `${Date.now()}`,
      sessionId,
      title: session.title,
      completedAt: new Date().toISOString(),
      doneCount,
      totalCount: checkIds.length,
      weights: { ...sessionState.weights },
      notes: { ...sessionState.notes },
    };
    setState((current) => ({
      ...current,
      lastCompleted: sessionId,
      selected: nextSessionId(sessionId),
      history: [entry, ...current.history].slice(0, 80),
      sessions: {
        ...current.sessions,
        [sessionId]: { checks: {}, weights: {}, notes: {} },
      },
    }));
    setConfirmComplete(false);
    setTab("history");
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
              title="Warm-up cardio"
              detail="10 min · easy to moderate"
              onToggle={() => toggleCheck("cardio")}
              onOpen={() => setDetailId("cardio-warmup")}
            />
          </FlowBlock>

          <FlowBlock
            time="10–15 min"
            title="Dynamic mobility & activation"
            copy="Move smoothly in a comfortable range after you are warm."
          >
            {warmupDrills.map((drill) => (
              <DrillRow
                key={drill.exerciseId}
                checked={!!sessionState.checks[`wu:${drill.exerciseId}`]}
                title={exercises[drill.exerciseId].name}
                detail={drill.detail}
                onToggle={() => toggleCheck(`wu:${drill.exerciseId}`)}
                onOpen={() => setDetailId(drill.exerciseId)}
              />
            ))}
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
                  const exercise = exercises[item.exerciseId];
                  const weightValue =
                    sessionState.weights[item.exerciseId] ??
                    state.lastWeights[item.exerciseId] ??
                    "";
                  return (
                    <article key={item.exerciseId} className="lift">
                      <div className="lift-head">
                        <button type="button" className="lift-title" onClick={() => setDetailId(item.exerciseId)}>
                          <span>
                            {superset.id}
                            {index === 0 ? "A" : "B"}
                          </span>
                          <strong>{exercise.name}</strong>
                          <em>
                            {item.sets} × {item.reps}
                          </em>
                        </button>
                      </div>
                      <p className="cue">{item.cue}</p>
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
                            placeholder={state.lastWeights[item.exerciseId] || "lb or kg"}
                            value={weightValue}
                            onChange={(event) => setWeight(item.exerciseId, event.target.value)}
                          />
                        </label>
                        <label>
                          Notes
                          <input
                            placeholder="Optional"
                            value={sessionState.notes[item.exerciseId] || ""}
                            onChange={(event) => setNote(item.exerciseId, event.target.value)}
                          />
                        </label>
                      </div>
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
            {cooldownDrills.map((drill) => (
              <DrillRow
                key={drill.exerciseId}
                checked={!!sessionState.checks[`cd:${drill.exerciseId}`]}
                title={exercises[drill.exerciseId].name}
                detail={drill.detail}
                onToggle={() => toggleCheck(`cd:${drill.exerciseId}`)}
                onOpen={() => setDetailId(drill.exerciseId)}
                timed
                onTimer={() => startTimer(30)}
              />
            ))}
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

      {tab === "history" ? (
        <main className="main">
          <section className="progress-card">
            <p className="eyebrow">Weekly target</p>
            <h2>
              {weekCount} session{weekCount === 1 ? "" : "s"} this week
            </h2>
            <p className="muted">Aim for 2–3 early-morning visits. On a 2-day week, take the next session in order.</p>
          </section>
          {state.history.length === 0 ? (
            <p className="empty">No completed sessions yet. Finish a workout and tap Complete session.</p>
          ) : (
            <ul className="history-list">
              {state.history.map((entry) => (
                <li key={entry.id}>
                  <div>
                    <strong>
                      Session {entry.sessionId} · {entry.title}
                    </strong>
                    <p>{formatDate(entry.completedAt)}</p>
                    <p className="muted">
                      {entry.doneCount}/{entry.totalCount} checks
                    </p>
                  </div>
                  {Object.keys(entry.weights || {}).length > 0 ? (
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
              ))}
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
            <p className="eyebrow">Schedule</p>
            <h2>Rotate A → B → C</h2>
            <p>Train 2–3 early mornings per week. The visit is 45 minutes of cardio and lifting, then about 30 minutes of sauna and a quick shower. On a 2-day week, take the next session in order. The app marks Next up from the last completed session.</p>
          </section>
          <section className="guide-card">
            <p className="eyebrow">No cable stack</p>
            <h2>Band swaps already built in</h2>
            <ul>
              <li>Band pull-aparts → TRX Y-T-W raises and the rear deltoid machine.</li>
              <li>Band golf chops → half-kneeling DB chops and med ball slams.</li>
              <li>Mini-band glute walks → bench hip thrusts and TRX split squats.</li>
              <li>Optional gym-bag add: one light and one medium 41-inch loop band, about $15–$20, for face pulls and golf-swing resistance anchored to the TRX strap or bench frame.</li>
            </ul>
          </section>
          <section className="guide-card">
            <p className="eyebrow">Backup</p>
            <h2>Export or restore this phone</h2>
            <p>Checkoffs, weights, and history stay on this device. Export a JSON file before clearing the browser, or import a backup to restore it.</p>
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
            onClick={() => setTab(item.id)}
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
        <div className="sheet" role="dialog" aria-modal="true" aria-label={detail.name}>
          <div className="sheet-card detail">
            <div className="sheet-head">
              <h2>{detail.name}</h2>
              <button type="button" onClick={() => setDetailId(null)}>
                Close
              </button>
            </div>
            <FigureDemo demo={detail.demo} />
            <h3>Setup and cues</h3>
            <ol>
              {detail.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <h3>Form checkpoints</h3>
            <ul>
              {detail.checkpoints.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Common mistakes</h3>
            <ul>
              {detail.mistakes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Why it helps your golf game</h3>
            <p>{detail.golfWhy}</p>
            <h3>Form video</h3>
            {navigator.onLine ? (
              <div className="video-wrap">
                <iframe
                  title={`${detail.name} form video`}
                  src={`https://www.youtube-nocookie.com/embed/${detail.youtube.id}`}
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
                <p className="muted">
                  {detail.youtube.title} · {detail.youtube.channel}
                </p>
              </div>
            ) : (
              <p className="muted">You are offline. The animated demo still works. Open the YouTube search when you have a signal.</p>
            )}
            {detail.altYoutube ? (
              <p className="muted">
                Alternate demo:{" "}
                <a href={`https://www.youtube.com/watch?v=${detail.altYoutube.id}`} target="_blank" rel="noreferrer">
                  {detail.altYoutube.title}
                </a>
              </p>
            ) : null}
            <a className="yt-search" href={youtubeSearchUrl(detail.searchQuery)} target="_blank" rel="noreferrer">
              Search form demo on YouTube
            </a>
          </div>
        </div>
      ) : null}

      {confirmComplete ? (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Complete session">
          <div className="sheet-card">
            <h2>Log Session {sessionId}?</h2>
            <p>
              {doneCount} of {checkIds.length} items are checked. Completing saves this visit to history and clears the checkboxes for next time. Weights stay remembered.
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

function DrillRow({ checked, title, detail, onToggle, onOpen, timed, onTimer }) {
  return (
    <div className="drill">
      <CheckButton checked={checked} label={`Mark ${title} complete`} onToggle={onToggle} />
      <button type="button" className="drill-copy" onClick={onOpen}>
        <strong>{title}</strong>
        <span>{detail}</span>
      </button>
      {timed ? (
        <button type="button" className="mini-timer" onClick={onTimer}>
          30s
        </button>
      ) : null}
    </div>
  );
}
