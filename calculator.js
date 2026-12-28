export function calculate(left, operator, right) {
  const a = Number(left);
  const b = Number(right);

  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError('Operands must be finite numbers');
  }

  let result;
  switch (operator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷':
      if (b === 0) throw new RangeError('Cannot divide by zero');
      result = a / b;
      break;
    default: throw new TypeError('Unsupported operator');
  }

  if (!Number.isFinite(result)) throw new RangeError('Result is out of range');
  return Number.parseFloat(result.toPrecision(12)).toString();
}
