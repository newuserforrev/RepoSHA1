import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from './calculator.js';

test('calculates the four basic operations', () => {
  assert.equal(calculate('12', '+', '3'), '15');
  assert.equal(calculate('12', '−', '3'), '9');
  assert.equal(calculate('12', '×', '3'), '36');
  assert.equal(calculate('12', '÷', '3'), '4');
});

test('normalizes floating point precision', () => {
  assert.equal(calculate('0.1', '+', '0.2'), '0.3');
});

test('rejects division by zero and unsupported input', () => {
  assert.throws(() => calculate('4', '÷', '0'), RangeError);
  assert.throws(() => calculate('4', '^', '2'), TypeError);
  assert.throws(() => calculate('Infinity', '+', '2'), TypeError);
});
