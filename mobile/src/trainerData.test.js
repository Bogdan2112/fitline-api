import assert from 'node:assert/strict';
import test from 'node:test';
import { classBenefits, trainerName, trainerWeekSchedule, upcomingTrainerSessions } from './trainerData.js';

test('trainer identity uses the API profile instead of extracting a name from the description', () => {
  assert.equal(trainerName({ trainer: { id: 1, name: 'Elena Moraru' }, description: 'Antrenor: Andrei Rusu.' }), 'Elena Moraru');
  assert.equal(trainerName({ trainer: { id: 2, name: 'Andrei Rusu' } }), 'Andrei Rusu');
  assert.equal(trainerName({ description: 'Antrenor: Elena Moraru.' }), null);
  assert.equal(trainerName({ description: 'O clasă fără antrenor publicat.' }), null);
  assert.equal(trainerName(null), null);
});

test('upcoming classes include only this trainer, exclude cancellations and past starts, and sort without duplicates', () => {
  const now = Date.parse('2026-12-08T10:00:00Z');
  const session = (id, starts_at, extra = {}) => ({ id, starts_at, trainer_id: 1, ...extra });
  const later = session(2, '2026-12-10T10:00:00Z');
  const earlier = session(1, '2026-12-09T10:00:00Z');
  const sessions = [later, earlier, earlier, session(3, '2026-12-09T10:00:00Z', { cancelled_at: '2026-12-08T09:00:00Z' }),
    session(4, '2026-12-08T10:00:00Z'), session(5, '2026-12-07T10:00:00Z'),
    session(6, '2026-12-09T10:00:00Z', { trainer_id: 2, trainer: { name: 'Elena Moraru' } }),
    session(7, '2026-12-09T10:00:00Z', { trainer_id: null })];

  assert.deepEqual(upcomingTrainerSessions(sessions, '1', now), [earlier, later]);
  assert.deepEqual(upcomingTrainerSessions(sessions, null, now), []);
});

test('class benefits match the class type instead of showing Pilates claims for every workout', () => {
  assert.equal(classBenefits('Yoga Flow').length, 4);
  assert.equal(classBenefits('Pilates Reformer')[0][1], 'Postură & Aliniament');
  assert.equal(classBenefits('HIIT & Conditioning')[0][1], 'Condiție fizică prin intervale de efort');
  assert.equal(classBenefits('Functional Strength')[0][1], 'Forță pentru întregul corp');
  assert.equal(classBenefits('Spinning')[0][1], 'Dezvoltarea rezistenței cardio');
  assert.equal(classBenefits('Posture & Core')[0][1], 'Stabilitate și control al trunchiului');
  assert.equal(classBenefits('Stretching')[0][1], 'Flexibilitate și mobilitate');
  assert.deepEqual(classBenefits('Clasă necunoscută'), []);
});

test('trainer week groups classes by gym local date and excludes next week and other trainers', () => {
  const now = Date.parse('2026-12-08T08:00:00Z');
  const session = (id, starts_at, extra = {}) => ({ id, starts_at, trainer_id: 1, ...extra });
  const today = session(1, '2026-12-08T10:00:00Z');
  const late = session(2, '2026-12-08T23:30:00Z');
  const sessions = [today, late, session(3, '2026-12-14T10:00:00Z'),
    session(4, '2026-12-10T10:00:00Z', { trainer_id: 2 })];

  const schedule = trainerWeekSchedule(sessions, 1, now, '2026-12-08', 'Europe/Chisinau');

  assert.equal(schedule.days.length, 7);
  assert.equal(schedule.days[0].key, '2026-12-07');
  assert.equal(schedule.days[6].key, '2026-12-13');
  assert.deepEqual(schedule.sessions, [today]);
  assert.deepEqual(schedule.days[2].sessions, [late]);
  assert.equal(schedule.days[3].sessions.length, 0);
  assert.deepEqual(trainerWeekSchedule(sessions, 1, now, '2026-12-08', 'Europe/Chisinau', '2026-12-09').sessions, [late]);
});

test('trainer week selects the next available day and handles an empty week across a year boundary', () => {
  const now = Date.parse('2026-12-31T08:00:00Z');
  const next = { id: 1, starts_at: '2027-01-02T10:00:00Z', trainer_id: 1 };

  const schedule = trainerWeekSchedule([next], 1, now, '2026-12-31', 'Europe/Chisinau', '2027-01-10');

  assert.equal(schedule.selected, '2027-01-02');
  assert.equal(schedule.days[0].key, '2026-12-28');
  assert.equal(schedule.days[6].key, '2027-01-03');
  const empty = trainerWeekSchedule([], 1, now, '2026-12-31', 'Europe/Chisinau');
  assert.equal(empty.selected, '2026-12-31');
  assert.deepEqual(empty.sessions, []);
});
