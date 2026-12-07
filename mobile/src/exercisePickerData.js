export const exerciseKey = name => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

export function exerciseSuggestions(workouts, remote, query) {
  const term = exerciseKey(query);
  if (!term) return [];
  const results = new Map();
  for (const workout of [...workouts].reverse()) {
    for (const exercise of workout.exercises || []) {
      const key = exerciseKey(exercise.name);
      if (exercise.kind !== 'cardio' && key.includes(term) && !results.has(key)) results.set(key, { name: exercise.name, detail: exercise.target_muscle || '', key });
    }
  }
  for (const exercise of remote) {
    const key = exerciseKey(exercise.name);
    if (key && !results.has(key)) results.set(key, { name: exercise.name, detail: exercise.target || exercise.bodyPart || '', remoteId: exercise.id ?? exercise.workoutx_id, key });
  }
  return [...results.values()].slice(0, 8);
}

export function cardioSeconds(minutes) {
  const seconds = Math.round(Number(String(minutes).trim().replace(',', '.')) * 60);
  return Number.isFinite(seconds) && seconds >= 1 && seconds <= 86400 ? seconds : null;
}
