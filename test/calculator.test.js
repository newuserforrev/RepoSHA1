import assert from 'node:assert/strict';
import test from 'node:test';
import { createCalculator } from '../public/calculator.js';

function enter(keys, calculator = createCalculator()) {
  for (const key of keys) calculator.press(key);
  return calculator;
}

for (const [keys, result] of [
  ['8+3=', '11'],
  ['8-3=', '5'],
  ['8*3=', '24'],
  ['8/4=', '2'],
  ['.1+.2=', '0.3'],
  ['1.2.3+1=', '2.23'],
]) {
  test(`${keys}${result}`, () => assert.equal(enter(keys).state.display, result));
}

test('chains operations from left to right', () => {
  assert.equal(enter('2+3*4=').state.display, '20');
});

test('replaces an operator before the next operand', () => {
  assert.equal(enter('8+*2=').state.display, '16');
});

test('supports negative operands and deleting a digit', () => {
  const calculator = enter(['7', '+', 'sign', '2', '5', 'Backspace', '=']);
  assert.equal(calculator.state.display, '5');
});

test('recovers from division by zero when typing a new number', () => {
  const calculator = enter('9/0=');
  assert.equal(calculator.state.display, 'Error');
  assert.equal(enter('4', calculator).state.display, '4');
});

test('reuses a result for an operation, then clears pending input', () => {
  const calculator = enter('2+3=*4=');
  assert.deepEqual(calculator.state, { display: '20', expression: '5 × 4 =', operator: null });
  assert.deepEqual(enter(['+', 'Escape'], calculator).state, {
    display: '0',
    expression: '',
    operator: null,
  });
});
