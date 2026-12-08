import assert from 'node:assert/strict';
import test from 'node:test';
import { gymAddress, gymDirections, gymOpeningStatus } from './mapPreviewData.js';

test('address and directions use the same gym address and city', () => {
  const gym = { name: 'Fitline Centru', address: 'str. București 62', city: 'Chișinău' };
  assert.equal(gymAddress(gym), 'str. București 62, Chișinău');
  assert.equal(new URL(gymDirections(gym)).searchParams.get('destination'), gymAddress(gym));
  assert.equal(gymAddress({ city: 'Chișinău' }), 'Chișinău');
});

test('opening status follows gym timezone and closes exactly at closing time', () => {
  const gym = { timezone: 'Europe/Chisinau', opening_hours: [{ day_of_week: 2, opens_at: '07:00', closes_at: '22:00' }] };
  assert.deepEqual(gymOpeningStatus(gym, Date.parse('2026-12-08T18:00:00Z')), { open: true, label: 'Deschis până la 22:00' });
  assert.equal(gymOpeningStatus(gym, Date.parse('2026-12-08T20:00:00Z')).open, false);
  assert.equal(gymOpeningStatus(gym, Date.parse('2026-12-08T04:00:00Z')).open, false);
  assert.equal(gymOpeningStatus({}, Date.now()).label, 'Program indisponibil');
});

test('overnight opening hours continue after midnight and stop at closing time', () => {
  const gym = { timezone: 'Europe/Chisinau', opening_hours: [{ day_of_week: 1, opens_at: '20:00', closes_at: '02:00' }, { day_of_week: 2, opens_at: null, closes_at: null }] };
  assert.equal(gymOpeningStatus(gym, Date.parse('2026-12-07T23:00:00Z')).open, true);
  assert.equal(gymOpeningStatus(gym, Date.parse('2026-12-08T00:00:00Z')).open, false);
});
