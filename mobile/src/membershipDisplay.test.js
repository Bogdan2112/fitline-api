import assert from 'node:assert/strict';
import test from 'node:test';
import { membershipAccessLabel, membershipThemeIndex } from './membershipDisplay.js';

const hours = Array.from({ length: 7 }, (_, index) => ({
  day_of_week: index + 1, opens_at: index < 5 ? '07:00' : '09:00', closes_at: index < 5 ? '22:00' : '18:00', is_closed: false,
}));

test('membership colors stay attached to the same gym when list order changes', () => {
  const balti = { id: 10, gym: { id: 6 } };
  const rascani = { id: 11, gym: { id: 5 } };
  assert.deepEqual([balti, rascani].map(membershipThemeIndex), [0, 1]);
  assert.deepEqual([rascani, balti].map(membershipThemeIndex), [1, 0]);
  assert.equal(membershipThemeIndex({ id: 99, gym: { id: '5' } }), 1);
});

test('access summary groups matching consecutive days using the real gym hours', () => {
  assert.equal(membershipAccessLabel({ allowed_days: [7, 1, 2, 3, 4, 5, 6], gym: { opening_hours: hours } }), 'Acces L–V 07:00–22:00 · S–D 09:00–18:00');
});

test('part time access respects allowed days and the earlier of gym closing and membership cutoff', () => {
  const membership = { allowed_days: [1, 2, 3, 4, 5], access_ends_at: '16:00', gym: { opening_hours: hours } };
  assert.equal(membershipAccessLabel(membership), 'Acces L–V 07:00–16:00');
  assert.equal(membershipAccessLabel({ ...membership, access_ends_at: '23:00' }), 'Acces L–V 07:00–22:00');
});

test('closed days and empty access windows are not advertised as available', () => {
  assert.equal(membershipAccessLabel({ allowed_days: [1], access_ends_at: '06:00', gym: { opening_hours: hours } }), 'Verifică detaliile accesului');
  assert.equal(membershipAccessLabel({ allowed_days: [1], gym: { opening_hours: [{ day_of_week: 1, opens_at: null, closes_at: null, is_closed: true }] } }), 'Verifică detaliile accesului');
  assert.equal(membershipAccessLabel({ allowed_days: [1], gym: {} }), 'Acces conform programului sălii');
});
