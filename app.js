import { calculate } from './calculator.js';

const display = document.querySelector('#display');
const expression = document.querySelector('#expression');
let current = '0';
let stored = null;
let operator = null;
let replaceCurrent = false;

function render() {
  display.textContent = current;
  expression.textContent = stored !== null && operator ? `${stored} ${operator}` : '\u00a0';
}

function enterDigit(digit) {
  if (replaceCurrent || current === '0' || current === 'Error') {
    current = digit;
    replaceCurrent = false;
  } else if (current.replace('-', '').length < 12) {
    current += digit;
  }
}

function chooseOperator(nextOperator) {
  if (current === 'Error') return;
  if (operator && !replaceCurrent) equals();
  stored = current;
  operator = nextOperator;
  replaceCurrent = true;
}

function equals() {
  if (!operator || stored === null || current === 'Error') return;
  try {
    current = calculate(stored, operator, current);
    stored = null;
    operator = null;
    replaceCurrent = true;
  } catch {
    current = 'Error';
    stored = null;
    operator = null;
    replaceCurrent = true;
  }
}

function input(action) {
  if (/^\d$/.test(action)) enterDigit(action);
  else if (['+', '−', '×', '÷'].includes(action)) chooseOperator(action);
  else if (action === '.') {
    if (replaceCurrent || current === 'Error') {
      current = '0.';
      replaceCurrent = false;
    } else if (!current.includes('.')) current += '.';
  } else if (action === 'AC') {
    current = '0'; stored = null; operator = null; replaceCurrent = false;
  } else if (action === '±' && current !== '0' && current !== 'Error') {
    current = current.startsWith('-') ? current.slice(1) : `-${current}`;
  } else if (action === '%') {
    if (current !== 'Error') current = (Number(current) / 100).toString();
  } else if (action === '=') equals();
  render();
}

document.querySelector('.keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) input(button.dataset.key);
});

document.addEventListener('keydown', (event) => {
  const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'AC', '%': '%' };
  const action = map[event.key] || event.key;
  if (/^\d$/.test(action) || ['.', '+', '−', '×', '÷', '=', 'AC', '%'].includes(action)) {
    event.preventDefault();
    input(action);
  }
});

render();
