# Model Atlas

A minimal, one-page comparison of 26 popular large language models. It uses one typeface
(Geist), monochrome charts with a single blue accent, hairline rules and plenty of space,
and follows the visitor's light or dark setting.

Open `index.html` in a browser. There's no build step and nothing to install.

## What's on the page

- **Intro**: the headline figures.
- **The map**: one sticky chart that rearranges itself as you scroll through four questions:
  1. the whole field
  2. intelligence against price
  3. speed against latency
  4. progress over time, comparing proprietary and open-weights models
- **Rankings**: by intelligence, speed, price, latency or context.
- **Benchmarks**: a sortable table for GPQA, HLE, SWE-bench, AIME, LiveCodeBench and MMLU-Pro.
- **Compare**: any two models on 11 measures.
- **Cost**: a monthly bill calculator.
- **All models**: a searchable, sortable table, and a panel to paste your own data.

The header lets you highlight one lab or show only open-weights models. Headlines are worked
out from the data, so they stay correct when the numbers change.

## Data

`data.js` holds **indicative** figures compiled from public leaderboards in December 2026.
Leaderboards disagree with each other, and results vary by provider and settings, so check
the figures against [Artificial Analysis](https://artificialanalysis.ai/) or the labs' model
cards before relying on them. To use your own numbers, either:

- edit `data.js`, or
- open **Use your own data** at the bottom of the page and paste JSON. It's saved in your browser only.

## Files

- `index.html`: page structure
- `style.css`: design tokens (light and dark) and layout
- `app.js`: charts, written as plain SVG and HTML with no libraries
- `data.js`: model data
