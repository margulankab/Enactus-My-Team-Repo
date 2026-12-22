// The sourced model data, retrieved 2026-12-22.
// Intelligence index, benchmark scores, output speed and time to first answer token: Artificial Analysis
// (https://artificialanalysis.ai/leaderboards/models), each model at its highest-scoring reasoning setting (`setting`), with speed
// and latency measured at that setting. Release date, context window and list price on the lab's own API: models.dev
// (https://models.dev). Prices are US dollars per million tokens; context is in thousands of tokens.
import type { Model } from "./model";

export const DATA_AS_OF = "2026-12-22";

export const MODELS: readonly Model[] = [
  {
    "id": "claude-opus-5-6",
    "name": "Claude Opus 5.6",
    "lab": "Anthropic",
    "released": "2026-12-21",
    "open": false,
    "index": 64.8,
    "pin": 4,
    "pout": 20,
    "speed": 128,
    "ttft": 120.7,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 75.9,
      "term": 73.2,
      "fcode": 50.9,
      "phys": 34.4,
      "omni": 76.2,
      "auto": 91.8
    }
  },
  {
    "id": "claude-fable-5-2",
    "name": "Claude Fable 5.2",
    "lab": "Anthropic",
    "released": "2026-11-09",
    "open": false,
    "index": 61.6,
    "pin": 8,
    "pout": 40,
    "speed": 108,
    "ttft": 243.7,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 80.2,
      "term": 61.6,
      "fcode": 48.8,
      "phys": 32.9,
      "omni": 79.1,
      "auto": 81.3
    }
  },
  {
    "id": "gpt-6-3-astra",
    "name": "GPT-6.3 Astra",
    "lab": "OpenAI",
    "released": "2026-12-11",
    "open": false,
    "index": 61.5,
    "pin": 8,
    "pout": 40,
    "speed": 54,
    "ttft": 147.7,
    "context": 1050,
    "setting": "Max",
    "bench": {
      "hle": 73.9,
      "term": 66.2,
      "fcode": 48.4,
      "phys": 35.2,
      "omni": 65.4,
      "auto": 82.4
    }
  },
  {
    "id": "gemini-4-neon",
    "name": "Gemini 4 Neon",
    "lab": "Google",
    "released": "2026-11-18",
    "open": false,
    "index": 59.1,
    "pin": 3,
    "pout": 15,
    "speed": 131,
    "ttft": 54.4,
    "context": 1049,
    "setting": "Xhigh",
    "bench": {
      "hle": 71.3,
      "term": 65.2,
      "fcode": 44.4,
      "phys": 24.6,
      "omni": 60.5,
      "auto": 89.3
    }
  },
  {
    "id": "claude-sonnet-5-6",
    "name": "Claude Sonnet 5.6",
    "lab": "Anthropic",
    "released": "2026-12-21",
    "open": false,
    "index": 59.1,
    "pin": 2,
    "pout": 10,
    "speed": 168,
    "ttft": 147.8,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 65.7,
      "term": 62.6,
      "fcode": 48.9,
      "phys": 26,
      "omni": 71.6,
      "auto": 83.4
    }
  },
  {
    "id": "gemini-4-carbon",
    "name": "Gemini 4 Carbon",
    "lab": "Google",
    "released": "2026-11-10",
    "open": false,
    "index": 55.1,
    "pin": 4,
    "pout": 20,
    "speed": 94,
    "ttft": 65.7,
    "context": 1049,
    "setting": "High",
    "bench": {
      "hle": 69.1,
      "term": 66.2,
      "fcode": 40.6,
      "phys": 12.7,
      "omni": 58.3,
      "auto": 77.5
    }
  },
  {
    "id": "gemini-helium",
    "name": "Gemini Helium",
    "lab": "Google",
    "released": "2026-12-18",
    "open": false,
    "index": 54.8,
    "pin": 1.5,
    "pout": 7.5,
    "speed": 241,
    "ttft": 25.1,
    "context": 1049,
    "setting": "Xhigh",
    "bench": {
      "hle": 64.7,
      "term": 61.6,
      "fcode": 40.2,
      "phys": 20.1,
      "omni": 55.9,
      "auto": 85.2
    }
  },
  {
    "id": "gpt-6-2-sol",
    "name": "GPT-6.2 Sol",
    "lab": "OpenAI",
    "released": "2026-11-17",
    "open": false,
    "index": 53.8,
    "pin": 2,
    "pout": 10,
    "speed": 67,
    "ttft": 89.8,
    "context": 1050,
    "setting": "Max",
    "bench": {
      "hle": 64,
      "term": 60.1,
      "fcode": 44.4,
      "phys": 21.8,
      "omni": 61.6,
      "auto": 68.9
    }
  },
  {
    "id": "gemini-4-hydrogen",
    "name": "Gemini 4 Hydrogen",
    "lab": "Google",
    "released": "2026-11-12",
    "open": false,
    "index": 49.9,
    "pin": 1.5,
    "pout": 7.5,
    "speed": 222,
    "ttft": 36.9,
    "context": 1049,
    "setting": "Xhigh",
    "bench": {
      "hle": 58.8,
      "term": 55.1,
      "fcode": 39,
      "phys": 14.8,
      "omni": 50.5,
      "auto": 85.4
    }
  },
  {
    "id": "gpt-6-1-terra",
    "name": "GPT-6.1 Terra",
    "lab": "OpenAI",
    "released": "2026-10-26",
    "open": false,
    "index": 47,
    "pin": 1,
    "pout": 5,
    "speed": 62,
    "ttft": 179.2,
    "context": 1050,
    "setting": "Max",
    "bench": {
      "hle": 47.3,
      "term": 56.6,
      "fcode": 42.1,
      "phys": 15.1,
      "omni": 47.6,
      "auto": 64
    }
  },
  {
    "id": "kimi-k3-1-pro",
    "name": "Kimi K3.1 Pro",
    "lab": "Moonshot AI",
    "released": "2026-10-23",
    "open": true,
    "index": 43.1,
    "pin": 2,
    "pout": 10,
    "speed": 35,
    "ttft": 3.8,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 37.3,
      "term": 68.2,
      "fcode": 25.5,
      "phys": 5,
      "omni": 48.9,
      "auto": 73.2
    }
  },
  {
    "id": "minimax-m4",
    "name": "MiniMax-M4",
    "lab": "MiniMax",
    "released": "2026-12-03",
    "open": false,
    "index": 42.7,
    "pin": 0.8,
    "pout": 3.1,
    "speed": 85,
    "ttft": 1.2,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 43.7,
      "term": 56.1,
      "fcode": 32.9,
      "phys": 4.6,
      "omni": 41,
      "auto": 71.4
    }
  },
  {
    "id": "muse-wonder",
    "name": "Muse Wonder",
    "lab": "Meta",
    "released": "2026-10-12",
    "open": false,
    "index": 39.9,
    "pin": 4,
    "pout": 20,
    "speed": 100,
    "ttft": 25.5,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 39,
      "term": 53.5,
      "fcode": 27.9,
      "phys": 10.3,
      "omni": 38,
      "auto": 56
    }
  },
  {
    "id": "qwen4-max",
    "name": "Qwen4 Max",
    "lab": "Alibaba",
    "released": "2026-11-16",
    "open": false,
    "index": 39.2,
    "pin": 1.413,
    "pout": 4.24,
    "speed": 87,
    "ttft": 3.7,
    "context": 1000,
    "setting": "Default",
    "bench": {
      "hle": 44.9,
      "term": 47.5,
      "fcode": 26.5,
      "phys": 2.5,
      "omni": 43.7,
      "auto": 73.6
    }
  },
  {
    "id": "deepseek-v4-1-flash",
    "name": "DeepSeek V4.1 Flash",
    "lab": "DeepSeek",
    "released": "2026-12-14",
    "open": true,
    "index": 37.7,
    "pin": 0.15,
    "pout": 0.6,
    "speed": 240,
    "ttft": 1.1,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 33.1,
      "term": 53,
      "fcode": 28.4,
      "phys": 3.1,
      "omni": 38.8,
      "auto": 75.8
    }
  },
  {
    "id": "glm-5-4",
    "name": "GLM-5.4",
    "lab": "Z.ai",
    "released": "2026-11-23",
    "open": false,
    "index": 37.2,
    "pin": 1.4,
    "pout": 4.4,
    "speed": 102,
    "ttft": 2.7,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 36.9,
      "term": 46.5,
      "fcode": 28.2,
      "phys": 2.2,
      "omni": 26,
      "auto": 57.6
    }
  },
  {
    "id": "muse-ember-1-1",
    "name": "Muse Ember 1.1",
    "lab": "Meta",
    "released": "2026-12-08",
    "open": false,
    "index": 37.1,
    "pin": 0.07,
    "pout": 0.35,
    "speed": 285,
    "ttft": 11.6,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 29,
      "term": 54,
      "fcode": 29.7,
      "phys": 7,
      "omni": 25,
      "auto": 61.4
    }
  },
  {
    "id": "mistral-5-flash",
    "name": "Mistral 5 Flash",
    "lab": "Mistral",
    "released": "2026-12-17",
    "open": true,
    "index": 36.7,
    "pin": 0.21,
    "pout": 0.6,
    "speed": 156,
    "ttft": 1.2,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 32.7,
      "term": 44.4,
      "fcode": 24.9,
      "phys": 2.1,
      "omni": 36.7,
      "auto": 79.3
    }
  },
  {
    "id": "claude-haiku-5-5",
    "name": "Claude Haiku 5.5",
    "lab": "Anthropic",
    "released": "2026-10-07",
    "open": false,
    "index": 34.1,
    "pin": 0.1,
    "pout": 0.5,
    "speed": 257,
    "ttft": 170.9,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 29.6,
      "term": 33.3,
      "fcode": 34.9,
      "phys": 5.9,
      "omni": 34.7,
      "auto": 45.9
    }
  },
  {
    "id": "grok-4-7",
    "name": "Grok 4.7",
    "lab": "xAI",
    "released": "2026-09-21",
    "open": false,
    "index": 34,
    "pin": 2,
    "pout": 6,
    "speed": 70,
    "ttft": 57,
    "context": 500,
    "setting": "Xhigh",
    "bench": {
      "hle": 23.2,
      "term": 24.2,
      "fcode": 28.9,
      "phys": 5.7,
      "omni": 42.7,
      "auto": 68.7
    }
  },
  {
    "id": "mistral-5-nano",
    "name": "Mistral 5 Nano",
    "lab": "Mistral",
    "released": "2026-12-17",
    "open": true,
    "index": 33.3,
    "pin": 0.105,
    "pout": 0.3,
    "speed": 307,
    "ttft": 1,
    "context": 1049,
    "setting": "Max",
    "bench": {
      "hle": 24.6,
      "term": 32.8,
      "fcode": 28.2,
      "phys": 2.9,
      "omni": 19.7,
      "auto": 75.2
    }
  },
  {
    "id": "glm-5-3-flash",
    "name": "GLM-5.3-Flash",
    "lab": "Z.ai",
    "released": "2026-08-26",
    "open": true,
    "index": 25.9,
    "pin": 0.15,
    "pout": 0.5,
    "speed": 64,
    "ttft": 2,
    "context": 1000,
    "setting": "Max",
    "bench": {
      "hle": 18.2,
      "term": 32.8,
      "fcode": 17.2,
      "phys": 1.5,
      "omni": 28.2,
      "auto": 54
    }
  },
  {
    "id": "gpt-6-luna",
    "name": "GPT-6 Luna",
    "lab": "OpenAI",
    "released": "2026-09-22",
    "open": false,
    "index": 24.4,
    "pin": 0.1,
    "pout": 0.5,
    "speed": 141,
    "ttft": 59,
    "context": 1050,
    "setting": "Max",
    "bench": {
      "hle": 22.2,
      "term": 12.6,
      "fcode": 25.2,
      "phys": 3.1,
      "omni": 39.6,
      "auto": 45.9
    }
  },
  {
    "id": "mistral-large-4",
    "name": "Mistral Large 4",
    "lab": "Mistral",
    "released": "2026-10-05",
    "open": true,
    "index": 24.4,
    "pin": 0.7,
    "pout": 2.1,
    "speed": 112,
    "ttft": 2.2,
    "context": 1049,
    "setting": "High",
    "bench": {
      "hle": 17.3,
      "term": 24.7,
      "fcode": 15,
      "phys": 2,
      "omni": 26,
      "auto": 58.8
    }
  },
  {
    "id": "qwen4-35b-a3b",
    "name": "Qwen4 35B A3B",
    "lab": "Alibaba",
    "released": "2026-12-04",
    "open": true,
    "index": 23.9,
    "pin": 0.06,
    "pout": 0.36,
    "speed": 102,
    "ttft": 2.6,
    "context": 1000,
    "setting": "Xhigh",
    "bench": {
      "hle": 11.1,
      "term": 21.2,
      "fcode": 16.1,
      "phys": 2,
      "omni": 18.9,
      "auto": 49.1
    }
  }
];
