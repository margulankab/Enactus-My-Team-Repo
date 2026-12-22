{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "model-atlas-data-v2";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- logos ---------- */
  const LOGOS = window.LOGOS || {};
  const LAB_LOGO = { Anthropic: "anthropic", OpenAI: "openai", Google: "google", xAI: "xai", Meta: "meta", Alibaba: "alibaba", DeepSeek: "deepseek", Moonshot: "moonshot", Mistral: "mistral", Zhipu: "zhipu", "Z.ai": "zhipu", "Moonshot AI": "moonshot", MiniMax: "minimax" };
  const FAMILY = [[/claude/i, "claude"], [/gpt|^o\d/i, "openai"], [/gemini/i, "gemini"], [/grok/i, "grok"], [/llama|muse/i, "meta"], [/qwen/i, "qwen"], [/deepseek/i, "deepseek"], [/kimi/i, "kimi"], [/mistral|magistral|codestral/i, "mistral"], [/glm/i, "zhipu"], [/minimax/i, "minimax"]];
  const labLogo = (lab) => LOGOS[LAB_LOGO[lab]] || null;
  const modelLogo = (m) => {
    if (m.logo && LOGOS[m.logo]) return LOGOS[m.logo];
    for (const [re, k] of FAMILY) if (re.test(m.name)) return LOGOS[k];
    return labLogo(m.lab);
  };
  const tile = (src, name, cls = "") => (src
    ? `<span class="logo ${cls}"><img src="${src}" alt="" loading="lazy"></span>`
    : `<span class="logo ${cls}" style="color:#0b0f1a;font-weight:800;font-size:.75em" aria-hidden="true">${esc(String(name || "?")[0])}</span>`);
  const imgCache = new Map();
  const img = (src) => {
    if (!src) return null;
    if (!imgCache.has(src)) { const i = new Image(); i.src = src; imgCache.set(src, i); }
    return imgCache.get(src);
  };

  /* ---------- formatting ---------- */
  const usd = (v) => (v >= 100 ? "$" + Math.round(v).toLocaleString("en-US") : "$" + v.toFixed(2));
  const ctx = (k) => (k >= 1000 ? (k / 1000).toFixed(1).replace(/\.0$/, "") + "M" : Math.round(k) + "K");
  const pv = (v) => (+v).toFixed(1) + "%";
  const pct = (v) => Math.round(v * 100) + "%";
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const relDate = (s) => { const [y, mo, d] = String(s).split("-").map(Number); return y ? `${d ? d + " " : ""}${MONTHS[(mo || 1) - 1]} ${y}` : s; };
  const shortDate = (s) => { const [, mo, d] = String(s).split("-").map(Number); return d ? `${d} ${MONTHS[(mo || 1) - 1]}` : relDate(s); };
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  const maxBy = (a, f) => a.reduce((b, m) => (b == null || f(m) > f(b) ? m : b), null);
  const minBy = (a, f) => a.reduce((b, m) => (b == null || f(m) < f(b) ? m : b), null);

  const BENCH = [
    ["hle", "Humanity's Last Exam (Diamond)", "HLE", "Expert-level questions across many fields"],
    ["term", "Terminal-Bench 4.1", "Terminal", "Agentic tasks in a command-line terminal"],
    ["fcode", "FrontierCode 2.0", "Code", "Hard programming problems"],
    ["phys", "FrontierPhysics", "Physics", "Research-level physics problems"],
    ["omni", "AA-Omniscience accuracy", "Knowledge", "Accuracy on factual knowledge questions"],
    ["auto", "AutomationBench", "Automation", "Multi-step workflow automation tasks"],
  ];
  const ASOF = window.DATA_AS_OF || "";

  /* ---------- data ---------- */
  const toT = (s) => { const [y, mo, d] = String(s || "2025-01").split("-").map(Number); return y + ((mo || 1) - 1) / 12 + ((d || 1) - 1) / 365; };
  const norm = (list) => list.map((m) => ({ ...m, bench: m.bench || {}, blended: (3 * m.pin + m.pout) / 4, t: toT(m.released), value: m.index / ((3 * m.pin + m.pout) / 4) }));
  function loadSaved() {
    try { const s = localStorage.getItem(KEY); if (s) { const d = JSON.parse(s); if (Array.isArray(d) && d.length) return d; } } catch (e) { /* storage unavailable */ }
    return null;
  }
  let ALL = norm(loadSaved() || window.MODELS);
  const idx = (m) => ALL.indexOf(m);

  const state = {
    labs: new Set(), open: false, q: "", sort: "index", dir: -1, chart: "value", heat: "index", heatDir: -1,
    cmp: [], tokens: 100, share: 75, size: "index", preset: "balanced",
    w: { index: 4, fcode: 2, term: 2, speed: 2, price: 3, context: 1 }, fmax: Infinity, fctx: 0, fopen: false,
  };
  const shown = () => ALL.filter((m) => (!state.open || m.open) && (!state.labs.size || state.labs.has(m.lab)));
  const inView = (m) => shown().includes(m);

  // Normalised 0-1 scores used by the finder and the radar
  const DIMS = [
    { k: "index", label: "Intelligence", get: (m) => m.index, log: false, fmt: (m) => `Intelligence ${m.index}` },
    { k: "fcode", label: "Coding", get: (m) => m.bench.fcode, log: false, fmt: (m) => `FrontierCode ${pv(m.bench.fcode)}` },
    { k: "term", label: "Agents", get: (m) => m.bench.term, log: false, fmt: (m) => `Terminal-Bench ${pv(m.bench.term)}` },
    { k: "speed", label: "Speed", get: (m) => m.speed, log: true, fmt: (m) => `${Math.round(m.speed)} tok/s` },
    { k: "price", label: "Low price", get: (m) => m.blended, log: true, inv: true, fmt: (m) => `${usd(m.blended)} per M` },
    { k: "context", label: "Context", get: (m) => m.context, log: true, fmt: (m) => `${ctx(m.context)} context` },
  ];
  let RANGES = {};
  function computeRanges() {
    RANGES = {};
    for (const d of DIMS) {
      const v = ALL.map(d.get).filter((x) => x != null && x > 0).map((x) => (d.log ? Math.log10(x) : x));
      RANGES[d.k] = [Math.min(...v), Math.max(...v)];
    }
  }
  const nv = (d, m) => {
    const raw = d.get(m); if (raw == null) return 0;
    const x = d.log ? Math.log10(raw) : raw, [lo, hi] = RANGES[d.k];
    const t = hi > lo ? (x - lo) / (hi - lo) : 1;
    return d.inv ? 1 - t : t;
  };
  const rankOf = (m, f, hi = true) => { const s = [...ALL].sort((a, b) => (hi ? f(b) - f(a) : f(a) - f(b))); return s.indexOf(m) + 1; };

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 16, top = y + 16;
    if (left + r.width > innerWidth - 8) left = x - r.width - 16;
    if (top + r.height > innerHeight - 8) top = y - r.height - 16;
    tip.style.left = Math.max(8, left) + "px"; tip.style.top = Math.max(8, top) + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  addEventListener("scroll", hideTip, { passive: true });
  const modelTip = (m) => `<div class="tt">${tile(modelLogo(m), m.name, "sm")}${esc(m.name)}</div><span class="ts">${esc(m.lab)}, ${m.open ? "open weights" : "proprietary"}</span>
    <table><tr><td>Intelligence</td><td>${m.index}</td></tr><tr><td>Blended price</td><td>${usd(m.blended)}</td></tr>
    <tr><td>Speed</td><td>${Math.round(m.speed)} tok/s</td></tr><tr><td>First answer token</td><td>${m.ttft.toFixed(1)} s</td></tr>
    <tr><td>Context</td><td>${ctx(m.context)}</td></tr></table>`;

  /* ======================================================================
     Neural map: labs are cells, models are satellite neurons, signals fire
     along dendrites and axons.
     ====================================================================== */
  const brain = (() => {
    const cv = $("#brain"), g = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, nodes = [], links = [], dust = [], dustLinks = [], pulses = [];
    let hover = null, visible = true, raf = 0, lastSpawn = 0, mouse = null;
    const seed = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

    function sizeTarget(m) {
      const narrow = W < 700;
      const t = state.size === "speed" ? nv(DIMS[3], m) : state.size === "value" ? valueNorm(m) : nv(DIMS[0], m);
      return (narrow ? 6 : 7.5) + t ** 1.3 * (narrow ? 7 : 10);
    }
    function valueNorm(m) {
      const v = ALL.map((x) => Math.log10(x.value)), lo = Math.min(...v), hi = Math.max(...v);
      return hi > lo ? (Math.log10(m.value) - lo) / (hi - lo) : 1;
    }

    function build() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const narrow = W < 900;
      let cx, cy, rx, ry, top = 0, minX = 0;
      const t = $(".hero-text").getBoundingClientRect(), h = cv.getBoundingClientRect();
      if (narrow) {
        top = t.bottom - h.top + 30;
        cx = W / 2; cy = top + (H - top) / 2; rx = W * 0.36; ry = (H - top) * 0.36;
      } else {
        minX = t.right - h.left + 60;
        const x1 = W - 40;
        cx = (minX + x1) / 2; cy = H * 0.5; rx = (x1 - minX) / 2 * 0.72; ry = H * 0.32;
      }

      const labs = [...new Set(ALL.map((m) => m.lab))]
        .map((lab) => ({ lab, best: Math.max(...ALL.filter((m) => m.lab === lab).map((m) => m.index)) }))
        .sort((a, b) => b.best - a.best);
      const labR = narrow ? 17 : 23;
      nodes = []; links = [];
      labs.forEach((L0, k) => {
        const a = k * 2.39996 + 0.6, rad = Math.sqrt((k + 0.5) / labs.length);
        const n = { type: "lab", lab: L0.lab, x: cx + Math.cos(a) * rad * rx, y: cy + Math.sin(a) * rad * ry, r: labR, img: img(labLogo(L0.lab)), ph: seed(k) * 6.28, fire: 0 };
        nodes.push(n);
        const ms = ALL.filter((m) => m.lab === L0.lab);
        ms.forEach((m, j) => {
          // spread satellites round the cell but leave the space under it for the lab's name
          const ang = ((120 + ((j + 0.5) * 300) / ms.length) * Math.PI) / 180, d = labR + (narrow ? 26 : 36) + (j % 2) * (narrow ? 8 : 12);
          const r = sizeTarget(m);
          const mn = { type: "model", m, lab: L0.lab, parent: n, x: n.x + Math.cos(ang) * d, y: n.y + Math.sin(ang) * d, r, tr: r, img: img(modelLogo(m)), ph: seed(k * 31 + j) * 6.28, fire: 0, dist: d };
          nodes.push(mn);
          links.push({ a: n, b: mn, bend: (seed(j * 7 + k) - 0.5) * 0.6, kind: "d" });
        });
      });
      // relax overlaps, keep satellites near their cell
      const minY = narrow ? top + 10 : 20;
      for (let it = 0; it < 160; it++) {
        for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
          const A = nodes[i], B = nodes[j];
          let dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01;
          const ll = A.type === "lab" && B.type === "lab", lm = A.type !== B.type;
          const min = ll ? A.r + B.r + 80 : lm ? A.r * (A.type === "lab" ? 1.25 : 1) + B.r * (B.type === "lab" ? 1.25 : 1) + 12 : A.r + B.r + 10;
          if (d < min) {
            const push = (min - d) / 2; dx /= d; dy /= d;
            const wa = A.type === "lab" ? 0.4 : 1, wb = B.type === "lab" ? 0.4 : 1;
            A.x -= dx * push * wa; A.y -= dy * push * wa; B.x += dx * push * wb; B.y += dy * push * wb;
          }
        }
        for (const lab of nodes) {
          if (lab.type !== "lab") continue;
          const lx = lab.x, ly = lab.y + lab.r * 1.22 + 11, hw = lab.lab.length * 3.6 + 6;
          for (const n of nodes) {
            if (n.type !== "model") continue;
            const dx = Math.max(Math.abs(n.x - lx) - hw, 0), dy = Math.max(Math.abs(n.y - ly) - 7, 0), d = Math.hypot(dx, dy);
            if (d < n.r + 3) { n.y += n.y >= ly ? 2.5 : -2.5; n.x += n.x >= lx ? 1.5 : -1.5; }
          }
        }
        for (const n of nodes) {
          if (n.type === "model") {
            const dx = n.x - n.parent.x, dy = n.y - n.parent.y, d = Math.hypot(dx, dy) || 1;
            const k = (d - n.dist) * 0.12; n.x -= (dx / d) * k; n.y -= (dy / d) * k;
          }
          n.x = Math.max(minX + n.r, Math.max(n.r + 8, Math.min(W - n.r - 8, n.x)));
          n.y = Math.max(minY + n.r, Math.min(H - n.r - 22, n.y));
        }
      }
      nodes.forEach((n) => { n.ax = n.x; n.ay = n.y; });
      // axons between neighbouring cells
      const labNodes = nodes.filter((n) => n.type === "lab"), seen = new Set();
      labNodes.forEach((a) => {
        labNodes.filter((b) => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, 2).forEach((b) => {
          const key = [a.lab, b.lab].sort().join("|");
          if (!seen.has(key)) { seen.add(key); links.push({ a, b, bend: (seed(seen.size * 3) - 0.5) * 0.5, kind: "a" }); }
        });
      });
      // background neurons
      dust = Array.from({ length: Math.round((W * H) / 9000) }, (_, i) => ({ x: seed(i + 101) * W, y: seed(i + 307) * H, ph: seed(i + 501) * 6.28, r: 0.6 + seed(i + 701) * 1.2 }));
      dustLinks = [];
      dust.forEach((p, i) => { for (let j = i + 1; j < dust.length; j++) { const q = dust[j]; if (Math.hypot(p.x - q.x, p.y - q.y) < 90 && dustLinks.length < dust.length * 1.4) dustLinks.push([p, q]); } });
      pulses = [];
      if (reduce) draw(performance.now());
    }

    const bez = (L, t) => {
      const ax = L.a.x, ay = L.a.y, bx = L.b.x, by = L.b.y;
      const mx = (ax + bx) / 2, my = (ay + by) / 2, len = Math.hypot(bx - ax, by - ay) || 1;
      const cx = mx - ((by - ay) / len) * L.bend * len, cy = my + ((bx - ax) / len) * L.bend * len;
      const u = 1 - t;
      return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by, cx, cy];
    };
    function spawn(L, fromA = true) {
      if (pulses.length > 70) return;
      const len = Math.hypot(L.b.x - L.a.x, L.b.y - L.a.y);
      pulses.push({ L, t: 0, fwd: fromA, dur: 500 + len * 5 });
    }
    function step(now, dt) {
      const time = now / 1000;
      for (const n of nodes) {
        const amp = n.type === "lab" ? 2 : 3.5;
        n.x = n.ax + Math.sin(time * 0.7 + n.ph) * amp;
        n.y = n.ay + Math.cos(time * 0.55 + n.ph * 1.3) * amp;
        if (n.type === "model") n.r += (n.tr - n.r) * Math.min(1, dt / 120);
        n.fire = Math.max(0, n.fire - dt / 700);
      }
      if (now - lastSpawn > 110 && links.length) {
        lastSpawn = now;
        const axons = links.filter((l) => l.kind === "a");
        const L = Math.random() < 0.45 && axons.length ? axons[(Math.random() * axons.length) | 0] : links[(Math.random() * links.length) | 0];
        spawn(L, Math.random() < 0.5);
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt / p.dur;
        if (p.t >= 1) {
          const target = p.fwd ? p.L.b : p.L.a;
          target.fire = 1;
          pulses.splice(i, 1);
          if (target.type === "lab" && Math.random() < 0.6) {
            const out = links.filter((l) => (l.a === target || l.b === target) && l !== p.L);
            for (let k = 0; k < 2 && out.length; k++) { const l = out[(Math.random() * out.length) | 0]; spawn(l, l.a === target); }
          }
        }
      }
      if (mouse) {
        for (const n of nodes) if (Math.hypot(n.x - mouse.x, n.y - mouse.y) < 90 && Math.random() < 0.02) {
          const out = links.filter((l) => l.a === n || l.b === n);
          if (out.length) { const l = out[(Math.random() * out.length) | 0]; spawn(l, l.a === n); n.fire = 1; }
        }
      }
    }
    function membrane(x, y, r, time, ph) {
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const rr = r * (1 + 0.05 * Math.sin(a * 3 + time * 1.4 + ph) + 0.035 * Math.sin(a * 5 - time * 1.1 + ph * 2));
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath();
    }
    function draw(now) {
      const time = now / 1000;
      g.clearRect(0, 0, W, H);
      // background neurons
      g.lineWidth = 0.6; g.strokeStyle = "rgba(140,160,255,0.07)";
      g.beginPath();
      for (const [p, q] of dustLinks) { g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); }
      g.stroke();
      for (const p of dust) { g.fillStyle = `rgba(170,190,255,${0.18 + 0.12 * Math.sin(time + p.ph)})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); }

      const hl = hover ? new Set(hover.type === "lab" ? nodes.filter((n) => n.lab === hover.lab) : [hover, hover.parent]) : null;
      const alive = new Set(shown());
      const on = (n) => (n.type === "lab" ? ALL.some((m) => m.lab === n.lab && alive.has(m)) : alive.has(n.m));
      // dendrites and axons
      for (const L of links) {
        const [, , cx, cy] = bez(L, 0.5);
        const lit = hl && hl.has(L.a) && hl.has(L.b);
        const dim = !on(L.a) || !on(L.b);
        g.lineWidth = L.kind === "a" ? 1.4 : 1.1;
        g.strokeStyle = L.kind === "a" ? `rgba(167,139,250,${dim ? 0.05 : lit ? 0.7 : 0.2})` : `rgba(110,231,255,${dim ? 0.05 : lit ? 0.8 : 0.22})`;
        g.beginPath(); g.moveTo(L.a.x, L.a.y); g.quadraticCurveTo(cx, cy, L.b.x, L.b.y); g.stroke();
      }
      // signals
      for (const p of pulses) {
        const tt = p.fwd ? p.t : 1 - p.t;
        for (let k = 5; k >= 0; k--) {
          const t2 = Math.max(0, Math.min(1, tt - (p.fwd ? 1 : -1) * k * 0.025));
          const [x, y] = bez(p.L, t2);
          g.fillStyle = k ? `rgba(160,240,255,${0.35 - k * 0.05})` : "#ffffff";
          g.beginPath(); g.arc(x, y, k ? 2.2 - k * 0.25 : 1.9, 0, 6.283); g.fill();
        }
        const [x, y] = bez(p.L, tt);
        const gr = g.createRadialGradient(x, y, 0, x, y, 9);
        gr.addColorStop(0, p.L.kind === "a" ? "rgba(190,170,255,0.75)" : "rgba(130,235,255,0.75)"); gr.addColorStop(1, "rgba(110,231,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 9, 0, 6.283); g.fill();
      }
      // model neurons
      for (const n of nodes) {
        if (n.type !== "model") continue;
        const a = on(n) ? 1 : 0.18, big = hover === n ? 1.18 : 1, r = n.r * big;
        g.globalAlpha = a;
        const gr = g.createRadialGradient(n.x, n.y, r * 0.6, n.x, n.y, r * (2.4 + n.fire));
        gr.addColorStop(0, `rgba(110,231,255,${0.28 + n.fire * 0.45})`); gr.addColorStop(1, "rgba(110,231,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(n.x, n.y, r * (2.4 + n.fire), 0, 6.283); g.fill();
        g.fillStyle = "#f3f5fa"; g.beginPath(); g.arc(n.x, n.y, r, 0, 6.283); g.fill();
        g.lineWidth = 1.5; g.strokeStyle = `rgba(110,231,255,${0.45 + n.fire * 0.55})`; g.stroke();
        if (n.img && n.img.complete && n.img.naturalWidth) { const s = r * 1.25; g.drawImage(n.img, n.x - s / 2, n.y - s / 2, s, s); }
        g.globalAlpha = 1;
      }
      // lab cells
      for (const n of nodes) {
        if (n.type !== "lab") continue;
        const a = on(n) ? 1 : 0.2, r = n.r * (hover === n ? 1.08 : 1);
        g.globalAlpha = a;
        const gr = g.createRadialGradient(n.x, n.y, r * 0.8, n.x, n.y, r * (3 + n.fire));
        gr.addColorStop(0, `rgba(167,139,250,${0.3 + n.fire * 0.35})`); gr.addColorStop(0.5, `rgba(110,231,255,${0.08 + n.fire * 0.12})`); gr.addColorStop(1, "rgba(110,231,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(n.x, n.y, r * (3 + n.fire), 0, 6.283); g.fill();
        membrane(n.x, n.y, r * 1.22, time, n.ph);
        g.fillStyle = "rgba(17,23,39,0.92)"; g.fill();
        g.lineWidth = 1.5; g.strokeStyle = `rgba(167,139,250,${0.55 + n.fire * 0.45})`; g.stroke();
        g.fillStyle = "#f3f5fa"; g.beginPath(); g.arc(n.x, n.y, r * 0.86, 0, 6.283); g.fill();
        if (n.img && n.img.complete && n.img.naturalWidth) { const s = r * 1.05; g.drawImage(n.img, n.x - s / 2, n.y - s / 2, s, s); }
        g.font = `700 ${W < 700 ? 10.5 : 11.5}px Manrope, system-ui, sans-serif`; g.textAlign = "center";
        g.lineWidth = 4; g.strokeStyle = "rgba(6,8,16,0.85)"; g.strokeText(n.lab, n.x, n.y + r * 1.22 + 15);
        g.fillStyle = "#c9d0e2"; g.fillText(n.lab, n.x, n.y + r * 1.22 + 15);
        g.globalAlpha = 1;
      }
      if (hover && hover.type === "model") {
        g.font = "700 12.5px Manrope, system-ui, sans-serif"; g.textAlign = "center";
        g.lineWidth = 4; g.strokeStyle = "rgba(6,8,16,0.9)"; g.strokeText(hover.m.name, hover.x, hover.y - hover.r * 1.2 - 8);
        g.fillStyle = "#ffffff"; g.fillText(hover.m.name, hover.x, hover.y - hover.r * 1.2 - 8);
      }
    }
    let last = performance.now();
    function loop(now) {
      const dt = Math.min(50, now - last); last = now;
      step(now, dt); draw(now);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    }
    function start() { cancelAnimationFrame(raf); if (reduce) { draw(performance.now()); return; } last = performance.now(); raf = requestAnimationFrame(loop); }

    function pick(x, y) {
      let best = null, bd = 1e9;
      for (const n of nodes) {
        const d = Math.hypot(n.x - x, n.y - y), lim = (n.type === "lab" ? n.r * 1.25 : n.r) + 6;
        if (d < lim && d < bd) { best = n; bd = d; }
      }
      return best;
    }
    const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener("pointermove", (e) => {
      mouse = local(e);
      const n = pick(mouse.x, mouse.y);
      if (n !== hover) { hover = n; cv.style.cursor = n ? "pointer" : "default"; if (reduce) draw(performance.now()); }
      if (!n) return hideTip();
      if (n.type === "model") showTip(modelTip(n.m), e.clientX, e.clientY);
      else {
        const ms = ALL.filter((m) => m.lab === n.lab), b = maxBy(ms, (m) => m.index);
        showTip(`<div class="tt">${tile(labLogo(n.lab), n.lab, "sm")}${esc(n.lab)}</div><span class="ts">${ms.length} model${ms.length > 1 ? "s" : ""} in the atlas. Best: ${esc(b.name)}, ${b.index}. Select to filter the page to this lab.</span>`, e.clientX, e.clientY);
      }
    });
    cv.addEventListener("pointerleave", () => { mouse = null; hover = null; hideTip(); if (reduce) draw(performance.now()); });
    cv.addEventListener("click", (e) => {
      const p = local(e), n = pick(p.x, p.y);
      if (!n) return;
      hideTip();
      if (n.type === "model") openDrawer(n.m);
      else { setLabs(state.labs.size === 1 && state.labs.has(n.lab) ? [] : [n.lab]); }
    });
    new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (Math.abs(w - W) > 2 || Math.abs(h - H) > 30) build(); }).observe(cv);
    new IntersectionObserver(([en]) => { const was = visible; visible = en.isIntersecting; if (visible && !was) start(); }).observe(cv);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) start(); });
    return {
      build: () => { build(); start(); },
      resize: () => { nodes.forEach((n) => { if (n.type === "model") n.tr = sizeTarget(n.m); if (reduce && n.type === "model") n.r = n.tr; }); if (reduce) draw(performance.now()); },
      redraw: () => { if (reduce) draw(performance.now()); },
    };
  })();

  /* ---------- top picks ---------- */
  function picks() {
    const d = ALL, lead = maxBy(d, (m) => m.index);
    const val = maxBy(d.filter((m) => m.index >= lead.index * 0.6), (m) => m.value);
    const code = maxBy(d, (m) => m.bench.fcode ?? -1), agent = maxBy(d, (m) => m.bench.term ?? -1);
    const fast = maxBy(d, (m) => m.speed), cheap = minBy(d, (m) => m.blended), quick = minBy(d, (m) => m.ttft);
    const openBest = maxBy(d.filter((m) => m.open), (m) => m.index);
    const items = [
      ["Smartest", lead, lead.index.toFixed(1), "index"],
      ["Best value", val, String(Math.round(val.value)), "points per $"],
      ["Best at coding", code, pv(code.bench.fcode), "FrontierCode"],
      ["Best agent", agent, pv(agent.bench.term), "Terminal-Bench"],
      ["Fastest output", fast, String(Math.round(fast.speed)), "tok/s"],
      ["Quickest answer", quick, quick.ttft.toFixed(1) + " s", "first token"],
      ["Cheapest", cheap, usd(cheap.blended), "per M tokens"],
      openBest ? ["Best open weights", openBest, openBest.index.toFixed(1), "index"] : null,
    ].filter(Boolean);
    $("#picks").innerHTML = items.map(([t, m, v, u]) => `<button type="button" class="pick" data-i="${idx(m)}"><span class="t">${esc(t)}</span><span class="m">${tile(modelLogo(m), m.name)}${esc(m.name)}</span><span class="v">${esc(v)}<small>${esc(u)}</small></span></button>`).join("");
    $("#n-models").textContent = d.length;
    $("#n-labs").textContent = new Set(d.map((m) => m.lab)).size;
  }

  /* ---------- overview ---------- */
  function overview() {
    const d = ALL, lead = maxBy(d, (m) => m.index), newest = maxBy(d, (m) => m.t);
    const spread = maxBy(d, (m) => m.blended).blended / minBy(d, (m) => m.blended).blended;
    const openBest = maxBy(d.filter((m) => m.open), (m) => m.index);
    const k = (t, v, s) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}<small>${esc(s)}</small></dd></div>`;
    $("#kpis").innerHTML = k("Models tracked", String(d.length), `from ${new Set(d.map((m) => m.lab)).size} labs`) +
      k("Top intelligence score", lead.index.toFixed(1), lead.name) +
      k("Open-weights gap", openBest ? (lead.index - openBest.index).toFixed(1) + " pts" : "–", openBest ? `best open: ${openBest.name}` : "no open model") +
      k("Price spread", Math.round(spread) + "×", "most vs least expensive") +
      k("Newest release", shortDate(newest.released), newest.name);
    const top = [...d].sort((a, b) => b.index - a.index).slice(0, 10), mx = top[0].index;
    $("#ovtop").innerHTML = top.map((m, i) => `<li><button type="button" data-i="${idx(m)}"><span class="r">${i + 1}</span>${tile(modelLogo(m), m.name, "sm")}<span class="n">${esc(m.name)}<small>${esc(m.lab)}</small></span><span class="b"><i style="--w:${(m.index / mx).toFixed(3)}"></i></span><span class="v">${m.index.toFixed(1)}</span></button></li>`).join("");
    $("#ovnews").innerHTML = NEWS.slice(0, 5).map((n) => newsCard(n)).join("");
    $("#rel").innerHTML = releases(d, 12);
  }
  function releases(d, n) {
    return [...d].sort((a, b) => b.t - a.t).slice(0, n).map((m) => `<li><button type="button" data-i="${idx(m)}"><span class="d">${esc(shortDate(m.released))}</span>${tile(modelLogo(m), m.name, "sm")}<span class="n">${esc(m.name)}<small>${esc(m.lab)}, ${usd(m.pin)} / ${usd(m.pout)}</small></span></button></li>`).join("");
  }

  /* ---------- news ---------- */
  const NEWS = [...(window.NEWS || [])].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const TOPICS = ["All", ...new Set(NEWS.map((n) => n.topic))];
  const nstate = { topic: "All", q: "" };
  function newsCard(n, lead = false) {
    const ms = (n.models || []).map((name) => ALL.find((m) => m.name === name)).filter(Boolean);
    const more = (n.more || []).map(([nm, u]) => `, <a href="${esc(u)}" rel="noopener">${esc(nm)}</a>`).join("");
    return `<article class="ncard${lead ? " lead" : ""}"><div class="nmeta">${n.lab ? tile(labLogo(n.lab), n.lab, "sm") : ""}<span class="ntopic" data-t="${esc(n.topic)}">${esc(n.topic)}</span><span>${esc(n.when || relDate(n.date))}</span>${n.reported ? '<span class="rep" title="From a secondary roundup">Reported</span>' : ""}</div>
      <h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>
      <div class="nfoot"><span class="nsrc">Source: <a href="${esc(n.url)}" rel="noopener">${esc(n.source)}</a>${more}</span>${ms.length ? `<span class="nmodels">${ms.map((m) => `<button type="button" data-i="${idx(m)}">${tile(modelLogo(m), m.name, "sm")}${esc(m.name)}</button>`).join("")}</span>` : ""}</div></article>`;
  }
  function news() {
    $("#ntopics").innerHTML = TOPICS.map((t) => `<button type="button" class="chip${t === "All" ? " all" : ""}" data-t="${esc(t)}" aria-pressed="${nstate.topic === t}">${esc(t)}${t !== "All" ? ` <span class="muted">${NEWS.filter((n) => n.topic === t).length}</span>` : ""}</button>`).join("");
    const q = nstate.q.trim().toLowerCase();
    const list = NEWS.filter((n) => (nstate.topic === "All" || n.topic === nstate.topic) && (!q || (n.title + " " + n.summary + " " + n.source + " " + (n.lab || "") + " " + (n.models || []).join(" ")).toLowerCase().includes(q)));
    let html = "", last = "";
    list.forEach((n, i) => {
      const day = n.when || relDate(n.date);
      if (day !== last && i > 0) html += `<p class="nday">${esc(day)}</p>`;
      last = day;
      html += newsCard(n, i === 0 && nstate.topic === "All" && !q);
    });
    $("#nlist").innerHTML = list.length ? html : `<p class="nempty">No stories match. Clear the search or choose another topic.</p>`;
    $("#nrel").innerHTML = releases(ALL, 10);
  }

  /* ---------- model finder ---------- */
  const PRESETS = {
    balanced: ["Balanced", { index: 4, fcode: 2, term: 2, speed: 2, price: 3, context: 1 }],
    coding: ["Coding agent", { index: 3, fcode: 5, term: 5, speed: 2, price: 2, context: 1 }],
    scale: ["Chatbot at scale", { index: 2, fcode: 0, term: 0, speed: 4, price: 5, context: 0 }],
    research: ["Hard reasoning", { index: 5, fcode: 1, term: 1, speed: 0, price: 1, context: 1 }],
    agents: ["Automation agents", { index: 3, fcode: 1, term: 4, speed: 3, price: 3, context: 1 }],
    budget: ["Tight budget", { index: 2, fcode: 1, term: 1, speed: 1, price: 5, context: 0 }],
  };
  const FMAX = [["Any price", Infinity], ["$0.50 per M", 0.5], ["$1 per M", 1], ["$2 per M", 2], ["$5 per M", 5], ["$10 per M", 10]];
  const FCTX = [["Any", 0], ["128K or more", 128], ["200K or more", 200], ["400K or more", 400], ["1M or more", 1000]];
  function finderUI() {
    $("#presets").innerHTML = Object.entries(PRESETS).map(([k, [label]]) => `<button type="button" data-k="${k}" aria-pressed="${state.preset === k}">${label}</button>`).join("");
    $("#weights").innerHTML = DIMS.map((d) => `<label class="w"><span>${d.label}</span><input type="range" min="0" max="5" step="1" id="w-${d.k}" value="${state.w[d.k]}"><output id="wo-${d.k}">${state.w[d.k]}</output></label>`).join("");
    $("#fmax").innerHTML = FMAX.map(([l], i) => `<option value="${i}">${l}</option>`).join("");
    $("#fctx").innerHTML = FCTX.map(([l], i) => `<option value="${i}">${l}</option>`).join("");
  }
  function finder() {
    const W = state.w, tot = DIMS.reduce((s, d) => s + W[d.k], 0) || 1;
    const pool = ALL.filter((m) => m.blended <= state.fmax && m.context >= state.fctx && (!state.fopen || m.open));
    const scored = pool.map((m) => {
      const parts = DIMS.map((d) => ({ d, v: nv(d, m), c: W[d.k] * nv(d, m) }));
      return { m, s: parts.reduce((a, p) => a + p.c, 0) / tot, parts };
    }).sort((a, b) => b.s - a.s);
    const top = scored.slice(0, 6);
    $("#flist").innerHTML = top.length ? top.map(({ m, s, parts }, i) => {
      const why = parts.filter((p) => W[p.d.k] > 0).sort((a, b) => b.c - a.c).slice(0, 3).map((p) => `<span>${esc(p.d.fmt(m))}</span>`).join("");
      return `<li><button type="button" class="fi" data-i="${idx(m)}"><span class="r">${i + 1}</span>${tile(modelLogo(m), m.name)}<span class="nm"><b>${esc(m.name)}</b><span class="why">${why}</span></span><span class="sc">${pct(s)}<span class="bar"><i style="--w:${s.toFixed(3)}"></i></span></span></button></li>`;
    }).join("") : `<li class="fempty">No model fits these limits. Raise the price limit or lower the context limit.</li>`;
    const p = PRESETS[state.preset];
    $("#f-h").textContent = top.length ? `${top[0].m.name} is the best match${p ? ` for ${p[0].toLowerCase()}` : ""}, at ${pct(top[0].s)}` : "No matches";
  }

  /* ---------- lab chips ---------- */
  function chips() {
    const labs = [...new Set(ALL.map((m) => m.lab))].sort();
    for (const l of [...state.labs]) if (!labs.includes(l)) state.labs.delete(l);
    $("#chips").innerHTML = `<button type="button" class="chip all" data-lab="" aria-pressed="${!state.labs.size}">All labs</button>` +
      labs.map((l) => `<button type="button" class="chip" data-lab="${esc(l)}" aria-pressed="${state.labs.has(l)}">${tile(labLogo(l), l, "sm")}${esc(l)}</button>`).join("");
  }
  function setLabs(list) { state.labs = new Set(list); chips(); renderFiltered(); brain.redraw(); }

  /* ---------- leaderboard ---------- */
  const COLS = [
    ["index", "Intelligence", (m) => m.index, (m, mx) => `<span class="ib">${m.index.toFixed(1)}<i style="--w:${(m.index / mx.index).toFixed(3)}"></i></span>`],
    ["fcode", "Coding", (m) => m.bench.fcode ?? -1, (m) => (m.bench.fcode != null ? pv(m.bench.fcode) : "–")],
    ["term", "Agents", (m) => m.bench.term ?? -1, (m) => (m.bench.term != null ? pv(m.bench.term) : "–")],
    ["hle", "HLE", (m) => m.bench.hle ?? -1, (m) => (m.bench.hle != null ? pv(m.bench.hle) : "–")],
    ["speed", "Speed", (m) => m.speed, (m) => Math.round(m.speed) + " tok/s"],
    ["ttft", "First token", (m) => m.ttft, (m) => m.ttft.toFixed(1) + " s"],
    ["pin", "Input", (m) => m.pin, (m) => usd(m.pin)],
    ["pout", "Output", (m) => m.pout, (m) => usd(m.pout)],
    ["context", "Context", (m) => m.context, (m) => ctx(m.context)],
    ["value", "Value", (m) => m.value, (m) => Math.round(m.value)],
  ];
  const LOW_FIRST = ["ttft", "pin", "pout", "name"];
  function leaderboard() {
    const q = state.q.trim().toLowerCase();
    const col = COLS.find((c) => c[0] === state.sort);
    const get = col ? col[2] : (m) => m.name;
    const rows = shown().filter((m) => !q || (m.name + " " + m.lab).toLowerCase().includes(q))
      .sort((a, b) => { const x = get(a), y = get(b); return (typeof x === "string" ? x.localeCompare(y) : x - y) * state.dir; });
    const mx = { index: Math.max(...ALL.map((m) => m.index)) };
    const th = (k, label) => `<th scope="col"><button type="button" data-k="${k}"${state.sort === k ? ` aria-sort="${state.dir < 0 ? "descending" : "ascending"}"` : ""}>${label}${state.sort === k ? (state.dir < 0 ? " ↓" : " ↑") : ""}</button></th>`;
    $("#lbt").innerHTML = `<thead><tr><th scope="col" class="cmpbox"><span class="vh">Compare</span></th><th scope="col">#</th>${th("name", "Model")}${COLS.map(([k, l]) => th(k, l)).join("")}</tr></thead>
      <tbody>${rows.map((m, i) => `<tr data-i="${idx(m)}" tabindex="0"><td class="cmpbox"><input type="checkbox" aria-label="Compare ${esc(m.name)}" data-c="${idx(m)}"${state.cmp.includes(idx(m)) ? " checked" : ""}></td><td class="rk">${i + 1}</td>
        <td><span class="mn">${tile(modelLogo(m), m.name)}<span><b>${esc(m.name)}</b>${m.open ? '<span class="ow">Open</span>' : ""}<small>${esc(m.lab)}, ${esc(shortDate(m.released))}</small></span></span></td>
        ${COLS.map(([, , , f]) => `<td>${f(m, mx)}</td>`).join("")}</tr>`).join("")}</tbody>`;
    const d = shown();
    $("#lb-p").textContent = d.length ? `${d.length} models${state.labs.size ? ` from ${[...state.labs].join(", ")}` : ""}${state.open ? ", open weights only" : ""}, ranked by ${(COLS.find((c) => c[0] === state.sort) || ["", "name"])[1].toLowerCase()}. Intelligence is the Artificial Analysis Intelligence Index.` : "No models match these filters.";
  }

  /* ---------- scales, ticks, labels ---------- */
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const logS = (d0, d1, r0, r1) => (v) => r0 + ((Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0) || 1)) * (r1 - r0);
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const st = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => span / s <= n) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(+v.toFixed(6));
    return out;
  }
  const yTicks = (max) => { const t = niceTicks(0, max * 1.05, 5); const st = t[1] - t[0] || 1; while (t[t.length - 1] < max * 1.02) t.push(+(t[t.length - 1] + st).toFixed(6)); return t; };
  const LOGT = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s) => { mctx.font = `600 12px Manrope, system-ui, sans-serif`; return mctx.measureText(s).width; };
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function placeLabels(items, box, obstacles) {
    const taken = [...obstacles], out = [];
    const angles = [0, 180, -40, 40, 140, -140, -90, 90, -20, 20, 160, -160];
    const radii = box.x1 - box.x0 < 520 ? [6, 18, 30] : [6, 18, 30, 46];
    for (const it of items) {
      const w = tw(it.text) + 4, h = 16;
      let hit = null;
      for (const r0 of radii) {
        const r = r0 + it.r;
        for (const a of angles) {
          const rad = (a * Math.PI) / 180, dx = Math.cos(rad) * r, dy = Math.sin(rad) * r;
          const ax = it.x + dx, ay = it.y + dy;
          const b = { x: dx > 3 ? ax : dx < -3 ? ax - w : ax - w / 2, y: ay - h / 2, w, h };
          if (b.x < box.x0 || b.x + w > box.x1 || b.y < box.y0 || b.y + h > box.y1) continue;
          if (taken.some((t) => overlap(b, t))) continue;
          hit = { b, r0 }; break;
        }
        if (hit) break;
      }
      if (!hit) continue;
      taken.push(hit.b);
      const { b } = hit;
      let lead = "";
      if (hit.r0 > 12) {
        const cx = Math.max(b.x, Math.min(it.x, b.x + b.w)), cy = Math.max(b.y, Math.min(it.y, b.y + b.h));
        const len = Math.hypot(cx - it.x, cy - it.y), s0 = it.r + 2;
        if (len > s0 + 6) lead = `<line class="lead" x1="${(it.x + ((cx - it.x) / len) * s0).toFixed(1)}" y1="${(it.y + ((cy - it.y) / len) * s0).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>`;
      }
      out.push(`${lead}<text class="lbl" x="${(b.x + 2).toFixed(1)}" y="${(b.y + 12).toFixed(1)}">${esc(it.text)}</text>`);
    }
    return out.join("");
  }

  /* ---------- charts with logo markers ---------- */
  const CHARTS = {
    value: { tab: "Intelligence and price" },
    coding: { tab: "Coding and price" },
    speed: { tab: "Speed and latency" },
    time: { tab: "Progress over time" },
  };
  const svg = $("#chart");
  const CH = { cur: new Map(), raf: 0 };
  function frontierSteps(list) {
    const s = [...list].sort((a, b) => a.t - b.t || b.index - a.index), out = []; let best = -1;
    for (const m of s) if (m.index > best) { best = m.index; out.push(m); }
    return out;
  }
  function chartLayout(kind) {
    const W = svg.clientWidth || 800, H = Math.round(Math.max(340, Math.min(560, W * 0.56)));
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
    const narrow = W < 560, R = narrow ? 9 : 11;
    const m = { t: 30, r: narrow ? 14 : 24, b: 46, l: narrow ? 40 : 52 };
    const data = shown(), pos = new Map();
    let axes = "", extra = "", obst = [], prio = (d) => d.index;
    const frame = (X, Y, xt, yt, xf, yf, xl, yl) => {
      let s = "";
      yt.forEach((v) => { s += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${m.l - 10}" y="${Y(v) + 4}" text-anchor="end">${yf(v)}</text>`; });
      xt.forEach((v) => { s += `<line class="grid" y1="${m.t}" y2="${H - m.b}" x1="${X(v)}" x2="${X(v)}"/><text class="tick" y="${H - m.b + 18}" x="${X(v)}" text-anchor="middle">${xf(v)}</text>`; });
      return s + `<line class="base" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/><text class="ttl" x="${W - m.r}" y="${H - 6}" text-anchor="end">${esc(xl)}</text><text class="ttl" x="${m.l}" y="${m.t - 12}">${esc(yl)}</text>`;
    };
    if (!data.length) return { W, H, pos, R, axes: `<text class="ttl" x="${W / 2}" y="${H / 2}" text-anchor="middle">No models match these filters.</text>`, extra: "", labels: "" };
    const priceX = () => {
      const xs = data.map((d) => d.blended), x0 = Math.min(...xs) / 1.6, x1 = Math.max(...xs) * 1.6;
      let xt = LOGT.filter((t) => t >= x0 && t <= x1); if (narrow) xt = xt.filter((_, i) => i % 2 === 0);
      return { X: logS(x0, x1, m.l, W - m.r), xt };
    };
    if (kind === "value" || kind === "coding") {
      const get = kind === "value" ? (d) => d.index : (d) => d.bench.fcode;
      const dd = data.filter((d) => get(d) != null);
      const { X, xt } = priceX(), yt = yTicks(Math.max(...dd.map(get))), Y = lin(0, yt[yt.length - 1], H - m.b, m.t);
      dd.forEach((d) => pos.set(idx(d), { x: X(d.blended), y: Y(get(d)) }));
      axes = frame(X, Y, xt, yt, (v) => "$" + v, (v) => (kind === "coding" ? v + "%" : v), "Blended price, US$ per million tokens (log scale)", kind === "value" ? "Intelligence index" : "FrontierCode 2.0");
      if (dd.length > 2) {
        const zx = X(median(dd.map((d) => d.blended))), zy = Y(median(dd.map(get)));
        const zt = narrow ? "Better value" : "Better and cheaper than the median";
        extra = `<rect class="zone" x="${m.l}" y="${m.t}" width="${Math.max(0, zx - m.l)}" height="${Math.max(0, zy - m.t)}" rx="8"/><text class="zl" x="${m.l + 10}" y="${m.t + 18}">${zt}</text>`;
        obst.push({ x: m.l + 6, y: m.t + 4, w: tw(zt) + 10, h: 20 });
      }
      prio = get;
    }
    if (kind === "speed") {
      const tt = data.map((d) => d.ttft), x0 = Math.min(...tt) / 1.5, x1 = Math.max(...tt) * 1.5;
      const X = logS(x0, x1, m.l, W - m.r);
      let xt = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].filter((t) => t >= x0 && t <= x1); if (narrow) xt = xt.filter((_, i) => i % 2 === 0);
      const yt = yTicks(Math.max(...data.map((d) => d.speed))), Y = lin(0, yt[yt.length - 1], H - m.b, m.t);
      data.forEach((d) => pos.set(idx(d), { x: X(d.ttft), y: Y(d.speed) }));
      axes = frame(X, Y, xt, yt, (v) => v + " s", (v) => v, "Seconds to first answer token (log scale)", "Output tokens per second");
      prio = (d) => d.speed;
    }
    if (kind === "time") {
      const ts = data.map((d) => d.t), t0 = Math.min(...ts) - 0.12, t1 = Math.max(...ts) + 0.2;
      const X = lin(t0, t1, m.l, W - m.r), xt = niceTicks(t0, t1, narrow ? 3 : 6).filter((v) => Math.abs(v * 4 - Math.round(v * 4)) < 1e-6);
      const yt = yTicks(Math.max(...data.map((d) => d.index))), Y = lin(0, yt[yt.length - 1], H - m.b, m.t);
      // models released in the same month sit side by side instead of on top of each other
      const byMonth = {};
      data.forEach((d) => (byMonth[d.released] ||= []).push(d));
      Object.values(byMonth).forEach((grp) => grp.sort((a, b) => b.index - a.index).forEach((d, k) => pos.set(idx(d), { x: X(d.t) + (k - (grp.length - 1) / 2) * R * 1.5, y: Y(d.index) })));
      axes = frame(X, Y, xt, yt, (v) => { const y = Math.floor(v + 1e-6); return `${MONTHS[Math.round((v - y) * 12) % 12]} ${String(y).slice(2)}`; }, (v) => v, "Release date", "Intelligence index");
      const path = (st) => { if (!st.length) return ""; let p = `M${X(st[0].t).toFixed(1)},${Y(st[0].index).toFixed(1)}`; for (let i = 1; i < st.length; i++) p += `H${X(st[i].t).toFixed(1)}V${Y(st[i].index).toFixed(1)}`; return p + `H${X(t1).toFixed(1)}`; };
      const fp = frontierSteps(data.filter((d) => !d.open)), fo = frontierSteps(data.filter((d) => d.open));
      extra = `<path class="frontier p" d="${path(fp)}"/><path class="frontier o" d="${path(fo)}"/>`;
      const tag = (st, txt, col) => { if (!st.length) return; const y = Y(st[st.length - 1].index) - 9, w = tw(txt) + 6; extra += `<text class="flbl" fill="${col}" x="${W - m.r}" y="${y}" text-anchor="end">${txt}</text>`; obst.push({ x: W - m.r - w, y: y - 13, w, h: 18 }); };
      tag(fp, "Best proprietary", "var(--syn2)"); tag(fo, "Best open weights", "var(--syn)");
      [fp, fo].forEach((st) => st.forEach((d, i) => { const xa = X(d.t), xb = st[i + 1] ? X(st[i + 1].t) : X(t1), y = Y(d.index); obst.push({ x: xa, y: y - 3, w: xb - xa, h: 6 }); if (st[i + 1]) { const y2 = Y(st[i + 1].index); obst.push({ x: xb - 3, y: Math.min(y, y2), w: 6, h: Math.abs(y - y2) }); } }));
      prio = (d) => (fp.includes(d) || fo.includes(d) ? 100 : 0) + d.index;
    }
    const items = data.filter((d) => pos.has(idx(d))).sort((a, b) => prio(b) - prio(a)).slice(0, narrow ? 8 : 16).map((d) => ({ ...pos.get(idx(d)), r: R, text: d.name }));
    const dots = [...pos.values()].map((p) => ({ x: p.x - R - 1, y: p.y - R - 1, w: 2 * R + 2, h: 2 * R + 2 }));
    return { W, H, pos, R, axes, extra, labels: placeLabels(items, { x0: m.l + 2, x1: W - 4, y0: 4, y1: H - m.b - 2 }, dots.concat(obst)) };
  }
  function chartHead(kind) {
    const d = shown(); if (!d.length) { $("#h-ch").textContent = "Charts"; $("#ch-p").textContent = ""; return; }
    const lead = maxBy(d, (m) => m.index);
    if (kind === "value") {
      const val = maxBy(d.filter((m) => m !== lead && m.index >= lead.index * 0.6), (m) => m.value) || lead;
      $("#h-ch").textContent = val !== lead ? `${val.name} gets ${pct(val.index / lead.index)} of the top score for ${pct(val.blended / lead.blended)} of the price` : `${lead.name} leads at ${lead.index}`;
      $("#ch-p").textContent = "Price is blended at three input tokens to one output token, on a log scale. The dashed box marks models that beat the median on both.";
    } else if (kind === "coding") {
      const c = maxBy(d, (m) => m.bench.fcode ?? -1), cv = maxBy(d.filter((m) => m.bench.fcode != null && m !== c && m.bench.fcode >= c.bench.fcode * 0.75), (m) => m.bench.fcode / m.blended) || c;
      $("#h-ch").textContent = cv !== c ? `${c.name} codes best at ${pv(c.bench.fcode)}; ${cv.name} reaches ${pv(cv.bench.fcode)} for ${pct(cv.blended / c.blended)} of the price` : `${c.name} codes best at ${pv(c.bench.fcode)}`;
      $("#ch-p").textContent = "FrontierCode 2.0 is Artificial Analysis's set of hard programming problems. Price is blended at three input tokens to one output token, on a log scale.";
    } else if (kind === "speed") {
      const f = maxBy(d, (m) => m.speed), med = median(d.map((m) => m.speed)), slow = maxBy(d, (m) => m.ttft);
      $("#h-ch").textContent = `${f.name} streams ${Math.round(f.speed)} tokens a second, ${(f.speed / med).toFixed(1)} times the median`;
      $("#ch-p").textContent = `Up and to the left is best. Each model is measured at its highest-scoring reasoning setting, so heavy thinkers sit far to the right: ${slow.name} takes ${Math.round(slow.ttft)} seconds before its first answer token.`;
    } else {
      const fp = frontierSteps(d.filter((m) => !m.open)), fo = frontierSteps(d.filter((m) => m.open));
      if (fp.length && fo.length) {
        const bp = fp[fp.length - 1], bo = fo[fo.length - 1], gap = +(bp.index - bo.index).toFixed(1), caught = fp.find((m) => m.index >= bo.index), lag = caught ? Math.round((bo.t - caught.t) * 12) : 0;
        $("#h-ch").textContent = gap > 0 ? `Open weights trail the frontier by ${gap} points` : "Open weights have caught the frontier";
        $("#ch-p").textContent = `Current models by release date. The best open model, ${bo.name}, scores ${bo.index} against ${bp.index} for ${bp.name}.${caught && lag > 0 ? ` Proprietary models first reached ${bo.index} with ${caught.name}, about ${lag} months earlier.` : ""}`;
      } else { $("#h-ch").textContent = "Progress over time"; $("#ch-p").textContent = "Show both proprietary and open-weights models to compare them."; }
    }
  }
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  function drawChart(animate = true) {
    const kind = state.chart, Lc = chartLayout(kind);
    chartHead(kind);
    $("#ctabs").querySelectorAll("button").forEach((b) => { const on = b.dataset.k === kind; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    const alive = new Set(shown());
    const pts = ALL.map((m, i) => `<g class="pt${alive.has(m) && Lc.pos.has(i) ? "" : " dim"}" data-i="${i}" tabindex="${Lc.pos.has(i) ? 0 : -1}" role="img" aria-label="${esc(m.name)}" style="${Lc.pos.has(i) ? "" : "display:none"}"><circle class="ring" r="${Lc.R}"/>${modelLogo(m) ? `<image href="${modelLogo(m)}" x="${-Lc.R * 0.62}" y="${-Lc.R * 0.62}" width="${Lc.R * 1.24}" height="${Lc.R * 1.24}"/>` : ""}</g>`).join("");
    svg.innerHTML = `<g class="axes">${Lc.axes}</g><g class="extra">${Lc.extra}</g><g class="pts">${pts}</g><g class="labels" style="opacity:0">${Lc.labels}</g>`;
    const els = [...svg.querySelectorAll(".pt")], lbl = svg.querySelector(".labels");
    const from = new Map(CH.cur), dur = animate && !reduce ? 750 : 0, t0 = performance.now();
    cancelAnimationFrame(CH.raf);
    const frameFn = (now) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = ease(k);
      els.forEach((el) => {
        const i = +el.dataset.i, b = Lc.pos.get(i); if (!b) return;
        const a = from.get(i) || { x: b.x, y: Lc.H - 46 };
        const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e;
        el.setAttribute("transform", `translate(${x.toFixed(1)},${y.toFixed(1)})`);
        CH.cur.set(i, { x, y });
      });
      if (k < 1) CH.raf = requestAnimationFrame(frameFn); else lbl.style.opacity = 1;
    };
    CH.raf = requestAnimationFrame(frameFn);
  }

  /* ---------- compare ---------- */
  const CCOL = ["var(--c1)", "var(--c2)", "var(--c3)"];
  function defaultCompare() {
    const lead = maxBy(ALL, (m) => m.index), ob = maxBy(ALL.filter((m) => m.open && m !== lead), (m) => m.index);
    const val = maxBy(ALL.filter((m) => m !== lead && m !== ob && m.index >= lead.index * 0.6), (m) => m.value);
    state.cmp = [lead, ob, val].filter(Boolean).map(idx).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  }
  function toggleCompare(i, force) {
    const has = state.cmp.includes(i), want = force ?? !has;
    if (want && !has) { state.cmp.push(i); if (state.cmp.length > 3) state.cmp.shift(); }
    if (!want && has) state.cmp = state.cmp.filter((x) => x !== i);
    compare(); leaderboard();
  }
  function compare() {
    const ms = state.cmp.map((i) => ALL[i]).filter(Boolean);
    $("#cmp-chips").innerHTML = ms.map((m, k) => `<span class="cchip"><i class="sw" style="background:${CCOL[k]}"></i>${tile(modelLogo(m), m.name, "sm")}${esc(m.name)}<button type="button" data-rm="${idx(m)}" aria-label="Remove ${esc(m.name)}">×</button></span>`).join("");
    $("#cmp-add").innerHTML = `<option value="">${ms.length >= 3 ? "Swap in a model" : "Add a model"}</option>` + ALL.map((m, i) => (state.cmp.includes(i) ? "" : `<option value="${i}">${esc(m.name)}</option>`)).join("");
    // radar
    const S = 440, c = S / 2, R = 150, n = DIMS.length;
    const pt = (k, v) => { const a = -Math.PI / 2 + (k / n) * Math.PI * 2; return [c + Math.cos(a) * R * v, c + Math.sin(a) * R * v]; };
    let s = "";
    [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<polygon class="rgrid" points="${DIMS.map((_, k) => pt(k, f).join(",")).join(" ")}"/>`; });
    DIMS.forEach((d, k) => {
      const [x, y] = pt(k, 1), [lx, ly] = pt(k, 1.2);
      s += `<line class="raxis" x1="${c}" y1="${c}" x2="${x}" y2="${y}"/><text class="rl" x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - c) < 5 ? "middle" : lx > c ? "start" : "end"}">${d.label}</text>`;
    });
    ms.forEach((m, j) => {
      const P = DIMS.map((d, k) => pt(k, Math.max(0.02, nv(d, m))));
      s += `<polygon points="${P.map((p) => p.join(",")).join(" ")}" fill="${CCOL[j]}" fill-opacity=".14" stroke="${CCOL[j]}" stroke-width="2" stroke-linejoin="round"/>`;
      P.forEach((p, k) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${CCOL[j]}" stroke="var(--s1)" stroke-width="2"><title>${esc(m.name)}: ${esc(DIMS[k].fmt(m))}</title></circle>`; });
    });
    $("#radar").setAttribute("viewBox", `-40 -10 ${S + 80} ${S + 20}`);
    $("#radar").innerHTML = s;
    // table
    const ROWS = [
      ["Intelligence", (m) => m.index, (v) => v, 1], ...BENCH.map(([k, , short]) => [short, (m) => m.bench[k], pv, 1]),
      ["Output speed", (m) => m.speed, (v) => Math.round(v) + " tok/s", 1], ["First answer token", (m) => m.ttft, (v) => v.toFixed(1) + " s", -1],
      ["Input price", (m) => m.pin, usd, -1], ["Output price", (m) => m.pout, usd, -1], ["Blended price", (m) => m.blended, usd, -1],
      ["Context", (m) => m.context, ctx, 1], ["Value", (m) => m.value, (v) => Math.round(v), 1],
    ];
    $("#cmpt").innerHTML = ms.length ? `<thead><tr><th scope="col"><span class="vh">Measure</span></th>${ms.map((m, k) => `<th scope="col"><span class="hd"><i class="sw" style="background:${CCOL[k]}"></i>${esc(m.name)}</span></th>`).join("")}</tr></thead>
      <tbody>${ROWS.map(([label, f, fmt, dir]) => {
        const vals = ms.map(f), ok = vals.filter((v) => v != null), best = ok.length > 1 ? (dir > 0 ? Math.max(...ok) : Math.min(...ok)) : null;
        return `<tr><th scope="row">${label}</th>${vals.map((v) => `<td class="${v != null && v === best ? "best" : ""}">${v == null ? "–" : fmt(v)}</td>`).join("")}</tr>`;
      }).join("")}<tr><th scope="row">Weights</th>${ms.map((m) => `<td>${m.open ? "Open" : "Closed"}</td>`).join("")}</tr><tr><th scope="row">Released</th>${ms.map((m) => `<td>${esc(relDate(m.released))}</td>`).join("")}</tr><tr><th scope="row">Setting tested</th>${ms.map((m) => `<td>${esc(m.setting || "Default")}</td>`).join("")}</tr></tbody>` : `<tbody><tr><td>Add a model to start comparing.</td></tr></tbody>`;
    if (ms.length < 2) { $("#cmp-v").textContent = "Add another model to compare."; return; }
    const wins = ms.map((m) => ROWS.filter(([, f, , dir]) => { const vals = ms.map(f).filter((v) => v != null); const v = f(m); return v != null && vals.length > 1 && v === (dir > 0 ? Math.max(...vals) : Math.min(...vals)); }).length);
    const w = ms[wins.indexOf(Math.max(...wins))];
    $("#cmp-v").textContent = `${w.name} leads on ${Math.max(...wins)} of ${ROWS.length} measures`;
  }

  /* ---------- benchmarks ---------- */
  function benchmarks() {
    const d = shown();
    const cols = [["index", "Intelligence index", "Index"], ...BENCH];
    const get = (m, k) => (k === "index" ? m.index : m.bench[k]);
    const rows = [...d].sort((a, b) => ((get(a, state.heat) ?? -1) - (get(b, state.heat) ?? -1)) * state.heatDir);
    const range = {};
    cols.forEach(([k]) => { const v = d.map((m) => get(m, k)).filter((x) => x != null); range[k] = [Math.min(...v), Math.max(...v)]; });
    const cell = (m, k) => {
      const v = get(m, k); if (v == null) return `<td>–</td>`;
      const [lo, hi] = range[k], t = hi > lo ? (v - lo) / (hi - lo) : 1, p = Math.round(5 + t * 80);
      return `<td style="background:color-mix(in oklab, #6ee7ff ${p}%, #0b0f1a);color:${p > 52 ? "#04121a" : "var(--ink)"};font-weight:${p > 52 ? 700 : 500}">${v}</td>`;
    };
    $("#heat").innerHTML = `<thead><tr><th scope="col"><span class="vh">Model</span></th>${cols.map(([k, full, short]) => `<th scope="col"><button type="button" data-k="${k}" title="${esc(full)}"${state.heat === k ? ` aria-sort="${state.heatDir < 0 ? "descending" : "ascending"}"` : ""}>${esc(short)}${state.heat === k ? (state.heatDir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((m) => `<tr><th scope="row"><span class="in" data-i="${idx(m)}">${tile(modelLogo(m), m.name, "sm")}${esc(m.name)}</span></th>${cols.map(([k]) => cell(m, k)).join("")}</tr>`).join("")}</tbody>`;
    $("#bench-key").innerHTML = BENCH.map(([, full, short, desc]) => `<div><dt>${esc(short)}</dt><dd>${esc(desc)}${short !== full ? ` (${esc(full)})` : ""}</dd></div>`).join("");
    if (!d.length) { $("#h-bench").textContent = "Benchmarks"; return; }
    const meds = BENCH.map(([k, full]) => ({ k, full, med: median(d.map((m) => m.bench[k]).filter((x) => x != null)) }));
    const hard = minBy(meds, (x) => x.med), best = maxBy(d, (m) => m.bench[hard.k] ?? -1);
    $("#h-bench").textContent = `Benchmarks: ${hard.full} is the hardest, and ${best.name} tops it at ${pv(best.bench[hard.k])}`;
  }

  /* ---------- cost ---------- */
  function cost() {
    const T = Math.max(0, +state.tokens || 0), sh = state.share / 100;
    const d = shown().map((m) => ({ m, inp: T * sh * m.pin, out: T * (1 - sh) * m.pout })).sort((a, b) => a.inp + a.out - (b.inp + b.out));
    const max = Math.max(...d.map((x) => x.inp + x.out), 0) || 1;
    $("#costbars").innerHTML = d.length ? d.map(({ m, inp, out }) => {
      const tot = inp + out;
      return `<div class="crow" data-i="${idx(m)}" title="${esc(m.name)}: input ${usd(inp)}, output ${usd(out)}"><div class="nm">${tile(modelLogo(m), m.name, "sm")}${esc(m.name)}</div>
        <div class="ctr"><div class="cbar" style="--w:${(tot / max).toFixed(4)}">${inp > 0 ? `<i class="ci" style="width:${((inp / (tot || 1)) * 100).toFixed(2)}%"></i>` : ""}${out > 0 ? `<i class="co"></i>` : ""}</div><span class="cval">${usd(tot)}</span></div></div>`;
    }).join("") : `<p class="fempty">No models match these filters.</p>`;
    $("#share-out").textContent = state.share + "%";
    if (!d.length) { $("#h-cost").textContent = "Monthly cost"; return; }
    const lo = d[0], hi = d[d.length - 1];
    $("#h-cost").textContent = d.length === 1 ? `At ${T.toLocaleString("en-US")}M tokens a month, ${lo.m.name} costs ${usd(lo.inp + lo.out)}` : `At ${T.toLocaleString("en-US")}M tokens a month, bills run from ${usd(lo.inp + lo.out)} to ${usd(hi.inp + hi.out)}`;
  }

  /* ---------- drawer ---------- */
  const drawer = $("#drawer"), scrim = $("#scrim");
  let lastFocus = null, current = null;
  function openDrawer(m) {
    current = m; lastFocus = document.activeElement;
    const n = ALL.length;
    const T = 100, cost100 = T * 0.75 * m.pin + T * 0.25 * m.pout;
    const stat = (t, v, s) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}<small>${esc(s)}</small></dd></div>`;
    $("#d-in").innerHTML = `<div class="d-top">${tile(modelLogo(m), m.name, "lg")}<div><h2 id="d-name">${esc(m.name)}</h2><p>${esc(m.lab)}, ${m.open ? "open weights" : "proprietary"}, released ${esc(relDate(m.released))}. Tested at the ${esc((m.setting || "default").toLowerCase())} setting.</p></div><button type="button" class="d-close" data-act="close" aria-label="Close">×</button></div>
      <dl class="d-stats">
        ${stat("Intelligence", m.index.toFixed(1), `rank ${rankOf(m, (x) => x.index)} of ${n}`)}
        ${stat("Blended price", usd(m.blended), `${usd(m.pin)} in, ${usd(m.pout)} out per M`)}
        ${stat("Output speed", Math.round(m.speed) + " tok/s", `rank ${rankOf(m, (x) => x.speed)} of ${n}`)}
        ${stat("First answer token", m.ttft.toFixed(1) + " s", `rank ${rankOf(m, (x) => x.ttft, false)} of ${n}`)}
        ${stat("Context window", ctx(m.context) + " tokens", `rank ${rankOf(m, (x) => x.context)} of ${n}`)}
        ${stat("Value", Math.round(m.value) + " pts per $", `rank ${rankOf(m, (x) => x.value)} of ${n}`)}
      </dl>
      <div class="d-sec"><h3>Benchmarks</h3><div class="d-bars">${BENCH.map(([k, full]) => `<div class="d-bar"><span title="${esc(full)}">${esc(BENCH.find((b) => b[0] === k)[2])}</span><i style="--w:${((m.bench[k] ?? 0) / 100).toFixed(3)}"></i><b>${m.bench[k] != null ? pv(m.bench[k]) : "–"}</b></div>`).join("")}</div></div>
      <div class="d-sec"><h3>Typical monthly cost</h3><p style="color:var(--ink2);font-size:.92rem">${usd(cost100)} for 100M tokens a month at 75% input, ${(() => { const r = rankOf(m, (x) => x.pin * 0.75 + x.pout * 0.25, false); return r === 1 ? "the cheapest in the atlas" : r === n ? "the most expensive in the atlas" : `the ${ord(r)} cheapest of ${n}`; })()}.</p></div>
      <div class="d-act"><button type="button" class="btn sm" data-act="cmp">${state.cmp.includes(idx(m)) ? "Remove from compare" : "Add to compare"}</button><button type="button" class="btn sm ghost" data-act="close">Close</button></div>
      ${(() => { const st = NEWS.filter((x) => (x.models || []).includes(m.name)); return st.length ? `<div class="d-sec"><h3>In the news</h3>${st.map((x) => `<p style="font-size:.9rem;margin-bottom:8px"><a href="${esc(x.url)}" rel="noopener">${esc(x.title)}</a> <span class="muted">${esc(shortDate(x.date))}, ${esc(x.source)}</span></p>`).join("")}</div>` : ""; })()}
      <p class="d-note">Sources: Artificial Analysis (scores, speed, latency) and models.dev (price, context, release date), retrieved ${esc(relDate(ASOF))}.</p>`;
    drawer.hidden = false; scrim.hidden = false;
    drawer.querySelector(".d-close").focus();
  }
  function closeDrawer() { drawer.hidden = true; scrim.hidden = true; current = null; lastFocus?.focus?.(); }
  drawer.addEventListener("click", (e) => {
    const a = e.target.closest("[data-act]")?.dataset.act; if (!a) return;
    if (a === "close") closeDrawer();
    if (a === "cmp" && current) { toggleCompare(idx(current)); openDrawer(current); }
  });
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (drawer.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeDrawer(); }
    if (e.key === "Tab") {
      const f = [...drawer.querySelectorAll("button, [href], input, select")];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- global search ---------- */
  const gq = $("#gq"), gl = $("#gq-list");
  let gsel = 0, gres = [];
  function gRender() {
    const q = gq.value.trim().toLowerCase();
    gres = q ? ALL.filter((m) => (m.name + " " + m.lab).toLowerCase().includes(q)).sort((a, b) => b.index - a.index).slice(0, 7) : [];
    gsel = Math.min(gsel, Math.max(0, gres.length - 1));
    if (!q) { gl.hidden = true; gq.setAttribute("aria-expanded", "false"); return; }
    gl.innerHTML = gres.length ? gres.map((m, i) => `<li role="option" id="gq-${i}" data-i="${idx(m)}" aria-selected="${i === gsel}">${tile(modelLogo(m), m.name, "sm")}<span>${esc(m.name)} <small>${esc(m.lab)}</small></span><b>${m.index}</b></li>`).join("") : `<li role="option" aria-disabled="true"><span>No model matches</span></li>`;
    gl.hidden = false; gq.setAttribute("aria-expanded", "true");
    if (gres.length) gq.setAttribute("aria-activedescendant", "gq-" + gsel); else gq.removeAttribute("aria-activedescendant");
  }
  const gOpen = (m) => { gq.value = ""; gRender(); openDrawer(m); };
  gq.addEventListener("input", () => { gsel = 0; gRender(); });
  gq.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!gres.length) return; gsel = (gsel + (e.key === "ArrowDown" ? 1 : -1) + gres.length) % gres.length; gRender(); }
    else if (e.key === "Enter" && gres[gsel]) { e.preventDefault(); gOpen(gres[gsel]); }
    else if (e.key === "Escape") { gq.value = ""; gRender(); }
  });
  gl.addEventListener("mousedown", (e) => { const li = e.target.closest("li[data-i]"); if (li) { e.preventDefault(); gOpen(ALL[+li.dataset.i]); } });
  gq.addEventListener("blur", () => setTimeout(() => { gl.hidden = true; gq.setAttribute("aria-expanded", "false"); }, 120));

  /* ---------- render ---------- */
  function renderFiltered() { leaderboard(); drawChart(); benchmarks(); cost(); }
  function renderAll() { computeRanges(); picks(); overview(); news(); chips(); finder(); renderFiltered(); compare(); }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const p = e.target.closest(".pick, .fi, .crow, .heat .in, .ovtop button, .rel button, .nmodels button");
    if (p && p.dataset.i != null && ALL[+p.dataset.i]) openDrawer(ALL[+p.dataset.i]);
  });
  $("#sizeby").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.size = b.dataset.k;
    $$("#sizeby button").forEach((x) => x.setAttribute("aria-checked", x === b));
    brain.resize();
  });
  $("#fform").addEventListener("submit", (e) => e.preventDefault());
  $("#presets").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.preset = b.dataset.k; state.w = { ...PRESETS[b.dataset.k][1] };
    finderUI(); restoreLimits(); finder();
  });
  $("#weights").addEventListener("input", (e) => {
    const k = e.target.id.replace("w-", ""); if (!(k in state.w)) return;
    state.w[k] = +e.target.value; $("#wo-" + k).textContent = e.target.value;
    state.preset = ""; $$("#presets button").forEach((b) => b.setAttribute("aria-pressed", "false"));
    finder();
  });
  const restoreLimits = () => { $("#fmax").value = FMAX.findIndex((f) => f[1] === state.fmax); $("#fctx").value = FCTX.findIndex((f) => f[1] === state.fctx); $("#fopen").checked = state.fopen; };
  $("#fmax").addEventListener("change", (e) => { state.fmax = FMAX[+e.target.value][1]; finder(); });
  $("#fctx").addEventListener("change", (e) => { state.fctx = FCTX[+e.target.value][1]; finder(); });
  $("#fopen").addEventListener("change", (e) => { state.fopen = e.target.checked; finder(); });

  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const l = b.dataset.lab;
    if (!l) return setLabs([]);
    const s = new Set(state.labs); s.has(l) ? s.delete(l) : s.add(l); setLabs([...s]);
  });
  $("#ntopics").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { nstate.topic = b.dataset.t; news(); } });
  $("#nq").addEventListener("input", (e) => { nstate.q = e.target.value; news(); });
  $("#lopen").addEventListener("change", (e) => { state.open = e.target.checked; renderFiltered(); brain.redraw(); });
  $("#lq").addEventListener("input", (e) => { state.q = e.target.value; leaderboard(); });
  $("#lbt").addEventListener("click", (e) => {
    const h = e.target.closest("th button");
    if (h) { const k = h.dataset.k; if (state.sort === k) state.dir *= -1; else { state.sort = k; state.dir = LOW_FIRST.includes(k) ? 1 : -1; } leaderboard(); $(`#lbt [data-k="${state.sort}"]`).focus(); return; }
    const c = e.target.closest("input[data-c]");
    if (c) { toggleCompare(+c.dataset.c, c.checked); return; }
    const r = e.target.closest("tbody tr"); if (r && ALL[+r.dataset.i]) openDrawer(ALL[+r.dataset.i]);
  });
  $("#lbt").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.target.tagName !== "TR") return;
    openDrawer(ALL[+e.target.dataset.i]);
  });

  $("#ctabs").innerHTML = Object.entries(CHARTS).map(([k, c]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === state.chart}">${c.tab}</button>`).join("");
  $("#ctabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { state.chart = b.dataset.k; drawChart(); } });
  $("#ctabs").addEventListener("keydown", (e) => {
    if (!/Arrow(Left|Right)/.test(e.key)) return;
    const ks = Object.keys(CHARTS), i = ks.indexOf(state.chart);
    state.chart = ks[(i + (e.key === "ArrowRight" ? 1 : -1) + ks.length) % ks.length]; drawChart();
    $(`#ctabs [data-k="${state.chart}"]`).focus(); e.preventDefault();
  });
  const chartHover = (e) => {
    const t = e.target.closest(".pt"); if (!t) return hideTip();
    const m = ALL[+t.dataset.i]; let x = e.clientX, y = e.clientY;
    if (e.type === "focusin") { const r = t.getBoundingClientRect(); x = r.right; y = r.top; }
    showTip(modelTip(m), x, y);
  };
  svg.addEventListener("pointermove", chartHover); svg.addEventListener("focusin", chartHover);
  svg.addEventListener("pointerleave", hideTip); svg.addEventListener("focusout", hideTip);
  svg.addEventListener("click", (e) => { const t = e.target.closest(".pt"); if (t) { hideTip(); openDrawer(ALL[+t.dataset.i]); } });
  svg.addEventListener("keydown", (e) => { const t = e.target.closest(".pt"); if (t && e.key === "Enter") openDrawer(ALL[+t.dataset.i]); });

  $("#cmp-chips").addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b) toggleCompare(+b.dataset.rm, false); });
  $("#cmp-add").addEventListener("change", (e) => { if (e.target.value !== "") toggleCompare(+e.target.value, true); });

  $("#heat").addEventListener("click", (e) => {
    const b = e.target.closest("th button"); if (!b) return;
    if (state.heat === b.dataset.k) state.heatDir *= -1; else { state.heat = b.dataset.k; state.heatDir = -1; }
    benchmarks(); $(`#heat [data-k="${state.heat}"]`).focus();
  });
  $("#tokens").addEventListener("input", (e) => { state.tokens = e.target.value; cost(); });
  $("#share").addEventListener("input", (e) => { state.share = +e.target.value; cost(); });

  /* ---------- data panel ---------- */
  const strip = (list) => list.map(({ blended, t, value, ...rest }) => rest);
  const fillJson = () => { $("#json").value = JSON.stringify(strip(ALL), null, 2); };
  const msg = (t, err) => { const m = $("#msg"); m.textContent = t; m.className = err ? "err" : ""; };
  function validate(d) {
    if (!Array.isArray(d) || !d.length) throw new Error("Expected a non-empty JSON array of models.");
    d.forEach((m, i) => {
      const miss = ["name", "lab", "index", "pin", "pout", "speed", "ttft", "context"].filter((k) => m[k] == null);
      if (miss.length) throw new Error(`Model ${i + 1} is missing ${miss.join(", ")}.`);
      ["index", "pin", "pout", "speed", "ttft", "context"].forEach((k) => { if (typeof m[k] !== "number" || !(m[k] > 0)) throw new Error(`Model ${i + 1}: ${k} must be a positive number.`); });
      m.name = String(m.name); m.lab = String(m.lab); m.released = String(m.released || "2026-01-01"); m.open = !!m.open;
      if (m.logo != null) m.logo = String(m.logo);
    });
    return d;
  }
  const reboot = () => { CH.cur = new Map(); defaultCompare(); renderAll(); brain.build(); };
  $("#apply").addEventListener("click", () => {
    try {
      const d = validate(JSON.parse($("#json").value));
      ALL = norm(d);
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* not saved */ }
      reboot(); msg(`Applied ${d.length} models.`);
    } catch (e) { msg("Not applied. " + e.message, true); }
  });
  $("#reset").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    ALL = norm(window.MODELS); reboot(); fillJson(); msg("Sample data restored.");
  });
  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#json").value); msg("JSON copied."); }
    catch (e) { $("#json").select(); msg("Copy was blocked. The text is selected: press Ctrl+C or Cmd+C.", true); }
  });
  addEventListener("claude:export", (e) => e.detail?.setRows?.("#lbt", shown().map((m) => ({
    Model: m.name, Lab: m.lab, Released: m.released, Weights: m.open ? "Open" : "Closed", Intelligence: m.index,
    "FrontierCode": m.bench.fcode, "Terminal-Bench": m.bench.term, "HLE": m.bench.hle, "Tok/s": m.speed, "First answer token (s)": m.ttft,
    "Input $/M": m.pin, "Output $/M": m.pout, "Context (K)": m.context,
  }))));

  /* ---------- pages ---------- */
  const VIEWS = ["overview", "leaderboard", "charts", "compare", "finder", "news"];
  function route() {
    const h = location.hash.slice(1), v = VIEWS.includes(h) ? h : "overview";
    $$(".view").forEach((el) => { el.hidden = el.dataset.view !== v; });
    $$("#links a, #tabbar a").forEach((a) => (a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    document.title = v === "overview" ? "Model Atlas" : `${$(`#links a[data-v="${v}"]`).textContent} · Model Atlas`;
    hideTip(); closeDrawerQuiet();
    scrollTo({ top: 0, behavior: "instant" });
    if (v === "charts") requestAnimationFrame(() => drawChart(true));
    if (v === "overview") requestAnimationFrame(() => brain.build());
    if (v === "leaderboard") leaderboard();
  }
  function closeDrawerQuiet() { if (!drawer.hidden) { drawer.hidden = true; scrim.hidden = true; current = null; } }
  addEventListener("hashchange", route);
  $$(".asof").forEach((el) => { el.textContent = relDate(ASOF); });

  /* ---------- boot ---------- */
  computeRanges(); finderUI(); restoreLimits(); defaultCompare(); fillJson(); renderAll();
  route();
  let lastW = svg.clientWidth;
  new ResizeObserver(() => { const w = svg.clientWidth; if (Math.abs(w - lastW) > 2) { lastW = w; drawChart(false); } }).observe(svg);
  document.fonts?.ready.then(() => { drawChart(false); brain.build(); });
}
