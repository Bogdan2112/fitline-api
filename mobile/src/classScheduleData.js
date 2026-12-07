export function classWeek(today, requestedOffset = 0, requestedDay = null) {
  const shift = (key, days) => {
    const date = new Date(`${key}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const offset = requestedOffset === 1 ? 1 : 0;
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay() || 7;
  const monday = shift(today, 1 - weekday + offset * 7);
  const lastDay = shift(monday, 6);
  const selected = requestedDay && requestedDay >= monday && requestedDay <= lastDay ? requestedDay : offset ? monday : today;
  return { monday, lastDay, selected, offset };
}

export function classScheduleMessage({ loading, error, hasGym, offset, sessions, selected }) {
  if (loading || error || !hasGym) return null;
  if (!sessions.length && offset === 1) return 'Sesiunile pentru săptămâna următoare vor apărea vineri.';
  if (!sessions.some(session => session.localDate === selected)) return 'Nicio clasă la data selectată.';
  return null;
}
