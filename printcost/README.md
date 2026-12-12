# PrintCost

A free, browser-based 3D printing cost calculator. It estimates material, electricity, machine time, labour, overhead and a suggested selling price from a target profit margin.

**Live use:** Open [index.html](index.html) in a modern browser. No build step, server, account or external dependency is required.

## Features

- Filament cost from grams used and price per kilogram
- Electricity estimate from printer wattage, print duration and energy rate
- Machine-time allowance for depreciation and maintenance
- Labour, packaging and other per-print costs
- Failure/waste allowance
- Target profit margin and suggested selling price
- Batch quantity with total batch cost, suggested batch price and estimated batch profit
- INR, USD, EUR and GBP display currencies
- Copyable per-print and batch estimate
- Clear messages for missing or out-of-range entries, with no estimate shown until they are fixed
- Local-first: calculations run in your browser; no values are sent to a server

## Calculation

- Material = filament grams × price per kg ÷ 1,000
- Electricity = printer watts ÷ 1,000 × print hours × electricity rate
- Machine time = print hours × machine hourly allowance
- Base cost = material + electricity + machine time + labour + other costs
- Failure allowance = base cost × failure percentage
- Estimated total per print = base cost + failure allowance
- Suggested selling price per print = estimated total ÷ (1 − target margin)
- Batch cost, batch price and batch profit = the corresponding per-print value × batch quantity

The target margin is a share of the selling price, not a markup on cost. For example, a 25% margin means cost is 75% of the selling price. Batch quantity is a whole number of identical prints; the calculator assumes the entered costs apply to each print.

## Limitations

This is an estimate, not a measurement. Actual printer power draw varies during a print. The machine hourly allowance is entered by the user and should reflect their own purchase price, expected service life and maintenance. Taxes, shipping, marketplace fees and local regulations are not automatically included; add them to other costs where appropriate. Currency selection changes the symbol only; it does not convert exchange rates.

## Run the automated tests

Install Node.js 20 or later, then run these commands from this folder:

```bash
node --test
```

The calculation engine is kept separate from the browser interface so its pricing rules can be tested without a browser. GitHub Actions runs the same tests on pushes and pull requests that change this project.

## Contributing

Issues and pull requests are welcome. Please explain the problem or proposed change, include steps to reproduce bugs, and test the calculator in a current desktop and mobile browser. Keep changes dependency-free unless a dependency is clearly justified.

## Project status

Early MVP. The calculator is functional, but it has not yet undergone independent user testing. Please report bugs and suggest improvements through GitHub Issues.

## Credits and transparency

This project was prepared with AI assistance and published to support practical, transparent open-source learning. The repository owner should review, test and understand changes before representing them as their own work.
