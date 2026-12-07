import test from 'node:test';
import assert from 'node:assert/strict';
import { classScheduleMessage, classWeek } from './classScheduleData.js';

test('member navigation permits only current and next week, including year boundaries', () => {
  assert.deepEqual(classWeek('2026-12-31', 1), { monday: '2027-01-04', lastDay: '2027-01-10', selected: '2027-01-04', offset: 1 });
  assert.equal(classWeek('2026-12-31', 2, '2027-01-20').selected, '2026-12-31');
  assert.equal(classWeek('2026-12-31', -1).offset, 0);
  assert.equal(classWeek('2026-12-31', 1, '2027-01-10').selected, '2027-01-10');
  assert.equal(classWeek('2026-12-31', 1, '2026-12-31').selected, '2027-01-04');
});

test('unpublished next week announces Friday, while a free day in a published week does not', () => {
  const state = { loading: false, error: null, hasGym: true, offset: 1, selected: '2026-12-14', sessions: [] };
  assert.equal(classScheduleMessage(state), 'Sesiunile pentru săptămâna următoare vor apărea vineri.');
  assert.equal(classScheduleMessage({ ...state, sessions: [{ localDate: '2026-12-15' }] }), 'Nicio clasă la data selectată.');
  assert.equal(classScheduleMessage({ ...state, sessions: [{ localDate: '2026-12-14' }] }), null);
  assert.equal(classScheduleMessage({ ...state, loading: true }), null);
  assert.equal(classScheduleMessage({ ...state, error: 'Offline' }), null);
  assert.equal(classScheduleMessage({ ...state, hasGym: false }), null);
  assert.equal(classScheduleMessage({ ...state, offset: 0 }), 'Nicio clasă la data selectată.');
});
