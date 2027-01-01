import { FEEL_SCALE, HELP_SCALE, emptyRating } from "../lib/ratings.js";

export default function RatingControl({ value, onChange, compact = false }) {
  const rating = value || emptyRating();

  function patch(partial) {
    onChange({
      ...rating,
      ...partial,
      ratedAt: new Date().toISOString(),
    });
  }

  return (
    <div className={`rating ${compact ? "is-compact" : ""}`}>
      <div className="rating-row">
        <span className="rating-label">Feel</span>
        <div className="rating-scale" role="group" aria-label="How it felt">
          {FEEL_SCALE.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`rating-btn ${rating.feel === item.value ? "is-on" : ""} feel-${item.value}`}
              aria-pressed={rating.feel === item.value}
              title={item.hint}
              onClick={() => patch({ feel: rating.feel === item.value ? null : item.value })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="rating-row">
        <span className="rating-label">Help</span>
        <div className="rating-scale help" role="group" aria-label="How effective it felt">
          {HELP_SCALE.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`rating-btn ${rating.help === item.value ? "is-on" : ""}`}
              aria-pressed={rating.help === item.value}
              title={item.hint}
              onClick={() => patch({ help: rating.help === item.value ? null : item.value })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <label className="rating-note">
        Note
        <input
          placeholder="Optional, e.g. sore next day"
          value={rating.note || ""}
          onChange={(event) => patch({ note: event.target.value })}
        />
      </label>
    </div>
  );
}
