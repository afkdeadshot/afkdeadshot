(() => {
  const form = document.querySelector("#calculator");
  const ids = ["currency","filamentPrice","grams","hours","watts","electricityRate","machineRate","labour","other","failure","margin"];
  const el = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
  const output = id => document.getElementById(id);
  const number = id => Math.max(0, Number(el[id].value) || 0);
  const money = value => el.currency.value + value.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  function calculate() {
    const material = number("grams") * number("filamentPrice") / 1000;
    const power = number("watts") / 1000 * number("hours") * number("electricityRate");
    const machine = number("hours") * number("machineRate");
    const extras = number("labour") + number("other");
    const base = material + power + machine + extras;
    const failure = base * Math.min(number("failure"),100) / 100;
    const total = base + failure;
    const margin = Math.min(number("margin"),99.9) / 100;
    const price = total / (1-margin);
    const profit = price-total;
    output("sellingPrice").textContent=money(price);
    output("materialCost").textContent=money(material);
    output("powerCost").textContent=money(power);
    output("machineCost").textContent=money(machine);
    output("extrasCost").textContent=money(extras);
    output("failureCost").textContent=money(failure);
    output("totalCost").textContent=money(total);
    output("profit").textContent=money(profit);
    output("marginLabel").textContent=(margin*100).toFixed(1)+"%";
    return {material,power,machine,extras,failure,total,price,profit,margin:margin*100};
  }
  form.addEventListener("input",calculate);
  form.addEventListener("change",calculate);
  form.addEventListener("reset",()=>setTimeout(()=>{output("copyStatus").textContent="";calculate();},0));
  document.getElementById("copyQuote").addEventListener("click",async()=>{
    const r=calculate(), c=el.currency.value;
    const quote=["PrintCost estimate","Estimated cost: "+c+r.total.toFixed(2),"Suggested selling price: "+c+r.price.toFixed(2),"Estimated profit: "+c+r.profit.toFixed(2),"Target margin: "+r.margin.toFixed(1)+"%","Calculated with PrintCost — https://github.com/afkdeadshot/afkdeadshot/tree/main/printcost"].join("\n");
    const status=output("copyStatus");
    try { await navigator.clipboard.writeText(quote);status.textContent="Estimate copied to clipboard."; }
    catch { status.textContent="Clipboard access unavailable. Select and copy the displayed figures."; }
  });
  calculate();
})();