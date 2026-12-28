import { createCalculator } from './calculator.js';

const calculator = createCalculator();
const keypad = document.querySelector('#keypad');
const display = document.querySelector('#display');
const expression = document.querySelector('#expression');
const operators = keypad.querySelectorAll('.operator');

function press(key) {
  calculator.press(key);
  const state = calculator.state;
  if (display.value !== state.display) display.value = state.display;
  display.classList.toggle('compact', state.display.length > 10);
  expression.textContent = state.expression;
  for (const button of operators) {
    button.setAttribute('aria-pressed', String(button.dataset.key === state.operator));
  }
}

keypad.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) press(button.dataset.key);
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return;
  const key = event.key === 'Enter' ? '=' : event.key;
  if (!/^[0-9.+*/=\-]$/.test(key) && key !== 'Backspace' && key !== 'Escape') return;
  event.preventDefault();
  press(key);
});

press('Escape');
