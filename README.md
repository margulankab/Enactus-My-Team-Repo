# Model Atlas

A one-page site that compares 26 popular large language models, styled as a set of
scientific plates: white paper, the Literata serif, prussian blue and carmine ink.

Open `index.html` in a browser. There's no build step and nothing to install.

## Plates

1. **Intelligence against price**: a log-scale scatter with labels placed automatically, and the "smarter and cheaper than the median" corner shaded
2. **Ranking**: sorted bars by intelligence, speed, price, latency or context window
3. **Speed against latency**: output tokens per second against time to first token
4. **Benchmark scores**: a sortable heatmap for GPQA, HLE, SWE-bench, AIME, LiveCodeBench and MMLU-Pro
5. **The frontier over time**: step lines for the best proprietary and open-weights score, with the gap between them
6. **Monthly cost**: a calculator for token volume and input/output mix
7. **Head to head**: pick any two models and see them compared on 11 measures
8. **All models**: a sortable table of every field

Headlines are worked out from the data, so they stay correct when the numbers change.
Highlight a lab, search, or show only open-weights models, and every plate updates.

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
