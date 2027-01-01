export const FEEL_SCALE = [
  { value: 1, label: "Pain", hint: "Sharp or joint pain" },
  { value: 2, label: "Sore", hint: "Uncomfortable or tight" },
  { value: 3, label: "Fine", hint: "Neutral" },
  { value: 4, label: "Good", hint: "Moved well" },
];

export const HELP_SCALE = [
  { value: 1, label: "Low", hint: "Did not feel useful" },
  { value: 2, label: "OK", hint: "Somewhat useful" },
  { value: 3, label: "High", hint: "Felt effective" },
];

export function emptyRating() {
  return { feel: null, help: null, note: "", ratedAt: null };
}

export function normalizeRating(rating) {
  if (!rating || typeof rating !== "object") return null;
  const feel = Number(rating.feel);
  const help = Number(rating.help);
  const note = typeof rating.note === "string" ? rating.note : "";
  if (!feel && !help && !note) return null;
  return {
    feel: feel >= 1 && feel <= 4 ? feel : null,
    help: help >= 1 && help <= 3 ? help : null,
    note,
    ratedAt: rating.ratedAt || null,
  };
}

export function feelLabel(value) {
  return FEEL_SCALE.find((item) => item.value === value)?.label || "";
}

export function helpLabel(value) {
  return HELP_SCALE.find((item) => item.value === value)?.label || "";
}

export function ratingSummary(rating) {
  const clean = normalizeRating(rating);
  if (!clean) return "";
  const parts = [];
  if (clean.feel) parts.push(feelLabel(clean.feel));
  if (clean.help) parts.push(`${helpLabel(clean.help)} help`);
  if (clean.note) parts.push(clean.note);
  return parts.join(" · ");
}

export function ratingTone(rating) {
  const clean = normalizeRating(rating);
  if (!clean?.feel) return "";
  if (clean.feel === 1) return "is-pain";
  if (clean.feel === 2) return "is-sore";
  if (clean.feel === 4) return "is-good";
  return "is-fine";
}
