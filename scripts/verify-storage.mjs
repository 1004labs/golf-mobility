import { migrateState, exportState, SCHEMA_VERSION } from "../src/lib/storage.js";
import { reconstructHistoryItems, similarIds, exercises } from "../src/data/catalog.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const legacy = {
  selected: "B",
  sessions: {
    A: { checks: { cardio: true }, weights: { "goblet-squat": "40" }, notes: { "goblet-squat": "easy" } },
    B: { checks: {}, weights: {}, notes: {} },
    C: { checks: {}, weights: {}, notes: {} },
  },
  lastWeights: { "goblet-squat": "40" },
  lastCompleted: "A",
  history: [
    {
      id: "1",
      sessionId: "A",
      title: "Hips, hamstrings & t-spine",
      completedAt: "2026-12-01T12:00:00.000Z",
      doneCount: 10,
      totalCount: 20,
      weights: { "goblet-squat": "40" },
      notes: { "goblet-squat": "easy" },
    },
  ],
};

const migrated = migrateState(legacy);
assert(migrated.schemaVersion === SCHEMA_VERSION, "schema version");
assert(migrated.sessions.A.weights["goblet-squat"] === "40", "legacy weights survive");
assert(migrated.sessions.A.ratings && migrated.sessions.A.swaps, "session ratings/swaps added");
assert(migrated.defaultSwaps && typeof migrated.defaultSwaps === "object", "defaultSwaps added");
assert(migrated.history[0].weights["goblet-squat"] === "40", "history weights survive");
assert(Array.isArray(migrated.history[0].items), "history items reconstructed");
assert(
  reconstructHistoryItems(legacy.history[0]).some((item) => item.exerciseId === "goblet-squat"),
  "old history still maps program exercises",
);

const exported = JSON.parse(exportState(migrated));
assert(exported.version === 2, "export version 2");
assert(exported.state.history[0].items.length > 0, "export includes items");

for (const id of Object.keys(exercises)) {
  if (id === "sauna") continue;
  assert(similarIds(id).length > 0, `${id} needs similar exercises`);
}

console.log("storage migration and similarity map ok");
