(() => {
  "use strict";
  const form = document.querySelector("#calculator");
  const ids = ["currency","filamentPrice","grams","hours","watts","electricityRate","machineRate","labour","other","failure","margin","quantity"];
  const el = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
  const output = id => document.getElementById(id);
  const money = value => el.currency.value + value.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});

  function calculate() {
    const result = window.PrintCostMath.calculateCosts({
      filamentPrice: el.filamentPrice.value,
      grams: el.grams.value,
      hours: el.hours.value,
      watts: el.watts.value,
      electricityRate: el.electricityRate.value,
      machineRate: el.machineRate.value,
      labour: el.labour.value,
      other: el.other.value,
      failure: el.failure.value,
      margin: el.margin.value,
      quantity: el.quantity.value
    });
    output("sellingPrice").textContent = money(result.price);
    output("materialCost").textContent = money(result.material);
    output("powerCost").textContent = money(result.power);
    output("machineCost").textContent = money(result.machine);
    output("extrasCost").textContent = money(result.extras);
    output("failureCost").textContent = money(result.failure);
    output("totalCost").textContent = money(result.total);
    output("profit").textContent = money(result.profit);
    output("marginLabel").textContent = result.margin.toFixed(1) + "%";
    output("batchCost").textContent = money(result.batchTotal);
    output("batchPrice").textContent = money(result.batchPrice);
    output("batchProfit").textContent = money(result.batchProfit);
    output("batchQuantity").textContent = result.quantity.toLocaleString();
    return result;
  }

  form.addEventListener("input", calculate);
  form.addEventListener("change", calculate);
  form.addEventListener("reset", () => setTimeout(() => {
    output("copyStatus").textContent = "";
    calculate();
  }, 0));

  document.getElementById("copyQuote").addEventListener("click", async () => {
    const result = calculate();
    const currency = el.currency.value;
    const quote = [
      "PrintCost estimate",
      "Quantity: " + result.quantity,
      "Estimated cost per print: " + currency + result.total.toFixed(2),
      "Suggested price per print: " + currency + result.price.toFixed(2),
      "Estimated batch cost: " + currency + result.batchTotal.toFixed(2),
      "Suggested batch price: " + currency + result.batchPrice.toFixed(2),
      "Estimated batch profit: " + currency + result.batchProfit.toFixed(2),
      "Target margin: " + result.margin.toFixed(1) + "%",
      "Calculated with PrintCost — https://github.com/afkdeadshot/afkdeadshot/tree/main/printcost"
    ].join("\n");
    const status = output("copyStatus");
    try {
      await navigator.clipboard.writeText(quote);
      status.textContent = "Estimate copied to clipboard.";
    } catch {
      status.textContent = "Clipboard access unavailable. Select and copy the displayed figures.";
    }
  });

  calculate();
})();
