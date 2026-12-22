# Model Atlas

An interactive comparison of 26 popular large language models from 11 labs, shown with each
company's real logo. It has a dark, bioluminescent "neural" look.

Open `index.html` in a browser. There's no build step and nothing to install.

## Features

- **Neural map** (hero): every lab is a living cell with its logo, and its models orbit it as
  satellite neurons. Signals fire along the connections and set off cascades, and neurons near
  the cursor fire too. Hover for stats; select a model to open its profile, or a lab to filter
  the whole page to it. You can size the models by intelligence, speed or value.
- **Global search** in the header: type a model's name and press Enter to open its profile.
- **Top picks**: smartest, best value, best at coding, fastest, cheapest, longest context and
  best open-weights model.
- **Model finder**: weight intelligence, coding, maths, speed, price and context (or start from
  a preset such as Coding agent or Chatbot at scale), set limits on price, context and open
  weights, and get a ranked list with match scores and reasons.
- **Leaderboard**: a sortable table with logos, filterable by lab, open weights or text, with
  checkboxes to add models to the comparison.
- **Charts** with logo markers that animate between four views: intelligence and price, coding
  and price, speed and latency, and progress over time.
- **Compare**: a radar chart and a side-by-side table for up to three models, with the best
  value in each row highlighted.
- **Benchmarks**: a sortable heatmap.
- **Cost calculator**: a monthly bill for your token volume and input/output mix.
- **Model profile** drawer: ranks, benchmarks, price breakdown and typical cost.
- **Use your own data**: paste JSON, saved in your browser only.

## Data

`data.js` holds **indicative** figures compiled from public leaderboards in December 2026.
Leaderboards disagree with each other, and results vary by provider and settings, so check
the figures against [Artificial Analysis](https://artificialanalysis.ai/) or the labs' model
cards before relying on them. To use your own numbers, either:

- edit `data.js`, or
- open **Use your own data** at the bottom of the page and paste JSON. It's saved in your browser only.

## Files

- `index.html`: page structure
- `style.css`: styles
- `app.js`: the neural map (canvas), charts (SVG) and all interactions, with no libraries
- `data.js`: model data
- `logos.js`: company and model logos from [LobeHub Icons](https://github.com/lobehub/lobe-icons)
  (MIT licence), embedded as data URIs. The logos are trademarks of their owners and are used
  only to identify each lab and model.
