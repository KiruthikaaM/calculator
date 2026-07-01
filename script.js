// ---------- State ----------
let currentValue = "0";
let previousValue = "";
let operator = null;
let justEvaluated = false;

// ---------- DOM references ----------
const expressionEl = document.getElementById("expression");
const currentEl = document.getElementById("current");
const keys = document.querySelectorAll(".key");

// ---------- Helpers ----------
function updateDisplay() {
  currentEl.textContent = currentValue;
  expressionEl.textContent =
    previousValue !== "" ? `${previousValue} ${operator ?? ""}` : "";
}

function inputNumber(digit) {
  if (justEvaluated) {
    currentValue = digit;
    justEvaluated = false;
    return;
  }
  if (currentValue === "0") {
    currentValue = digit;
  } else {
    currentValue += digit;
  }
}

function inputDecimal() {
  if (justEvaluated) {
    currentValue = "0.";
    justEvaluated = false;
    return;
  }
  if (!currentValue.includes(".")) {
    currentValue += ".";
  }
}

function chooseOperator(nextOperator) {
  if (operator !== null && previousValue !== "" && !justEvaluated) {
    // chain operations: evaluate what's pending first
    evaluate();
  }
  previousValue = currentValue;
  operator = nextOperator;
  currentValue = "0";
  justEvaluated = false;
}

function calculate(a, b, op) {
  // if-else chain covering each supported operator
  if (op === "+") {
    return a + b;
  } else if (op === "−") {
    return a - b;
  } else if (op === "×") {
    return a * b;
  } else if (op === "÷") {
    return b === 0 ? NaN : a / b;
  } else {
    return b;
  }
}

function evaluate() {
  if (operator === null || previousValue === "") return;

  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  const result = calculate(a, b, operator);

  currentValue = Number.isNaN(result) ? "Error" : trimResult(result);
  previousValue = "";
  operator = null;
  justEvaluated = true;
}

function trimResult(number) {
  // loop-based trim: strip trailing zeros after a fixed-precision round
  let rounded = number.toFixed(8);
  let end = rounded.length;
  while (rounded[end - 1] === "0") {
    end--;
  }
  if (rounded[end - 1] === ".") end--;
  return rounded.slice(0, end);
}

function clearAll() {
  currentValue = "0";
  previousValue = "";
  operator = null;
  justEvaluated = false;
}

function deleteLast() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
}

function applyPercent() {
  currentValue = trimResult(parseFloat(currentValue) / 100);
}

// ---------- Event listeners ----------
keys.forEach((key) => {
  key.addEventListener("click", () => {
    const action = key.dataset.action;
    const value = key.dataset.value;

    if (action === "number") {
      inputNumber(value);
    } else if (action === "decimal") {
      inputDecimal();
    } else if (action === "operator") {
      chooseOperator(value);
    } else if (action === "equals") {
      evaluate();
    } else if (action === "clear") {
      clearAll();
    } else if (action === "delete") {
      deleteLast();
    } else if (action === "percent") {
      applyPercent();
    }

    updateDisplay();
  });
});

// Keyboard support
window.addEventListener("keydown", (e) => {
  const keyMap = { "*": "×", "/": "÷", "-": "−", "+": "+" };

  if (e.key >= "0" && e.key <= "9") {
    inputNumber(e.key);
  } else if (e.key === ".") {
    inputDecimal();
  } else if (keyMap[e.key]) {
    chooseOperator(keyMap[e.key]);
  } else if (e.key === "Enter" || e.key === "=") {
    evaluate();
  } else if (e.key === "Backspace") {
    deleteLast();
  } else if (e.key === "Escape") {
    clearAll();
  } else {
    return;
  }

  updateDisplay();
});

updateDisplay();
