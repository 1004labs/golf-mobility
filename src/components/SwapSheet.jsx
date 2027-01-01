import { exercises, similarExercises } from "../data/catalog.js";
import { lastDone } from "../lib/storage.js";
import { ratingSummary } from "../lib/ratings.js";

export default function SwapSheet({
  slotId,
  currentId,
  history,
  makeDefault,
  onMakeDefault,
  onPick,
  onClose,
}) {
  const original = exercises[slotId];
  const options = [original, ...similarExercises(slotId)].filter(Boolean);

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Swap exercise">
      <div className="sheet-card">
        <div className="sheet-head">
          <h2>Swap {original?.name || "exercise"}</h2>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="muted">
          Pick a similar movement that uses gym equipment you have. Favor the option that feels controllable today.
        </p>
        <label className="swap-default">
          <input
            type="checkbox"
            checked={makeDefault}
            onChange={(event) => onMakeDefault(event.target.checked)}
          />
          Make this swap my default going forward
        </label>
        <ul className="swap-list">
          {options.map((exercise) => {
            const recent = lastDone(history, exercise.id);
            const selected = exercise.id === currentId;
            return (
              <li key={exercise.id}>
                <button
                  type="button"
                  className={`swap-option ${selected ? "is-on" : ""}`}
                  onClick={() => onPick(exercise.id)}
                >
                  <strong>
                    {exercise.name}
                    {exercise.id === slotId ? " · original" : ""}
                  </strong>
                  <span>
                    {exercise.area}
                    {exercise.equipment?.length ? ` · ${exercise.equipment.join(", ")}` : ""}
                  </span>
                  <span>
                    {recent
                      ? `Last done ${new Date(recent.completedAt).toLocaleDateString()}${
                          ratingSummary(recent.rating) ? ` · ${ratingSummary(recent.rating)}` : ""
                        }`
                      : "Not logged yet"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
