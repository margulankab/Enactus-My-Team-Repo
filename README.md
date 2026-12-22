# Model Atlas

A one-page, animated site that compares 26 popular large language models. It has a black
background, glowing colours for each lab, wide Unbounded display type, and motion throughout.

Open `index.html` in a browser. There's no build step and nothing to install.

## What's on the page

- **Hero**: an animated star field in which every model is a star, sized by intelligence and coloured by lab; the stars drift and follow the cursor. Headline figures count up on load.
- **Ticker**: a scrolling ribbon of every model and its score.
- **The map**: one sticky chart that rearranges itself as you scroll through four questions:
  1. the whole field
  2. intelligence against price, with the "smarter and cheaper" corner marked
  3. speed against latency
  4. the frontier over time, with proprietary and open-weights step lines that draw themselves
- **Leaderboard**: glowing bars that grow into view, ranked by intelligence, speed, price, latency or context.
- **Benchmarks**: the top five for each test as cards, plus a sortable heatmap.
- **Compare**: pick any two models and see who wins on 11 measures.
- **Cost**: a monthly bill calculator.
- **All models**: a sortable table, and a panel to paste your own data.

A floating dock at the bottom of the screen highlights a lab, filters to open weights, or
searches. Every chart updates. Headlines are worked out from the data, so they stay correct
when the numbers change. Motion stops when the visitor's system asks for reduced motion.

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
