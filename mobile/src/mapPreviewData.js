export function gymAddress(gym) {
  return [gym.address, gym.city].filter(Boolean).join(', ');
}

export function gymDirections(gym) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(gymAddress(gym) || gym.name)}`;
}

export function gymOpeningStatus(gym, now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: gym.timezone || 'Europe/Chisinau', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(now)).map(part => [part.type, part.value]));
  const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday) + 1;
  const minute = Number(parts.hour) * 60 + Number(parts.minute);
  const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const hours = gym.opening_hours || [];
  const today = hours.find(hour => hour.day_of_week === day);
  const previous = hours.find(hour => hour.day_of_week === (day === 1 ? 7 : day - 1));
  const overnight = previous?.opens_at && previous?.closes_at && minutes(previous.closes_at) <= minutes(previous.opens_at) && minute < minutes(previous.closes_at);
  const open = overnight || (today?.opens_at && today?.closes_at && minute >= minutes(today.opens_at)
    && (minutes(today.closes_at) <= minutes(today.opens_at) || minute < minutes(today.closes_at)));
  return open ? { open: true, label: `Deschis până la ${(overnight ? previous : today).closes_at}` }
    : { open: false, label: today || previous ? 'Închis acum' : 'Program indisponibil' };
}
