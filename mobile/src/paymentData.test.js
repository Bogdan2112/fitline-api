import assert from 'node:assert/strict';
import test from 'node:test';
import { validateTestPayment } from './paymentData.js';

const now = new Date(2026, 11, 11);
const fields = { number: '4242 4242 4242 4242', expiry: '12/30', cvv: '123' };

test('only fictitious card identifiers enter the API payload, without card details', () => {
  assert.deepEqual(validateTestPayment(fields, now), { body: { test_card: 'test_approved' }, error: null });
  assert.deepEqual(validateTestPayment({ ...fields, number: '4000000000000002' }, now).body, { test_card: 'test_declined' });
});

test('unknown card numbers and invalid or expired details never produce a payment payload', () => {
  for (const change of [{ number: '' }, { number: '4111111111111111' }, { expiry: '13/30' }, { expiry: '1/30' }, { expiry: '11/26' }, { cvv: '' }, { cvv: '999' }]) {
    const result = validateTestPayment({ ...fields, ...change }, now);
    assert.ok(result.error);
    assert.equal(result.body, undefined);
  }
  assert.equal(validateTestPayment({ ...fields, expiry: '12/26' }, now).error, null);
});
