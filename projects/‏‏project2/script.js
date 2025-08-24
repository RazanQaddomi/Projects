const calculator = { 
  displayValue: '0',
  firstOperand: null,
  operator: null,
  waitingForSecondOperand: false,
};

const display = document.getElementById('display');
const buttons = document.querySelectorAll('button');

function updateDisplay() {
  display.textContent = calculator.displayValue;
  display.style.color = calculator.displayValue === 'Error' ? '#f44336' : '#ff4081';
}

function inputDigit(digit) {
  const { displayValue, waitingForSecondOperand } = calculator;
  if (waitingForSecondOperand) {
    calculator.displayValue = digit;
    calculator.waitingForSecondOperand = false;
  } else {
    calculator.displayValue = displayValue === '0' ? digit : displayValue + digit;
  }
}

function handleOperator(nextOperator) {
  const { firstOperand, displayValue, operator } = calculator;
  const inputValue = parseFloat(displayValue);

  if (operator && calculator.waitingForSecondOperand) {
    calculator.operator = nextOperator;
    return;
  }

  try {
    if (firstOperand == null && !isNaN(inputValue)) {
      calculator.firstOperand = inputValue;
    } else if (operator) {
      let result = performCalculation[operator](firstOperand, inputValue);

      // تحقق إضافي لأي نتيجة غير صالحة
      if (!isFinite(result) || isNaN(result)) result = 'Error';

      calculator.displayValue = String(result);
      calculator.firstOperand = result === 'Error' ? null : result;
    }
  } catch (err) {
    calculator.displayValue = 'Error';
    calculator.firstOperand = null;
  }

  calculator.waitingForSecondOperand = true;
  calculator.operator = nextOperator;
}

const performCalculation = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => b === 0 ? 'Error' : a / b,
  '=': (a, b) => b,
};

function resetCalculator() {
  calculator.displayValue = '0';
  calculator.firstOperand = null;
  calculator.operator = null;
  calculator.waitingForSecondOperand = false;
}

buttons.forEach(button => {
  button.addEventListener('click', () => {
    if (button.classList.contains('number')) {
      inputDigit(button.dataset.number);
      updateDisplay();
    } else if (button.classList.contains('operator')) {
      handleOperator(button.dataset.operator);
      updateDisplay();
    } else if (button.classList.contains('equals')) {
      handleOperator('=');
      updateDisplay();
    } else if (button.classList.contains('clear')) {
      resetCalculator();
      updateDisplay();
    }
  });
});

updateDisplay();
