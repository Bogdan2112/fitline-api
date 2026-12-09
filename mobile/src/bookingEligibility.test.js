import assert from 'node:assert/strict';
import test from 'node:test';
import { eligibleMembership, membershipIsCurrent, sessionAvailability } from './bookingEligibility.js';

const now = Date.parse('2026-11-27T08:00:00Z');
const gym = { id: 1, timezone: 'Europe/Chisinau', opening_hours: [{ day_of_week: 5, opens_at: '07:00', closes_at: '22:00' }] };
const session = { starts_at: '2026-11-27T10:00:00Z', ends_at: '2026-11-27T11:00:00Z' };
const membership = { id: 9, gym: { id: 1 }, status: 'active', starts_at: '2026-11-01T00:00:00Z',
  ends_at: '2026-12-01T00:00:00Z', allowed_days: [5], access_ends_at: null };
const eligible = (memberships = [membership], location = gym, record = session) => eligibleMembership(memberships, location, record, now);

test('finds an eligible membership for the gym and complete session interval', () => {
  assert.equal(eligible()?.id, 9);
  assert.equal(eligible([{ ...membership, gym: { id: 2 } }, membership])?.id, 9);
});
test('rejects missing, foreign, expired, future and cancelled memberships', () => {
  assert.equal(eligible([]), null);
  for (const change of [{ gym: { id: 2 } }, { status: 'expired' }, { status: 'cancelled' },
    { starts_at: '2026-11-28T00:00:00Z' }, { ends_at: '2026-11-27T10:30:00Z' }]) {
    assert.equal(eligible([{ ...membership, ...change }]), null);
  }
  assert.equal(membershipIsCurrent({ ...membership, ends_at: new Date(now).toISOString() }, now), false);
});
test('checks local weekday, part-time cutoff and closing time for the whole class', () => {
  assert.equal(eligible([{ ...membership, allowed_days: [4] }]), null);
  assert.equal(eligible([{ ...membership, access_ends_at: '12:30' }]), null);
  assert.equal(eligible([{ ...membership, access_ends_at: '13:00' }])?.id, 9);
  assert.equal(eligible([membership], { ...gym, opening_hours: [{ day_of_week: 5, opens_at: '07:00', closes_at: '12:30' }] }), null);
});
test('rejects started, cancelled and invalid sessions and unavailable gym hours', () => {
  for (const change of [{ cancelled_at: '2026-11-26T10:00:00Z' }, { starts_at: new Date(now).toISOString() },
    { ends_at: session.starts_at }, { starts_at: 'invalid' }]) assert.equal(eligible([membership], gym, { ...session, ...change }), null);
  assert.equal(eligible([membership], { ...gym, opening_hours: [] }), null);
  assert.equal(eligible([membership], { ...gym, is_active: false }), null);
  assert.equal(eligible([membership], null), null);
});


test('availability uses remaining places or real booking count, never capacity as free places', () => {
  assert.equal(sessionAvailability({ ...session, capacity: 12 }, true, now).badge, 'Locuri neconfirmate');
  assert.equal(sessionAvailability({ ...session, capacity: 12, bookings_count: 8 }, true, now).badge, '4 locuri libere');
  assert.equal(sessionAvailability({ ...session, capacity: 12, remaining_spots: 1 }, true, now).badge, '1 loc liber');
  assert.equal(sessionAvailability({ ...session, capacity: null }, true, now).badge, '∞ Locuri nelimitate');
  assert.equal(sessionAvailability({ ...session, capacity: 12, remaining_spots: null }, true, now).state, 'available');
});
test('full, already booked and restricted sessions cannot offer a reservation', () => {
  for (const [change, state] of [[{ remaining_spots: 0 }, 'full'], [{ is_full: true }, 'full'],
    [{ capacity: 12, bookings_count: 12 }, 'full'], [{ is_booked: true }, 'booked'], [{ can_book: false }, 'restricted']]) {
    const status = sessionAvailability({ ...session, ...change }, true, now);
    assert.equal(status.state, state);
    assert.equal(status.canBook, false);
  }
  assert.equal(sessionAvailability(session, false, now).canBook, false);
  assert.equal(sessionAvailability(session, true, now).button, 'Rezervă');
});
test('cancelled, started and ended classes override availability and booking state', () => {
  assert.equal(sessionAvailability({ ...session, cancelled_at: session.starts_at }, true, now).state, 'cancelled');
  assert.equal(sessionAvailability(session, true, Date.parse(session.starts_at)).state, 'started');
  assert.equal(sessionAvailability(session, true, Date.parse(session.starts_at)).badge, 'Indisponibil');
  assert.equal(sessionAvailability({ ...session, is_booked: true }, true, Date.parse(session.ends_at)).state, 'ended');
  assert.equal(sessionAvailability(session, true, Date.parse(session.ends_at)).canBook, false);
});
