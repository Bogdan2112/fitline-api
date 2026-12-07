import assert from 'node:assert/strict';
import test from 'node:test';
import { accessDescription, activeChips, exploreQuery, withoutChip } from './exploreData.js';

test('exploration serializes real array filters and omits inactive options', () => {
  const params = new URLSearchParams(exploreQuery({ areas: ['Botanica'], facilities: ['Saună', 'Parcare'], group_classes: true, q: '', min_price: 0, categories: [] }));
  assert.deepEqual(params.getAll('facilities[]'), ['Saună', 'Parcare']);
  assert.equal(params.get('areas[]'), 'Botanica');
  assert.equal(params.get('group_classes'), '1');
  assert.equal(params.get('min_price'), '0');
  assert.equal(params.has('q'), false);
  assert.equal(params.has('categories[]'), false);
});
test('filter chips remove one option and preserve all unrelated choices', () => {
  const filters = { categories: ['full_access', 'weekend'], areas: ['Botanica'], min_price: 100, max_price: 500, duration_days: 30 };
  const chips = activeChips(filters, {});
  assert.equal(chips[0].label, 'Full Access');
  const next = withoutChip(filters, chips[0]);
  assert.deepEqual(next.categories, ['weekend']);
  assert.deepEqual(next.areas, ['Botanica']);
  const noPrice = withoutChip(next, { key: 'price' });
  assert.equal(noPrice.min_price, undefined);
  assert.equal(noPrice.max_price, undefined);
  assert.equal(noPrice.duration_days, 30);
});
test('access descriptions use actual weekdays and cutoff instead of marketing category', () => {
  assert.equal(accessDescription({ category: 'full_access', allowed_days: [6, 7], access_ends_at: '17:00' }), 'Până la 17:00 · S, D');
  assert.equal(accessDescription({ allowed_days: [1, 2, 3, 4, 5, 6, 7], access_ends_at: null }), 'În programul sălii · toate zilele');
});
