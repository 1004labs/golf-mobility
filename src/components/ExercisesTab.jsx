import { useMemo, useState } from "react";
import {
  exercises,
  groupsFor,
  searchExercises,
  similarExercises,
  SIMILARITY_GROUPS,
} from "../data/catalog.js";
import { exerciseHistory, lastDone } from "../lib/storage.js";
import { ratingSummary, ratingTone } from "../lib/ratings.js";
import ExerciseDetail from "./ExerciseDetail.jsx";

function formatDay(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function ExercisesTab({ history, selectedId, onSelect }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const results = useMemo(() => searchExercises(query, filter), [query, filter]);
  const selected = selectedId ? exercises[selectedId] : null;
  const historyRows = selected ? exerciseHistory(history, selected.id) : [];
  const recent = selected ? lastDone(history, selected.id) : null;
  const similar = selected ? similarExercises(selected.id) : [];

  return (
    <main className="main exercises-layout">
      <section className="progress-card">
        <p className="eyebrow">Exercise library</p>
        <h2>Find a movement</h2>
        <p className="muted">Search program lifts and gym-friendly alternatives. Open one to see last done, ratings, and similar options.</p>
        <label className="search-field">
          Search
          <input
            type="search"
            placeholder="Goblet squat, hips, TRX…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="filter-row" role="tablist" aria-label="Exercise filters">
          {[
            { id: "all", label: "All" },
            { id: "program", label: "Program" },
            { id: "alternatives", label: "Swaps" },
            ...SIMILARITY_GROUPS.map((group) => ({ id: group.id, label: group.label })),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? "is-active" : ""}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <div className="exercise-split">
        <ul className="exercise-index">
          {results.map((exercise) => {
            const done = lastDone(history, exercise.id);
            return (
              <li key={exercise.id}>
                <button
                  type="button"
                  className={`exercise-index-item ${selectedId === exercise.id ? "is-on" : ""}`}
                  onClick={() => onSelect(exercise.id)}
                >
                  <strong>{exercise.name}</strong>
                  <span>
                    {exercise.program ? "Program" : "Alternative"} · {exercise.area}
                  </span>
                  <span className={ratingTone(done?.rating)}>
                    {done
                      ? `Last ${formatDay(done.completedAt)}${ratingSummary(done.rating) ? ` · ${ratingSummary(done.rating)}` : ""}`
                      : "Not logged yet"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {selected ? (
          <section className="exercise-profile">
            <p className="eyebrow">{selected.program ? "Program exercise" : "Alternative"}</p>
            <h2>{selected.name}</h2>
            <p className="muted">
              {groupsFor(selected.id)
                .map((group) => group.label)
                .join(" · ") || selected.area}
            </p>
            <div className="last-done-card">
              <strong>Last done</strong>
              {recent ? (
                <>
                  <p>
                    {formatDay(recent.completedAt)} · Session {recent.sessionId}
                  </p>
                  {recent.weight ? <p>Weight: {recent.weight}</p> : null}
                  {ratingSummary(recent.rating) ? (
                    <p className={ratingTone(recent.rating)}>{ratingSummary(recent.rating)}</p>
                  ) : (
                    <p className="muted">No rating saved for that visit.</p>
                  )}
                </>
              ) : (
                <p className="muted">You have not logged this movement yet.</p>
              )}
            </div>

            <h3>History and sentiment</h3>
            {historyRows.length === 0 ? (
              <p className="muted">Ratings and notes will show here after you log this exercise.</p>
            ) : (
              <ol className="sentiment-list">
                {historyRows.map((row) => (
                  <li key={`${row.historyId}-${row.slotId}`}>
                    <strong>{formatDay(row.completedAt)}</strong>
                    <span>
                      Session {row.sessionId}
                      {row.weight ? ` · ${row.weight}` : ""}
                      {row.swapped ? " · swapped in" : ""}
                    </span>
                    <span className={ratingTone(row.rating)}>
                      {ratingSummary(row.rating) || "No rating"}
                    </span>
                    {row.notes ? <span>{row.notes}</span> : null}
                  </li>
                ))}
              </ol>
            )}

            <h3>Similar exercises</h3>
            <ul className="similar-list">
              {similar.map((exercise) => {
                const done = lastDone(history, exercise.id);
                return (
                  <li key={exercise.id}>
                    <button type="button" onClick={() => onSelect(exercise.id)}>
                      <strong>{exercise.name}</strong>
                      <span>
                        {done
                          ? `Last ${formatDay(done.completedAt)}${ratingSummary(done.rating) ? ` · ${ratingSummary(done.rating)}` : ""}`
                          : "Not logged yet"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <ExerciseDetail exercise={selected} />
          </section>
        ) : (
          <p className="empty">Tap an exercise to review last done, ratings, cues, and similar movements.</p>
        )}
      </div>
    </main>
  );
}
