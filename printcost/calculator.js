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
    module.exports = { calculateCosts };
  } else {
    window.PrintCostMath = { calculateCosts };
  }
})();
