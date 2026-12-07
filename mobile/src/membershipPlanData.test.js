import test from 'node:test';
import assert from 'node:assert/strict';
import { filterGymPlans } from './membershipPlanData.js';

test('gym plan search combines words, accents and duration without changing the source list', () => {
  const plans = [
    { id: 1, name: 'Full Time — 1 lună', duration_days: 30 },
    { id: 2, name: 'Part Time — 1 lună', duration_days: 30, description: 'Până la 17:00' },
    { id: 3, name: 'Full Time — 3 luni', duration_days: 90 },
  ];
  assert.deepEqual(filterGymPlans(plans, ' FULL time ', 90).map(plan => plan.id), [3]);
  assert.deepEqual(filterGymPlans(plans, 'luna', 30).map(plan => plan.id), [1, 2]);
  assert.deepEqual(filterGymPlans(plans, 'pana', '').map(plan => plan.id), [2]);
  assert.deepEqual(filterGymPlans(plans, 'weekend', '').map(plan => plan.id), []);
  assert.equal(filterGymPlans(plans, '', '').length, 3);
  assert.equal(plans.length, 3);
});
