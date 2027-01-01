import FigureDemo from "../demo/FigureDemo.jsx";
import { youtubeSearchUrl } from "../data/library.js";

export default function ExerciseDetail({ exercise }) {
  if (!exercise) return null;
  return (
    <div className="detail">
      <FigureDemo demo={exercise.demo} />
      {exercise.equipment?.length ? (
        <p className="muted">Equipment: {exercise.equipment.join(", ")}</p>
      ) : null}
      <h3>Setup and cues</h3>
      <ol>
        {exercise.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3>Form checkpoints</h3>
      <ul>
        {exercise.checkpoints.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Common mistakes</h3>
      <ul>
        {exercise.mistakes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Why it helps your golf game</h3>
      <p>{exercise.golfWhy}</p>
      <h3>Form video</h3>
      {navigator.onLine ? (
        <div className="video-wrap">
          <iframe
            title={`${exercise.name} form video`}
            src={`https://www.youtube-nocookie.com/embed/${exercise.youtube.id}`}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <p className="muted">
            {exercise.youtube.title} · {exercise.youtube.channel}
          </p>
        </div>
      ) : (
        <p className="muted">You are offline. The animated demo still works. Open the YouTube search when you have a signal.</p>
      )}
      {exercise.altYoutube ? (
        <p className="muted">
          Alternate demo:{" "}
          <a href={`https://www.youtube.com/watch?v=${exercise.altYoutube.id}`} target="_blank" rel="noreferrer">
            {exercise.altYoutube.title}
          </a>
        </p>
      ) : null}
      <a className="yt-search" href={youtubeSearchUrl(exercise.searchQuery)} target="_blank" rel="noreferrer">
        Search form demo on YouTube
      </a>
    </div>
  );
}
