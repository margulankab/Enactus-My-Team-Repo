# Model Atlas

An app for comparing current large language models: 25 models from 11 labs (Anthropic, OpenAI, Google, xAI, Meta, Alibaba,
DeepSeek, Moonshot AI, Mistral, Z.ai and MiniMax), with their logos, sourced figures and an AI news reader.

It is built with the **struq-ui** design system ([struqapp/struq-design](https://github.com/struqapp/struq-design), the
`struq-ui` skill): React 19, Vite and TypeScript, the struq-ui starter kit in `src/kit`, the warm-cream light theme and the
neutral-grey dark theme, one typeface (Onest) and one easing curve.

## Run it

```bash
npm ci
```

```bash
npm run dev
```

Other scripts:

- `npm run build` writes the static site to `dist/`. It uses relative paths, so it can be served from any folder.
- `npm run typecheck` runs TypeScript.
- `npm run check` runs `canon-check`, struq-ui's static gate (no raw colours, gradients, shadows, glass, bold weights, uppercase or small text).
- `npm run proof` builds, serves and runs the kit's Playwright proof over every route, fixture, width and theme, listed in
  `proof.routes.json`. The config asks for Google Chrome; on a machine with only Playwright's Chromium, point
  `launchOptions.executablePath` at it in a local copy of `playwright.config.ts`.

## Screens

| Address | Screen | What it answers |
|---|---|---|
| `/` | Overview | Which models lead, and what do they cost? Eight figure tiles, the value map (intelligence against price), the smartest, best-value and fastest models, the latest news, new releases and the best model per lab. |
| `/models` | Models | Every model in a list with an inspector: filter by weights and lab, search, sort any column, select several. `c` adds to compare, Enter opens the model's page. |
| `/model?open=<id>` | Model | One model: its figures, benchmarks, news and the lab's other models, with a pager through the list. Esc goes back. |
| `/compare` | Compare | Up to three models side by side on 14 measures. The best in each row is in strong ink. |
| `/finder` | Finder | Rank every model by what matters to you (presets or four levels per measure), within price, context and weights limits, with a monthly cost at your volume. |
| `/news` | News | AI stories in a three-pane reader by topic, each with its sources and links to the models it mentions. |
| `/settings` | Settings | Theme and density, a CSV export of every model, and the data sources. |

Everywhere: Ctrl+K (Cmd+K) opens the palette (places, every model, every story), `?` lists the shortcuts, and Ctrl+Z undoes
the last change.

## Code

- `src/domain/`: everything that knows the subject. `data.ts` (the models), `news.ts` (the stories), `logos.ts`, `registry.ts`
  (every status, topic, figure, section and place, with one glyph and one word each), the stores, columns, actions, finder
  scoring and the CSV export.
- `src/screens/`: one file per screen, listed in `screens/index.tsx`.
- `src/app/`: router, formatter (British English, US dollars), small stores and the search field.
- `src/kit/`: the struq-ui kit, copied unchanged from the skill. Tokens, components, meanings, motion and the gates.

## Data

`src/domain/data.ts`, retrieved 22 December 2026:

- **Intelligence index, benchmark scores, output speed and time to first token** come from
  [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models). Each model is shown at its highest-scoring
  reasoning setting, and speed and latency are measured at that setting.
- **Release dates, context windows and list prices on each lab's own API** come from [models.dev](https://models.dev).

`src/domain/news.ts` gives every story its date, topic and source link. Stories marked `reported` come from secondary roundups.

Logos are from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT licence). They are trademarks of their owners and
are used only to identify each lab and model.

## Notes for review

Canon gaps (`// canon-gap:` in the code), where the kit has no value and the nearest tokens are used:

- `src/app/fmt.ts`: the kit's money format is euros only; prices here are US dollars.
- `src/screens/Scatter.tsx`: the kit has no scatter chart. The value map is drawn with the kit's chart tokens.
- `src/screens/lists.css`: the model list lowers the kit's minimum name width, so the list fits a 360 px phone.

The 13 `canon-allow` comments that `npm run check` lists are all inside the kit itself (vendor brand colours and scroll-edge
masks). There are none in the app's code.

Choices that differ from the scaffold: there is no sign-in (Model Atlas is a public site), the locale is English, and a model
list draws named rows with the kit's `Meter` instead of `RankList` or `Bars`, whose two-word label budget is meant for short
category names rather than model names.
