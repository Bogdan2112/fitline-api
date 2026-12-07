import assert from 'node:assert/strict';
import test from 'node:test';
import { pageNumbers } from './paginationData.js';
import { parseSetValues, setIsChanged } from './workoutData.js';

test('page controls stay bounded and show actual first and last pages', () => {
  assert.deepEqual(pageNumbers(1, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(1, 100), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageNumbers(50, 100), [48, 49, 50, 51, 52]);
  assert.deepEqual(pageNumbers(100, 100), [96, 97, 98, 99, 100]);
});
test('set editor accepts Romanian decimals and zero weight without false dirty changes', () => {
  assert.deepEqual(parseSetValues({ kg: '62,5', reps: '9' }), { kg: 62.5, reps: 9 });
  assert.deepEqual(parseSetValues({ kg: '0', reps: '8' }), { kg: 0, reps: 8 });
  assert.equal(setIsChanged({ kg: '65.00', reps: 8 }, { kg: '65,0', reps: '8' }), false);
  assert.equal(setIsChanged({ kg: '65.00', reps: 8 }, { kg: '67,5', reps: '8' }), true);
});
test('invalid set values are rejected before any saves', () => {
  for (const values of [{ kg: '', reps: '8' }, { kg: '-1', reps: '8' }, { kg: 'Infinity', reps: '8' }, { kg: '60', reps: '0' }, { kg: '60', reps: '8.5' }]) {
    assert.equal(parseSetValues(values), null);
  }
});
