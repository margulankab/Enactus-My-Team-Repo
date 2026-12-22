// Indicative figures, compiled from public leaderboards in December 2026.
// Providers, settings and dates change the numbers: replace them with your own
// measurements here, or paste JSON in the "Use your own data" panel on the page.
//
// Fields
//   index    composite intelligence index, 0-100
//   pin/pout price in US$ per million input / output tokens
//   speed    median output tokens per second
//   ttft     seconds to first token
//   context  context window, thousands of tokens
//   bench    percentage scores on individual benchmarks
window.MODELS = [
  { name: "Claude Fable 5.2", lab: "Anthropic", released: "2026-11", open: false, index: 65, pin: 8, pout: 40, speed: 110, ttft: 3.2, context: 1000,
    bench: { gpqa: 91, hle: 41, swe: 83, aime: 98, lcb: 89, mmlu: 91 } },
  { name: "GPT-6.3 Astra", lab: "OpenAI", released: "2026-11", open: false, index: 64, pin: 4, pout: 24, speed: 140, ttft: 6.8, context: 400,
    bench: { gpqa: 92, hle: 43, swe: 80, aime: 99, lcb: 90, mmlu: 90 } },
  { name: "Gemini 4 Neon", lab: "Google", released: "2026-11", open: false, index: 63, pin: 3, pout: 15, speed: 150, ttft: 4.5, context: 2000,
    bench: { gpqa: 91, hle: 39, swe: 78, aime: 97, lcb: 87, mmlu: 90 } },
  { name: "Claude Opus 5.6", lab: "Anthropic", released: "2026-10", open: false, index: 62, pin: 5, pout: 25, speed: 116, ttft: 2.4, context: 1000,
    bench: { gpqa: 88, hle: 35, swe: 84, aime: 94, lcb: 85, mmlu: 90 } },
  { name: "Grok 4.20", lab: "xAI", released: "2026-09", open: false, index: 61, pin: 3, pout: 15, speed: 210, ttft: 5.2, context: 2000,
    bench: { gpqa: 89, hle: 36, swe: 74, aime: 96, lcb: 84, mmlu: 88 } },
  { name: "Claude Sonnet 5.6", lab: "Anthropic", released: "2026-10", open: false, index: 58, pin: 3, pout: 15, speed: 95, ttft: 1.6, context: 1000,
    bench: { gpqa: 85, hle: 30, swe: 81, aime: 91, lcb: 82, mmlu: 88 } },
  { name: "Gemini 4 Hydrogen", lab: "Google", released: "2026-09", open: false, index: 54, pin: 0.5, pout: 3, speed: 166, ttft: 1.1, context: 1000,
    bench: { gpqa: 83, hle: 26, swe: 70, aime: 90, lcb: 79, mmlu: 86 } },
  { name: "Gemini 3.8 Flash", lab: "Google", released: "2026-08", open: false, index: 50, pin: 0.3, pout: 2.5, speed: 302, ttft: 0.6, context: 1000,
    bench: { gpqa: 81, hle: 21, swe: 66, aime: 88, lcb: 75, mmlu: 85 } },
  { name: "Claude Haiku 5.5", lab: "Anthropic", released: "2026-07", open: false, index: 47, pin: 1, pout: 5, speed: 254, ttft: 0.7, context: 200,
    bench: { gpqa: 76, hle: 17, swe: 68, aime: 82, lcb: 71, mmlu: 83 } },
  { name: "Kimi K2 Thinking", lab: "Moonshot", released: "2025-11", open: true, index: 45, pin: 0.6, pout: 2.5, speed: 60, ttft: 2.1, context: 256,
    bench: { gpqa: 79, hle: 22, swe: 66, aime: 90, lcb: 76, mmlu: 84 } },
  { name: "DeepSeek V3.2", lab: "DeepSeek", released: "2025-12", open: true, index: 42, pin: 0.28, pout: 0.42, speed: 32, ttft: 1.8, context: 128,
    bench: { gpqa: 80, hle: 19, swe: 67, aime: 89, lcb: 74, mmlu: 85 } },
  { name: "MiniMax M2", lab: "MiniMax", released: "2025-10", open: true, index: 41, pin: 0.3, pout: 1.2, speed: 105, ttft: 1.4, context: 205,
    bench: { gpqa: 77, hle: 15, swe: 68, aime: 82, lcb: 72, mmlu: 82 } },
  { name: "GLM-4.6", lab: "Zhipu", released: "2025-09", open: true, index: 40, pin: 0.6, pout: 2.2, speed: 85, ttft: 0.9, context: 200,
    bench: { gpqa: 78, hle: 14, swe: 66, aime: 84, lcb: 70, mmlu: 83 } },
  { name: "gpt-oss-120b", lab: "OpenAI", released: "2025-08", open: true, index: 33, pin: 0.15, pout: 0.6, speed: 320, ttft: 0.5, context: 131,
    bench: { gpqa: 78, hle: 17, swe: 47, aime: 85, lcb: 64, mmlu: 81 } },
  { name: "Mistral Large 3", lab: "Mistral", released: "2025-12", open: true, index: 30, pin: 0.5, pout: 1.5, speed: 55, ttft: 0.5, context: 256,
    bench: { gpqa: 68, hle: 9, swe: 50, aime: 60, lcb: 54, mmlu: 81 } },
  { name: "Qwen3 235B A22B", lab: "Alibaba", released: "2025-07", open: true, index: 30, pin: 0.22, pout: 0.88, speed: 70, ttft: 1.0, context: 256,
    bench: { gpqa: 70, hle: 10, swe: 45, aime: 70, lcb: 58, mmlu: 80 } },
  { name: "Muse Ember 1.1", lab: "Meta", released: "2026-10", open: false, index: 28, pin: 0.07, pout: 0.35, speed: 220, ttft: 0.4, context: 512,
    bench: { gpqa: 66, hle: 8, swe: 44, aime: 62, lcb: 52, mmlu: 79 } },
  { name: "Mistral Medium 3.1", lab: "Mistral", released: "2025-08", open: false, index: 26, pin: 0.4, pout: 2, speed: 95, ttft: 0.45, context: 128,
    bench: { gpqa: 61, hle: 7, swe: 42, aime: 50, lcb: 47, mmlu: 78 } },
  { name: "Qwen4 35B A3B", lab: "Alibaba", released: "2026-09", open: true, index: 24, pin: 0.08, pout: 0.3, speed: 240, ttft: 0.4, context: 256,
    bench: { gpqa: 64, hle: 7, swe: 40, aime: 58, lcb: 50, mmlu: 76 } },
  { name: "Llama 4 Maverick", lab: "Meta", released: "2025-04", open: true, index: 18, pin: 0.17, pout: 0.6, speed: 160, ttft: 0.45, context: 1000,
    bench: { gpqa: 67, hle: 5, swe: 31, aime: 39, lcb: 40, mmlu: 81 } },
  { name: "Claude Opus 4.5", lab: "Anthropic", released: "2025-11", open: false, index: 53, pin: 5, pout: 25, speed: 60, ttft: 2.2, context: 200,
    bench: { gpqa: 87, hle: 28, swe: 81, aime: 93, lcb: 84, mmlu: 90 } },
  { name: "Gemini 3 Pro", lab: "Google", released: "2025-11", open: false, index: 52, pin: 2, pout: 12, speed: 125, ttft: 6.0, context: 1000,
    bench: { gpqa: 91, hle: 37, swe: 76, aime: 95, lcb: 87, mmlu: 90 } },
  { name: "Claude Sonnet 4.5", lab: "Anthropic", released: "2025-09", open: false, index: 47, pin: 3, pout: 15, speed: 70, ttft: 1.8, context: 1000,
    bench: { gpqa: 83, hle: 17, swe: 77, aime: 88, lcb: 71, mmlu: 87 } },
  { name: "GPT-5", lab: "OpenAI", released: "2025-08", open: false, index: 46, pin: 1.25, pout: 10, speed: 95, ttft: 9.5, context: 400,
    bench: { gpqa: 85, hle: 25, swe: 74, aime: 94, lcb: 80, mmlu: 87 } },
  { name: "Grok 4", lab: "xAI", released: "2025-07", open: false, index: 44, pin: 3, pout: 15, speed: 45, ttft: 8.0, context: 256,
    bench: { gpqa: 88, hle: 24, swe: 70, aime: 92, lcb: 79, mmlu: 87 } },
  { name: "Gemini 2.5 Pro", lab: "Google", released: "2025-06", open: false, index: 38, pin: 1.25, pout: 10, speed: 150, ttft: 4.5, context: 1000,
    bench: { gpqa: 84, hle: 21, swe: 63, aime: 88, lcb: 76, mmlu: 86 } },
];
