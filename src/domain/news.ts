// AI news, compiled 2026-12-22 from the linked reports. Every story links its source; `reported` marks a story that
// comes from a secondary roundup and could not be checked against a primary announcement. `models` are ids from data.ts.
import type { Story } from "./model";

export const NEWS: readonly Story[] = [
  {
    "id": "n1",
    "date": "2026-12-21",
    "topic": "Models",
    "lab": "Anthropic",
    "title": "Anthropic releases Claude Opus 5.6 and Sonnet 5.6",
    "summary": "Both models launch at unchanged prices: $4 and $20 per million input and output tokens for Opus 5.6, $2 and $10 for Sonnet 5.6. Sonnet 5.6 becomes the default on the free plan, and Opus 5.6 was held back until its safeguards were strengthened.",
    "source": "SiliconANGLE",
    "url": "https://siliconangle.com/2026/12/21/anthropic-ships-claude-opus-5-6-and-sonnet-5-6-amid-backlash-over-its-pretraining-block/",
    "more": [
      [
        "9to5Mac",
        "https://9to5mac.com/2026/12/21/claude-opus-5-6-sonnet-5-6/"
      ]
    ],
    "models": [
      "claude-opus-5-6",
      "claude-sonnet-5-6"
    ],
    "reported": false,
    "when": null
  },
  {
    "id": "n2",
    "date": "2026-12-21",
    "topic": "Products",
    "lab": null,
    "title": "Robinhood connects its trading platform to AI agents",
    "summary": "Robinhood linked its platform to agents from ChatGPT, Grok and Muse, while warning users that they could lose money.",
    "source": "The Rio Rundown",
    "url": "https://riorundown.substack.com/p/ai-news-dec-21-2026-ai-agents-safety",
    "reported": true,
    "models": [],
    "more": [],
    "when": null
  },
  {
    "id": "n3",
    "date": "2026-12-20",
    "topic": "Policy",
    "lab": null,
    "title": "US Senate passes AI chip export controls",
    "summary": "The Senate approved a package that combines the AI Overwatch Act, the Chip Security Act and the MATCH Act, aimed at keeping advanced AI chips from China. The bill now goes to the House.",
    "source": "CNBC",
    "url": "https://www.cnbc.com/2026/12/20/senate-passed-chip-export-control-bills-nvidia-scandal-china.html",
    "more": [
      [
        "Bloomberg",
        "https://www.bloomberg.com/news/articles/2026-12-20/chips-export-controls-pass-us-senate-head-to-house-for-votes"
      ],
      [
        "The Hill",
        "https://thehill.com/policy/technology/6293375-senate-passes-ai-chip-export-controls/"
      ]
    ],
    "models": [],
    "reported": false,
    "when": null
  },
  {
    "id": "n4",
    "date": "2026-12-20",
    "topic": "Products",
    "lab": "Anthropic",
    "title": "Claude's Salesforce integration reaches general availability",
    "summary": "Anthropic made the integration generally available to Claude Team and Enterprise customers.",
    "source": "Lilach Bullock",
    "url": "https://www.lilachbullock.com/ai-news-this-week-for-small-business-20-december-2026/",
    "reported": true,
    "models": [],
    "more": [],
    "when": null
  },
  {
    "id": "n5",
    "date": "2026-12-18",
    "topic": "Models",
    "lab": "Google",
    "title": "Google launches Gemini Helium",
    "summary": "Helium is a fast multimodal model priced at $1.50 and $7.50 per million input and output tokens. It replaces Gemini 4 Hydrogen as Google's workhorse tier, and Google estimates it cuts the cost of coding tasks by 20 to 30 per cent.",
    "source": "VentureBeat",
    "url": "https://venturebeat.com/technology/google-launches-new-faster-more-capable-low-end-ai-model-gemini-helium-at-1-50-7-50-and-251-tokens-per-second",
    "more": [
      [
        "Yahoo Finance",
        "https://finance.yahoo.com/technology/article/google-rolls-out-a-faster-cheaper-gemini-model-as-the-ai-race-shifts-to-price-160000046.html"
      ]
    ],
    "models": [
      "gemini-helium",
      "gemini-4-hydrogen"
    ],
    "reported": false,
    "when": null
  },
  {
    "id": "n6",
    "date": "2026-12-17",
    "topic": "Open source",
    "lab": "Mistral",
    "title": "Mistral releases Mistral 5 Flash and Mistral 5 Nano as open weights",
    "summary": "The two preview models ship under Mistral's own Ecosystem Open-Weight licence, a modified MIT licence, and are pitched against DeepSeek and Kimi.",
    "source": "Startup Fortune",
    "url": "https://startupfortune.com/mistral-releases-nano-and-flash-5-open-models-to-take-on-deepseek-and-kimi/",
    "models": [
      "mistral-5-flash",
      "mistral-5-nano"
    ],
    "more": [],
    "reported": false,
    "when": null
  },
  {
    "id": "n7",
    "date": "2026-12-16",
    "topic": "Policy",
    "lab": "Google",
    "title": "Google to pay $1 billion to settle FTC charges over Gemini and children",
    "summary": "The FTC said Google agreed to a record penalty over enabling its Gemini chatbot by default for young users.",
    "source": "Remy",
    "url": "https://goremy.ai/blog/articles/ai-news-this-week-2026-12-17",
    "reported": true,
    "models": [],
    "more": [],
    "when": null
  },
  {
    "id": "n8",
    "date": "2026-12-15",
    "topic": "Policy",
    "lab": null,
    "when": "Week of 14 Dec",
    "title": "Four US states sue major AI developers",
    "summary": "The attorneys general of Rhode Island, Kentucky, New Mexico and New Hampshire sued AI developers including OpenAI, Google, Meta, Anthropic and DeepSeek in federal court in Rhode Island.",
    "source": "AI News Brief",
    "url": "https://www.ai-news-brief.info/ai-news-brief-roundup-week-51-2026-four-states-sue-ai-labs-as-skydive-and-chip-smuggling-dominate/",
    "reported": true,
    "models": [],
    "more": []
  },
  {
    "id": "n9",
    "date": "2026-12-14",
    "topic": "Open source",
    "lab": "DeepSeek",
    "title": "DeepSeek V4.1 Flash arrives as open weights under the MIT licence",
    "summary": "DeepSeek shipped V4.1-Flash-1214 as a drop-in replacement across its web app, mobile app and developer API, and published the weights.",
    "source": "VentureBeat",
    "url": "https://venturebeat.com/technology/deepseek-v4-1-flash-1214-arrives-as-open-weights-under-mit-license-with-autonomous-desktop-control",
    "models": [
      "deepseek-v4-1-flash"
    ],
    "more": [],
    "reported": false,
    "when": null
  },
  {
    "id": "n10",
    "date": "2026-12-11",
    "topic": "Models",
    "lab": "OpenAI",
    "title": "OpenAI launches GPT-6.3 Astra as its new flagship",
    "summary": "It is priced at $8 and $40 per million input and output tokens, is the first Astra model to take audio and video directly, and adds a persistent mode for long-running work. Plus, Pro and Business subscribers get three times their previous usage.",
    "source": "Fortune",
    "url": "https://fortune.com/2026/12/11/openai-launches-new-frontier-model-gpt-6-3-ceo-sam-altman-says-it-is-not/",
    "more": [
      [
        "MacRumors",
        "https://www.macrumors.com/2026/12/11/openai-gpt-6-3-astra/"
      ]
    ],
    "models": [
      "gpt-6-3-astra"
    ],
    "reported": false,
    "when": null
  },
  {
    "id": "n11",
    "date": "2026-12-10",
    "topic": "Safety",
    "lab": null,
    "when": "Week of 6 Dec",
    "title": "Microsoft's Brad Smith calls for government testing of frontier models",
    "summary": "Microsoft's president argued that advanced models should be tested by government before release.",
    "source": "NoloWiz",
    "url": "https://nolowiz.com/top-ai-news-of-the-week-december-6-december-13-2026/",
    "reported": true,
    "models": [],
    "more": []
  },
  {
    "id": "n12",
    "date": "2026-12-10",
    "topic": "Business",
    "lab": "Anthropic",
    "when": "Week of 6 Dec",
    "title": "Time names Dario Amodei its 2026 Person of the Year",
    "summary": "Anthropic's chief executive was named Time's Person of the Year.",
    "source": "NoloWiz",
    "url": "https://nolowiz.com/top-ai-news-of-the-week-december-6-december-13-2026/",
    "reported": true,
    "models": [],
    "more": []
  },
  {
    "id": "n13",
    "date": "2026-12-08",
    "topic": "Models",
    "lab": "Meta",
    "title": "Meta releases Muse Ember 1.1",
    "summary": "Meta says its smallest Muse model now costs roughly half as much per task as Muse Ember 1.0. It is available only through Meta's hosted API, without open weights.",
    "source": "MarkTechPost",
    "url": "https://www.marktechpost.com/2026/12/09/meta-muse-ember-1-1-release/",
    "models": [
      "muse-ember-1-1"
    ],
    "more": [],
    "reported": false,
    "when": null
  },
  {
    "id": "n14",
    "date": "2026-12-04",
    "topic": "Open source",
    "lab": "Alibaba",
    "title": "Alibaba opens the weights of Qwen4 35B A3B",
    "summary": "It is the first Qwen 4 model released with open weights, following the proprietary Qwen4 Max in November.",
    "source": "DEV Community",
    "url": "https://dev.to/aicheap/model-watch-2026-12-11-qwen4-35b-a3b-goes-open-weight-minimax-m4-hits-274t-muse-ember-11-and-1hmd",
    "reported": true,
    "models": [
      "qwen4-35b-a3b",
      "qwen4-max"
    ],
    "more": [],
    "when": null
  },
  {
    "id": "n15",
    "date": "2026-12-03",
    "topic": "Business",
    "lab": null,
    "title": "Cognition raises about $3 billion at a $78 billion valuation",
    "summary": "The AI coding company's round was the largest AI funding deal reported in early December.",
    "source": "Wikipedia (citing Reuters)",
    "url": "https://en.wikipedia.org/wiki/Cognition_AI",
    "models": [],
    "more": [],
    "reported": false,
    "when": null
  },
  {
    "id": "n16",
    "date": "2026-12-03",
    "topic": "Models",
    "lab": "MiniMax",
    "title": "MiniMax releases MiniMax-M4",
    "summary": "The new flagship has a one-million-token context window and always-on reasoning, and lists at $0.80 and $3.10 per million input and output tokens.",
    "source": "LLM Stats",
    "url": "https://llm-stats.com/models/compare/minimax-m4-vs-muse-ember-1.1",
    "reported": true,
    "models": [
      "minimax-m4"
    ],
    "more": [],
    "when": null
  },
  {
    "id": "n17",
    "date": "2026-12-02",
    "topic": "Policy",
    "lab": null,
    "title": "EU AI Act ban on non-consensual intimate deepfakes takes effect",
    "summary": "The ban on AI systems that generate non-consensual sexual or intimate content began to apply, along with a deadline for marking AI-generated content.",
    "source": "Shadow AI Policy",
    "url": "https://shadowaipolicy.com/blog/ai-policy-news-december-3-2026",
    "reported": true,
    "models": [],
    "more": [],
    "when": null
  },
  {
    "id": "n18",
    "date": "2026-11-18",
    "topic": "Models",
    "lab": "Google",
    "title": "Google introduces Gemini 4 Neon",
    "summary": "Google's mid-tier Gemini 4 model is priced at $3 and $15 per million input and output tokens with a one-million-token context window, aimed at software engineering, knowledge work and science.",
    "source": "Google",
    "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/",
    "models": [
      "gemini-4-neon"
    ],
    "more": [],
    "reported": false,
    "when": null
  }
];
