import {
  cooldownDrills,
  exercises as programExercises,
  sessions,
  warmupDrills,
} from "./library.js";
import { alternativeExercises, SIMILARITY_GROUPS } from "./alternatives.js";

const PROGRAM_META = {
  "cardio-warmup": { pattern: "cardio", area: "full body", equipment: ["treadmill", "elliptical", "recumbent bike"] },
  "foam-roller-tspine": { pattern: "tspine", area: "thoracic spine", equipment: ["foam roller", "mat"] },
  "open-books": { pattern: "tspine", area: "thoracic spine", equipment: ["mat"] },
  "hip-9090-switch": { pattern: "hip-rotation", area: "hips", equipment: ["mat"] },
  "glute-bridge": { pattern: "glute", area: "hips / glutes", equipment: ["mat"] },
  "goblet-squat": { pattern: "squat", area: "hips / legs", equipment: ["kettlebell"] },
  "trx-row": { pattern: "row", area: "upper back", equipment: ["trx"] },
  "db-rdl": { pattern: "hinge", area: "hamstrings / hips", equipment: ["dumbbells"] },
  "trx-ytw": { pattern: "upper-back", area: "upper back", equipment: ["trx"] },
  "lf-back-extension": { pattern: "hinge", area: "hips / low back", equipment: ["back extension"] },
  "core-choice": { pattern: "core", area: "core", equipment: ["stability ball", "mat"] },
  "trx-split-squat": { pattern: "lunge", area: "hips / legs", equipment: ["trx", "dumbbells"] },
  "lf-row-rear-delt": { pattern: "row", area: "upper back", equipment: ["row / rear delt"] },
  "hk-db-chop": { pattern: "rotation", area: "rotation / core", equipment: ["dumbbell", "mat"] },
  "lf-chest-press": { pattern: "press", area: "chest", equipment: ["chest press"] },
  "lf-leg-curl": { pattern: "hinge", area: "hamstrings", equipment: ["leg curl"] },
  "mb-slam": { pattern: "rotation", area: "rotation / power", equipment: ["med ball"] },
  "lf-leg-press": { pattern: "squat", area: "hips / legs", equipment: ["leg press"] },
  "hk-oh-press": { pattern: "press", area: "shoulders", equipment: ["dumbbell", "mat"] },
  "bench-hip-thrust": { pattern: "glute", area: "hips / glutes", equipment: ["bench", "dumbbell"] },
  "sa-db-row": { pattern: "row", area: "upper back", equipment: ["dumbbell", "bench"] },
  "kb-halo": { pattern: "tspine", area: "shoulders / t-spine", equipment: ["kettlebell"] },
  "kb-suitcase": { pattern: "carry", area: "core / posture", equipment: ["kettlebell"] },
  "childs-pose": { pattern: "cooldown", area: "back / hips", equipment: ["mat"] },
  "down-dog": { pattern: "cooldown", area: "hamstrings / spine", equipment: ["mat"] },
  "hip-9090-hold": { pattern: "hip-rotation", area: "hips", equipment: ["mat"] },
  "side-lunge-hold": { pattern: "lateral", area: "hips / adductors", equipment: ["mat"] },
  sauna: { pattern: "recovery", area: "recovery", equipment: ["sauna"] },
};

function withMeta(exercise, program) {
  const meta = PROGRAM_META[exercise.id] || {};
  return {
    program,
    pattern: meta.pattern || exercise.pattern || "general",
    area: meta.area || exercise.area || "",
    equipment: meta.equipment || exercise.equipment || [],
    ...exercise,
  };
}

export const exercises = {
  ...Object.fromEntries(
    Object.values(programExercises).map((exercise) => [exercise.id, withMeta(exercise, true)]),
  ),
  ...Object.fromEntries(
    Object.values(alternativeExercises).map((exercise) => [exercise.id, withMeta(exercise, false)]),
  ),
};

export const exerciseList = Object.values(exercises).sort((a, b) => a.name.localeCompare(b.name));

export { SIMILARITY_GROUPS };

export function similarIds(exerciseId) {
  const ids = new Set();
  for (const group of SIMILARITY_GROUPS) {
    if (group.ids.includes(exerciseId)) {
      for (const id of group.ids) {
        if (id !== exerciseId && exercises[id]) ids.add(id);
      }
    }
  }
  return [...ids];
}

export function similarExercises(exerciseId) {
  return similarIds(exerciseId).map((id) => exercises[id]).filter(Boolean);
}

export function groupsFor(exerciseId) {
  return SIMILARITY_GROUPS.filter((group) => group.ids.includes(exerciseId));
}

export function searchExercises(query, filter = "all") {
  const needle = query.trim().toLowerCase();
  return exerciseList.filter((exercise) => {
    if (filter === "program" && !exercise.program) return false;
    if (filter === "alternatives" && exercise.program) return false;
    if (filter !== "all" && filter !== "program" && filter !== "alternatives") {
      if (exercise.pattern !== filter && !groupsFor(exercise.id).some((group) => group.id === filter)) {
        return false;
      }
    }
    if (!needle) return true;
    const haystack = [
      exercise.name,
      exercise.area,
      exercise.pattern,
      ...(exercise.equipment || []),
      exercise.golfWhy,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function sessionSlots(sessionId) {
  const slots = [
    {
      slotId: "cardio-warmup",
      checkId: "cardio",
      kind: "cardio",
      detail: "10 min · easy to moderate",
    },
  ];
  for (const drill of warmupDrills) {
    slots.push({
      slotId: drill.exerciseId,
      checkId: `wu:${drill.exerciseId}`,
      kind: "warmup",
      detail: drill.detail,
    });
  }
  for (const superset of sessions[sessionId].supersets) {
    superset.items.forEach((item, index) => {
      slots.push({
        slotId: item.exerciseId,
        kind: "lift",
        supersetId: superset.id,
        pair: index === 0 ? "A" : "B",
        sets: item.sets,
        reps: item.reps,
        cue: item.cue,
      });
    });
  }
  for (const drill of cooldownDrills) {
    slots.push({
      slotId: drill.exerciseId,
      checkId: `cd:${drill.exerciseId}`,
      kind: "cooldown",
      detail: drill.detail,
      timed: true,
    });
  }
  slots.push({
    slotId: "sauna",
    checkId: "sauna",
    kind: "recovery",
    detail: "~30 min",
  });
  return slots;
}

export function performedId(slotId, sessionSwaps = {}, defaultSwaps = {}) {
  return sessionSwaps[slotId] || defaultSwaps[slotId] || slotId;
}

export function reconstructHistoryItems(entry) {
  if (Array.isArray(entry.items) && entry.items.length > 0) return entry.items;
  const sessionId = entry.sessionId;
  if (!sessions[sessionId]) return [];
  return sessionSlots(sessionId).map((slot) => {
    const exerciseId = entry.performed?.[slot.slotId] || slot.slotId;
    return {
      slotId: slot.slotId,
      exerciseId,
      name: exercises[exerciseId]?.name || exerciseId,
      kind: slot.kind,
      weight: entry.weights?.[exerciseId] || entry.weights?.[slot.slotId] || "",
      notes: entry.notes?.[exerciseId] || entry.notes?.[slot.slotId] || "",
      rating: entry.ratings?.[exerciseId] || entry.ratings?.[slot.slotId] || null,
      swapped: exerciseId !== slot.slotId,
    };
  });
}
