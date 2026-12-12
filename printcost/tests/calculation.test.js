const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateCosts, validateInput } = require("../calculator.js");

const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < Math.max(1e-9, Math.abs(expected) * 1e-12), `expected ${actual} to be close to ${expected}`);

test("calculates material, electricity, machine time and selling price", () => {
  const result = calculateCosts({
    filamentPrice: 900, grams: 85, hours: 5, watts: 120,
    electricityRate: 8, machineRate: 5, labour: 20, other: 10,
    failure: 5, margin: 35
  });
  closeTo(result.material, 76.5);
  closeTo(result.power, 4.8);
  closeTo(result.machine, 25);
  closeTo(result.extras, 30);
  closeTo(result.failure, 6.815);
  closeTo(result.total, 143.115);
  closeTo(result.price, 143.115 / 0.65);
  closeTo(result.profit, result.price - result.total);
  assert.equal(result.margin, 35);
});

test("treats negative and non-finite inputs as zero", () => {
  const result = calculateCosts({
    filamentPrice: -900, grams: 50, hours: "not a number", watts: 100,
    electricityRate: 8, machineRate: -5, labour: 0, other: 0,
    failure: 0, margin: 0
  });
  assert.equal(result.material, 0);
  assert.equal(result.power, 0);
  assert.equal(result.machine, 0);
  assert.equal(result.total, 0);
  assert.equal(result.price, 0);
});

test("caps failure allowance and margin to safe ranges", () => {
  const result = calculateCosts({
    filamentPrice: 1000, grams: 100, hours: 0, watts: 0,
    electricityRate: 0, machineRate: 0, labour: 0, other: 0,
    failure: 150, margin: 100
  });
  assert.equal(result.failure, 100);
  assert.equal(result.total, 200);
  assert.equal(result.margin, 99.9);
  closeTo(result.price, 200 / 0.001);
});

test("returns zero selling price when all costs are zero", () => {
  const result = calculateCosts({});
  assert.equal(result.total, 0);
  assert.equal(result.price, 0);
});

test("calculates batch cost, suggested batch price and batch profit", () => {
  const single = calculateCosts({
    filamentPrice: 1000, grams: 100, hours: 1, watts: 0,
    electricityRate: 0, machineRate: 0, labour: 0, other: 0,
    failure: 0, margin: 20, quantity: 4
  });
  closeTo(single.total, 100);
  closeTo(single.price, 125);
  closeTo(single.batchTotal, 400);
  closeTo(single.batchPrice, 500);
  closeTo(single.batchProfit, 100);
  assert.equal(single.quantity, 4);
});

test("defaults invalid batch quantities to one and floors fractions", () => {
  assert.equal(calculateCosts({ quantity: 0 }).quantity, 1);
  assert.equal(calculateCosts({ quantity: "invalid" }).quantity, 1);
  assert.equal(calculateCosts({ quantity: 3.8 }).quantity, 3);
});

const validEntry = {
  filamentPrice: "900", grams: "85", hours: "5", watts: "120", electricityRate: "8",
  machineRate: "5", labour: "20", other: "10", failure: "5", margin: "35", quantity: "1"
};

test("accepts valid entries, including boundary values", () => {
  assert.deepEqual(validateInput(validEntry), {});
  assert.deepEqual(validateInput({ ...validEntry, grams: "0", failure: "100", margin: "99.9", other: "1000000000" }), {});
});

test("reports empty, negative, out-of-range and fractional entries", () => {
  const errors = validateInput({ ...validEntry, grams: "", hours: "-1", failure: "101", margin: "150", watts: "1e308", quantity: "2.7" });
  assert.deepEqual(Object.keys(errors).sort(), ["failure", "grams", "hours", "margin", "quantity", "watts"]);
  assert.equal(errors.quantity, "Enter a whole number.");
  assert.equal(validateInput({ ...validEntry, quantity: "0" }).quantity, "Must be 1 or more.");
});
