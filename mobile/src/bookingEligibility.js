export function membershipIsCurrent(membership, now = Date.now()) {
  return membership.status === 'active' && Date.parse(membership.starts_at) <= now && Date.parse(membership.ends_at) > now;
}

export function eligibleMembership(memberships, gym, session, now = Date.now()) {
  if (!gym || gym.is_active === false || !gym.timezone || !session || session.cancelled_at) return null;
  const start = Date.parse(session.starts_at);
  const end = Date.parse(session.ends_at);
  if (!(start > now && end > start)) return null;
  const parts = value => new Intl.DateTimeFormat('en-CA', {
    timeZone: gym.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value));
  const local = value => {
    const fields = Object.fromEntries(parts(value).map(part => [part.type, part.value]));
    return { date: `${fields.year}-${fields.month}-${fields.day}`, time: `${fields.hour}:${fields.minute}:${fields.second}` };
  };
  const from = local(start);
  const to = local(end);
  if (from.date !== to.date) return null;
  const day = new Date(`${from.date}T12:00:00Z`).getUTCDay() || 7;
  const hours = gym.opening_hours?.find(record => Number(record.day_of_week) === day);
  const clock = value => value?.length === 5 ? value + ':00' : value;
  if (!hours?.opens_at || !hours.closes_at || hours.is_closed
      || from.time < clock(hours.opens_at) || to.time > clock(hours.closes_at)) return null;
  return memberships.find(membership => String(membership.gym?.id) === String(gym.id)
    && membershipIsCurrent(membership, now)
    && Date.parse(membership.starts_at) <= start && Date.parse(membership.ends_at) >= end
    && membership.allowed_days?.includes(day)
    && (!membership.access_ends_at || to.time <= clock(membership.access_ends_at))) || null;
}

export function sessionAvailability(session, eligible, now = Date.now()) {
  const validCount = value => typeof value === 'number' && Number.isInteger(value) && value >= 0;
  const remaining = validCount(session.remaining_spots) ? session.remaining_spots
    : validCount(session.capacity) && validCount(session.bookings_count)
      ? Math.max(0, session.capacity - session.bookings_count) : null;
  const places = remaining === null
    ? session.capacity === null ? '∞ Locuri nelimitate' : 'Locuri neconfirmate'
    : remaining === 1 ? '1 loc liber' : `${remaining} locuri libere`;
  if (session.cancelled_at) return { state: 'cancelled', badge: 'Anulată', button: 'Indisponibil', reason: 'Ședința a fost anulată.', canBook: false };
  if (Date.parse(session.ends_at) <= now) return { state: 'ended', badge: 'Încheiată', button: 'Indisponibil', reason: 'Ședința s-a încheiat. Nu mai este disponibilă.', canBook: false };
  if (Date.parse(session.starts_at) <= now) return { state: 'started', badge: 'În desfășurare', button: 'Indisponibil', reason: 'Ședința a început. Înscrierile sunt închise.', canBook: false };
  if (session.is_booked === true) return { state: 'booked', badge: 'Rezervat', button: 'Rezervat', reason: 'Ai deja o rezervare la această ședință.', canBook: false };
  if (remaining === 0 || session.is_full === true) return { state: 'full', badge: 'Complet', button: '0 locuri', reason: 'Nu mai sunt locuri disponibile.', canBook: false };
  if (!eligible || session.can_book === false) return { state: 'restricted', badge: places, button: 'Indisponibil', reason: 'În afara condițiilor abonamentului', canBook: false };
  return { state: 'available', badge: places, button: 'Rezervă', reason: null, canBook: true };
}
