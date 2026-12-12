(() => {
  "use strict";

  function nonNegative(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }

  function positiveInteger(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(1, Math.floor(parsed)) : 1;
  }

  // Upper bound for any entry; keeps results finite and readable.
  const MAX_VALUE = 1e9;
  const LIMITS = { failure: 100, margin: 99.9 };
  const FIELDS = ["filamentPrice","grams","hours","watts","electricityRate","machineRate","labour","other","failure","margin","quantity"];

  // Returns { fieldName: message } for every entry the user needs to correct.
  function validateInput(input = {}) {
    const errors = {};
    for (const name of FIELDS) {
      const raw = String(input[name] ?? "").trim();
      const value = Number(raw);
      const min = name === "quantity" ? 1 : 0;
      const max = LIMITS[name] ?? MAX_VALUE;
      if (raw === "" || !Number.isFinite(value)) errors[name] = "Enter a number.";
      else if (value < min) errors[name] = `Must be ${min} or more.`;
      else if (value > max) errors[name] = `Must be ${max.toLocaleString("en-US")} or less.`;
      else if (name === "quantity" && !Number.isInteger(value)) errors[name] = "Enter a whole number.";
    }
    return errors;
  }

  function calculateCosts(input = {}) {
    const grams = nonNegative(input.grams);
    const filamentPrice = nonNegative(input.filamentPrice);
    const hours = nonNegative(input.hours);
    const watts = nonNegative(input.watts);
    const electricityRate = nonNegative(input.electricityRate);
    const machineRate = nonNegative(input.machineRate);
    const labour = nonNegative(input.labour);
    const other = nonNegative(input.other);
    const failurePercent = Math.min(nonNegative(input.failure), 100);
    const marginPercent = Math.min(nonNegative(input.margin), 99.9);
    const quantity = positiveInteger(input.quantity);

    const material = grams * filamentPrice / 1000;
    const power = watts / 1000 * hours * electricityRate;
    const machine = hours * machineRate;
    const extras = labour + other;
    const base = material + power + machine + extras;
    const failure = base * failurePercent / 100;
    const total = base + failure;
    const margin = marginPercent / 100;
    const price = total / (1 - margin);

    return {
      material,
      power,
      machine,
      extras,
      failure,
      total,
      price,
      profit: price - total,
      margin: marginPercent,
      quantity,
      batchTotal: total * quantity,
      batchPrice: price * quantity,
      batchProfit: (price - total) * quantity
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { calculateCosts, validateInput };
  } else {
    window.PrintCostMath = { calculateCosts, validateInput };
  }
})();
