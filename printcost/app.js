(() => {
  "use strict";
  const form = document.querySelector("#calculator");
  const ids = ["currency","filamentPrice","grams","hours","watts","electricityRate","machineRate","labour","other","failure","margin","quantity"];
  const el = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
  const output = id => document.getElementById(id);
  const money = value => el.currency.value + value.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});

  const fields = ids.filter(id => id !== "currency");
  const resultIds = ["sellingPrice","materialCost","powerCost","machineCost","extrasCost","failureCost","totalCost","profit","marginLabel","batchCost","batchPrice","batchProfit","batchQuantity"];
  const copyButton = output("copyQuote");
  let announceTimer;

  // Each field gets its own message element, linked for screen readers.
  for (const id of fields) {
    const message = document.createElement("span");
    message.id = id + "Error";
    message.className = "field-error";
    message.hidden = true;
    el[id].after(message);
    // Keep the message out of the input's accessible name.
    message.setAttribute("aria-hidden", "true");
    el[id].setAttribute("aria-describedby", message.id);
  }

  // Announce one short summary after typing pauses, not the whole panel.
  function announce(text) {
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { output("announcement").textContent = text; }, 700);
  }

  function calculate() {
    const values = Object.fromEntries(fields.map(id => [id, el[id].value]));
    const errors = window.PrintCostMath.validateInput(values);
    for (const id of fields) {
      const message = output(id + "Error");
      message.textContent = errors[id] || "";
      message.hidden = !errors[id];
      el[id].setAttribute("aria-invalid", String(Boolean(errors[id])));
    }
    const invalid = Object.keys(errors).length > 0;
    copyButton.disabled = invalid;
    output("copyStatus").textContent = invalid ? "Fix the highlighted fields to see an estimate." : "";
    if (invalid) {
      for (const id of resultIds) output(id).textContent = "—";
      announce("Estimate unavailable. Fix the highlighted fields.");
      return null;
    }
    const result = window.PrintCostMath.calculateCosts(values);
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
    announce("Suggested price per print " + money(result.price) + ", batch price " + money(result.batchPrice));
    return result;
  }

  form.addEventListener("input", calculate);
  form.addEventListener("change", calculate);
  form.addEventListener("reset", () => setTimeout(calculate, 0));

  document.getElementById("copyQuote").addEventListener("click", async () => {
    const result = calculate();
    if (!result) return;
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
