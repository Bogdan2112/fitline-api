export function parseSetValues(values) {
  const kg = String(values.kg ?? '').trim();
  const reps = String(values.reps ?? '').trim();
  const weight = Number(kg.replace(',', '.'));
  const repeats = Number(reps);
  if (!kg || !reps || !Number.isFinite(weight) || weight < 0 || !Number.isInteger(repeats) || repeats < 1) return null;
  return { kg: weight, reps: repeats };
}
export function setIsChanged(original, values) {
  const parsed = parseSetValues(values);
  return !parsed || parsed.kg !== Number(original.kg) || parsed.reps !== Number(original.reps);
}
