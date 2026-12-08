export function membershipThemeIndex(membership) {
  const gymId = Number(membership.gym?.id || 0);
  return (6 - gymId % 6) % 6;
}

export function membershipAccessLabel(membership) {
  const labels = ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'];
  const hours = membership.gym?.opening_hours;
  if (!hours?.length) return membership.access_ends_at ? `Acces până la ${membership.access_ends_at.slice(0, 5)}` : 'Acces conform programului sălii';
  const groups = [];
  for (const day of [...new Set(membership.allowed_days || [])].sort((left, right) => left - right)) {
    const record = hours.find(item => item.day_of_week === day);
    if (!record?.opens_at || !record.closes_at || record.is_closed) continue;
    const from = record.opens_at.slice(0, 5);
    const to = [record.closes_at.slice(0, 5), membership.access_ends_at?.slice(0, 5)].filter(Boolean).sort()[0];
    if (from >= to) continue;
    const previous = groups.at(-1);
    if (previous && previous.end === day - 1 && previous.from === from && previous.to === to) previous.end = day;
    else groups.push({ start: day, end: day, from, to });
  }
  if (!groups.length) return 'Verifică detaliile accesului';
  return `Acces ${groups.map(group => `${group.start === 1 && group.end === 7 ? 'zilnic' : group.start === group.end ? labels[group.start - 1] : `${labels[group.start - 1]}–${labels[group.end - 1]}`} ${group.from}–${group.to}`).join(' · ')}`;
}
