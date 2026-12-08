export const number = value => new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 1 }).format(Number(value || 0));
export const shortDate = value => new Date(value).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });
export const dayKey = value => {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
export const duration = seconds => {
  if (seconds == null) return '—';
  const minutes = Math.round(seconds / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m` : `${minutes} min`;
};
export function weeklyWindow(now, offset = 0) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 + Math.min(0, offset) * 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
}
export function inPeriod(records, days, now, weekOffset = 0) {
  if (days === 7) {
    const { start, end } = weeklyWindow(now, weekOffset);
    return records.filter(item => Date.parse(item.created_at) >= start.getTime() && Date.parse(item.created_at) < end.getTime() && Date.parse(item.created_at) <= now);
  }
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  return records.filter(item => Date.parse(item.created_at) >= start.getTime() && Date.parse(item.created_at) <= now);
}
export function summary(records) {
  const timed = records.filter(item => item.duration_seconds != null);
  return {
    count: records.length,
    volume: records.reduce((sum, item) => sum + Number(item.volume || 0), 0),
    seconds: timed.length ? timed.reduce((sum, item) => sum + item.duration_seconds, 0) : null,
    timed: timed.length,
  };
}
export function timeline(records, days, now, metric, weekOffset = 0) {
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  if (days === 7) {
    const week = weeklyWindow(now, weekOffset);
    start.setTime(week.start.getTime());
    end.setTime(week.end.getTime());
  }
  const daily = days === 7 || days === 30;
  const count = daily ? days : days === 365 ? 12 : 6;
  const points = [];
  for (let index = 0; index < count; index++) {
    const fromDate = new Date(start);
    fromDate.setDate(fromDate.getDate() + Math.floor(index * days / count));
    const toDate = new Date(start);
    toDate.setDate(toDate.getDate() + Math.floor((index + 1) * days / count));
    const from = fromDate.getTime();
    const to = toDate.getTime();
    const items = records.filter(item => Date.parse(item.created_at) >= from && Date.parse(item.created_at) < to && Date.parse(item.created_at) <= now);
    const total = summary(items);
    points.push({
      label: days === 7 ? ['D', 'L', 'Ma', 'Mi', 'J', 'V', 'S'][new Date(from).getDay()] : days === 30 ? String(new Date(from).getDate()) : days >= 180 ? new Date(from).toLocaleDateString('ro-RO', { month: 'short' }) : shortDate(from),
      detail: daily ? shortDate(from) : `${shortDate(from)} – ${shortDate(Math.min(to - 1, now))}`,
      value: from > now ? null : metric === 'time' ? (!items.length ? 0 : total.seconds) : total.volume,
    });
  }
  return points;
}
export function exerciseGroups(records) {
  const groups = new Map();
  for (const workout of records) {
    for (const exercise of workout.exercises || []) {
      if (exercise.kind === 'cardio') continue;
      const key = exercise.name.trim().toLocaleLowerCase('ro-RO');
      if (!groups.has(key)) groups.set(key, { key, name: exercise.name, muscle: exercise.target_muscle || 'Altele', equipment: exercise.mechanic, sessions: [] });
      const sets = exercise.sets || [];
      if (!sets.length) continue;
      const best = sets.reduce((result, set) => Number(set.kg) > Number(result.kg) || Number(set.kg) === Number(result.kg) && set.reps > result.reps ? set : result, sets[0]);
      const session = {
        workout, best, weight: Number(best.kg), reps: Math.max(...sets.map(set => Number(set.reps))),
        volume: sets.reduce((total, set) => total + Number(set.kg) * Number(set.reps), 0),
      };
      const sessions = groups.get(key).sessions;
      const existing = sessions.find(item => item.workout.id === workout.id);
      if (existing) {
        existing.volume += session.volume;
        existing.reps = Math.max(existing.reps, session.reps);
        if (session.weight > existing.weight || session.weight === existing.weight && session.best.reps > existing.best.reps) {
          existing.best = session.best;
          existing.weight = session.weight;
        }
      } else {
        sessions.push(session);
      }
    }
  }
  return [...groups.values()].map(group => ({ ...group, sessions: group.sessions.sort((a, b) => Date.parse(a.workout.created_at) - Date.parse(b.workout.created_at)) }));
}
