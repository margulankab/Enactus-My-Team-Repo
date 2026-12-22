# Model Atlas

An AI model intelligence app: 25 current large language models from 11 labs (Anthropic, OpenAI,
Google, xAI, Meta, Alibaba, DeepSeek, Moonshot AI, Mistral, Z.ai and MiniMax), shown with their
logos, plus an AI news page.

Open `index.html` in a browser. There's no build step and nothing to install.

## Pages

- **Overview**: an animated neural map (labs are cells, models orbit them as satellite neurons
  and signals fire between them), headline figures, top picks, the top 10, the latest news and
  a release timeline.
- **Leaderboard**: a sortable table with logos, filterable by lab, open weights or text, with
  checkboxes to add models to the comparison.
- **Charts**: logo-marker charts that animate between intelligence and price, coding and price,
  speed and latency, and progress over time, plus a sortable benchmark heatmap.
- **Compare**: a radar chart and a side-by-side table for up to three models.
- **Finder**: weight intelligence, coding, agents, speed, price and context (or start from a
  preset), set limits on price, context and open weights, and get a ranked list with reasons.
  Includes a monthly cost calculator.
- **News**: AI news by topic (models, open source, policy, business, products, safety) with
  search, a source link on every story, links to the models each story mentions, and a list of
  new models.

Every model opens a profile with ranks, benchmarks, prices, typical cost and related news. The
search box in the header finds any model. Headlines are worked out from the data, so they stay
correct when the numbers change.

## Data

`data.js`, retrieved 22 December 2026:

- **Intelligence index, benchmark scores, output speed and time to first token**:
  [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models). Each model is shown
  at its highest-scoring reasoning setting, and speed and latency are measured at that setting,
  so heavy reasoning settings show long waits before the first answer token.
- **Release date, context window and list price on the lab's own API**: [models.dev](https://models.dev).

`news.js` holds the news stories, each with its date, topic and source link. Stories marked
`reported` come from secondary roundups and could not be checked against a primary announcement.

To refresh the numbers, re-download both sources and regenerate `data.js`, or paste your own
JSON into **Use your own data** in the footer (saved in your browser only).

## Files

- `index.html`: page structure
- `style.css`: styles
- `app.js`: routing, the neural map (canvas), charts (SVG) and all interactions, with no libraries
- `data.js`: model data
- `news.js`: news stories
- `logos.js`: company and model logos from [LobeHub Icons](https://github.com/lobehub/lobe-icons)
  (MIT licence), embedded as data URIs. The logos are trademarks of their owners and are used
  only to identify each lab and model.
