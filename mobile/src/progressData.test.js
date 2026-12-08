import assert from 'node:assert/strict';
import test from 'node:test';
import { duration, exerciseGroups, inPeriod, summary, timeline, weeklyWindow } from './progressData.js';

const now = new Date(2026, 11, 7, 12).getTime();
const record = (daysAgo, extra = {}) => {
  const date = new Date(now);
  date.setDate(date.getDate() - daysAgo);
  return { created_at: date.toISOString(), volume: 1000, duration_seconds: 2700, ...extra };
};

test('seven days means current Monday to Sunday and excludes future workouts', () => {
  const records = [record(0), record(6), record(7), record(-1)];
  assert.deepEqual(inPeriod(records, 7, now), records.slice(0, 1));
  assert.deepEqual(inPeriod(records, 7, now, -1), records.slice(1, 3));
});

test('weekly windows navigate through year boundaries and never enter a future week', () => {
  const time = new Date(2027, 0, 3, 12).getTime();
  assert.equal(weeklyWindow(time).start.getDate(), 28);
  assert.equal(weeklyWindow(time).start.getMonth(), 11);
  assert.equal(weeklyWindow(time).end.getFullYear(), 2027);
  assert.equal(weeklyWindow(time, -1).start.getDate(), 21);
  assert.equal(weeklyWindow(time, 1).start.getTime(), weeklyWindow(time).start.getTime());
});

test('weekly time graph distinguishes resting days, unknown duration and future days', () => {
  const wednesday = new Date(2026, 11, 9, 12).getTime();
  const records = [record(0), record(-1, { duration_seconds: null })];
  const points = timeline(records, 7, wednesday, 'time');
  assert.deepEqual(points.map(point => point.value), [2700, null, 0, null, null, null, null]);
  assert.equal(points[0].detail.includes(' – '), false);
  assert.equal(timeline([record(0)], 7, now, 'time')[0].value, 2700);
});
test('summary keeps missing durations distinct from measured zero', () => {
  assert.deepEqual(summary([record(0, { duration_seconds: null })]), { count: 1, volume: 1000, seconds: null, timed: 0 });
  assert.equal(summary([record(0), record(1, { duration_seconds: null })]).seconds, 2700);
  assert.equal(duration(null), '—');
  assert.equal(duration(0), '0 min');
  assert.equal(duration(3900), '1h 05m');
});
test('timeline aggregates all sessions without fabricating missing time', () => {
  const records = [record(0), record(1), record(8, { duration_seconds: null })];
  assert.equal(timeline(records, 30, now, 'volume').reduce((sum, item) => sum + item.value, 0), 3000);
  const time = timeline(records, 30, now, 'time');
  assert.equal(time.length, 30);
  assert.equal(time.at(-1).value, 2700);
  assert.equal(time.at(-2).value, 2700);
  assert.equal(time[21].value, null);
  assert.equal(time[0].value, 0);
});

test('long periods retain sparse points and keep every workout in exactly one bucket', () => {
  const records = [record(0), record(6), record(89), record(179), record(364), record(365), record(-1)];
  for (const [days, count, volume] of [[90, 6, 3000], [180, 6, 4000], [365, 12, 5000]]) {
    const selected = inPeriod(records, days, now);
    const points = timeline(selected, days, now, 'volume');
    assert.equal(points.length, count);
    assert.equal(points.reduce((sum, point) => sum + (point.value ?? 0), 0), volume);
  }
  assert.equal(timeline(inPeriod(records, 365, now), 365, now, 'volume').every(point => !/\d/.test(point.label)), true);
});

test('monthly bars separate days and preserve multiple sessions and missing recorded duration', () => {
  const records = [record(0, { volume: 1200 }), record(0, { volume: 800 }), record(29, { duration_seconds: null }), record(30)];
  const selected = inPeriod(records, 30, now);
  const volume = timeline(selected, 30, now, 'volume');
  const time = timeline(selected, 30, now, 'time');

  assert.equal(volume.length, 30);
  assert.equal(volume[0].value, 1000);
  assert.equal(volume.at(-1).value, 2000);
  assert.equal(time[0].value, null);
  assert.equal(time[1].value, 0);
  assert.equal(time.at(-1).value, 5400);
});
test('exercise record breaks weight ties by repetitions and sums all set volume', () => {
  const records = [record(0, { id: 1, exercises: [{ name: ' Împins la bancă ', target_muscle: 'Piept', sets: [
    { kg: 60, reps: 8 }, { kg: 60, reps: 10 }, { kg: 55, reps: 12 },
  ] }] }), record(7, { id: 2, exercises: [{ name: 'împins la bancă', sets: [{ kg: 55, reps: 10 }] }] })];
  const groups = exerciseGroups(records);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].sessions[0].workout.id, 2);
  assert.deepEqual(groups[0].sessions[1].best, { kg: 60, reps: 10 });
  assert.equal(groups[0].sessions[1].volume, 1740);
});

test('repeated exercise entries in one workout produce one session with combined volume', () => {
  const groups = exerciseGroups([record(0, { id: 9, exercises: [
    { name: 'Ramat', sets: [{ kg: 60, reps: 8 }] },
    { name: 'ramat', sets: [{ kg: 60, reps: 10 }] },
  ] })]);
  assert.equal(groups[0].sessions.length, 1);
  assert.equal(groups[0].sessions[0].volume, 1080);
  assert.equal(groups[0].sessions[0].best.reps, 10);
});
