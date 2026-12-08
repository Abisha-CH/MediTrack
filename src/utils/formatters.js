export function formatDose(doseStr) {
  if (!doseStr) return "";
  return doseStr
    .replace(/\bMg\b/g, "mg")
    .replace(/\bMG\b/g, "mg")
    .replace(/\bmG\b/g, "mg");
}
