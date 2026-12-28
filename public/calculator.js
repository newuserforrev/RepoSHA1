const operators = {
  '+': { symbol: '+', calculate: (a, b) => a + b },
  '-': { symbol: '−', calculate: (a, b) => a - b },
  '*': { symbol: '×', calculate: (a, b) => a * b },
  '/': { symbol: '÷', calculate: (a, b) => a / b },
};

export function createCalculator() {
  let display = '0';
  let expression = '';
  let left = null;
  let operator = null;
  let replace = false;

  function clear() {
    display = '0';
    expression = '';
    left = operator = null;
    replace = false;
  }

  function resolve() {
    const right = Number(display);
    const result = operators[operator].calculate(Number(left), right);
    expression = `${left} ${operators[operator].symbol} ${display} =`;
    display = Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Error';
    left = operator = null;
    replace = true;
  }

  function press(key) {
    if (key === 'Escape') {
      clear();
    } else if (/^[0-9.]$/.test(key)) {
      if (replace && !operator) clear();
      if (replace) display = '0';
      replace = false;
      if (key === '.') {
        if (!display.includes('.')) display += '.';
      } else if (display.replace(/[-.]/g, '').length < 12) {
        if (display === '0') display = key;
        else if (display === '-0') display = `-${key}`;
        else display += key;
      }
    } else if (Object.hasOwn(operators, key) && display !== 'Error') {
      if (operator && !replace) resolve();
      if (display === 'Error') return;
      left = display;
      operator = key;
      expression = `${left} ${operators[key].symbol}`;
      replace = true;
    } else if (key === '=') {
      if (operator && !replace) resolve();
    } else if (key === 'Backspace' && !replace) {
      display = display.slice(0, -1);
      if (!display || display === '-') display = '0';
    } else if (key === 'sign' && display !== 'Error') {
      if (operator && replace) {
        display = '-0';
        replace = false;
      } else {
        display = display.startsWith('-') ? display.slice(1) : `-${display}`;
        if (!operator && replace) expression = '';
      }
    }
  }

  return {
    press,
    get state() {
      return { display, expression, operator };
    },
  };
}
