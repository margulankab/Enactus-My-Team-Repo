{
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "model-atlas-data-v1";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const BENCH = [
    ["gpqa", "GPQA Diamond", "GPQA", "Graduate-level science questions"],
    ["hle", "Humanity's Last Exam", "HLE", "Expert questions across many fields"],
    ["swe", "SWE-bench Verified", "SWE-bench", "Fixing real GitHub issues"],
    ["aime", "AIME 2025", "AIME", "Competition mathematics"],
    ["lcb", "LiveCodeBench", "LiveCode", "Fresh programming problems"],
    ["mmlu", "MMLU-Pro", "MMLU-Pro", "Broad knowledge and reasoning"],
  ];

  const usd = (v) => (v >= 100 ? "$" + Math.round(v).toLocaleString("en-US") : "$" + v.toFixed(2));
  const ctx = (k) => (k >= 1000 ? (k / 1000).toFixed(k % 1000 ? 1 : 0) + "M" : Math.round(k) + "K");
  const pct = (v) => Math.round(v * 100) + "%";
  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  const maxBy = (a, f) => a.reduce((b, m) => (b == null || f(m) > f(b) ? m : b), null);
  const minBy = (a, f) => a.reduce((b, m) => (b == null || f(m) < f(b) ? m : b), null);

  const METRICS = {
    index: { label: "Intelligence", long: "intelligence index", get: (m) => m.index, fmt: (v) => v.toFixed(0), hi: true, verb: "scores highest" },
    speed: { label: "Speed", long: "output speed", get: (m) => m.speed, fmt: (v) => Math.round(v) + " tok/s", hi: true, verb: "is the fastest" },
    blended: { label: "Price", long: "blended price per million tokens", get: (m) => m.blended, fmt: usd, hi: false, verb: "is the cheapest" },
    ttft: { label: "Latency", long: "time to first token", get: (m) => m.ttft, fmt: (v) => v.toFixed(1) + " s", hi: false, verb: "answers soonest" },
    context: { label: "Context", long: "context window", get: (m) => m.context, fmt: (v) => ctx(v), hi: true, verb: "holds the most context" },
  };

  const state = { lab: "", open: false, q: "", metric: "index", heat: "index", heatDir: -1, reg: "index", regDir: -1, a: null, b: null, tokens: 100, share: 75, step: 0 };

  const toT = (s) => { const [y, mo] = String(s || "2025-01").split("-").map(Number); return y + ((mo || 1) - 1) / 12; };
  const norm = (list) => list.map((m) => ({ ...m, bench: m.bench || {}, blended: (3 * m.pin + m.pout) / 4, t: toT(m.released) }));
  function loadSaved() {
    try { const s = localStorage.getItem(KEY); if (s) { const d = JSON.parse(s); if (Array.isArray(d) && d.length) return d; } } catch (e) { /* storage unavailable */ }
    return null;
  }
  let ALL = norm(loadSaved() || window.MODELS);
  const shown = () => ALL.filter((m) => !state.open || m.open);
  const isHi = (m) => !!state.lab && m.lab === state.lab;
  const isDim = (m) => !!state.lab && m.lab !== state.lab;

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 18, top = y + 18;
    if (left + r.width > innerWidth - 8) left = x - r.width - 18;
    if (top + r.height > innerHeight - 8) top = y - r.height - 18;
    tip.style.left = Math.max(8, left) + "px"; tip.style.top = Math.max(8, top) + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  const modelTip = (m) => `<b>${esc(m.name)}</b><span>${esc(m.lab)}, ${m.open ? "open weights" : "proprietary"}, ${esc(m.released)}</span>
    <table><tr><td>Intelligence</td><td>${m.index}</td></tr><tr><td>Blended price</td><td>${usd(m.blended)}</td></tr>
    <tr><td>Input / output</td><td>${usd(m.pin)} / ${usd(m.pout)}</td></tr><tr><td>Speed</td><td>${Math.round(m.speed)} tok/s</td></tr>
    <tr><td>First token</td><td>${m.ttft.toFixed(1)} s</td></tr><tr><td>Context</td><td>${ctx(m.context)}</td></tr></table>`;

  addEventListener("scroll", () => { tip.hidden = true; }, { passive: true });

  /* ---------- intro ---------- */
  function heroStats() {
    const d = ALL;
    const lead = maxBy(d, (m) => m.index), fast = maxBy(d, (m) => m.speed), big = maxBy(d, (m) => m.context);
    const spread = maxBy(d, (m) => m.blended).blended / minBy(d, (m) => m.blended).blended;
    $("#n-models").textContent = d.length;
    $("#n-labs").textContent = new Set(d.map((m) => m.lab)).size;
    const stat = (v, label) => `<div><dt>${esc(label)}</dt><dd>${esc(v)}</dd></div>`;
    $("#stats").innerHTML =
      stat(String(lead.index), `Top intelligence score, ${lead.name}`) +
      stat(Math.round(spread) + "×", "Price gap between the most and least expensive") +
      stat(Math.round(fast.speed) + " tok/s", `Fastest output, ${fast.name}`) +
      stat(ctx(big.context), `Largest context window, ${big.name}`);
  }

  /* ---------- scales, ticks, labels ---------- */
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const logS = (d0, d1, r0, r1) => (v) => r0 + ((Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0) || 1)) * (r1 - r0);
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => span / s <= n) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6));
    return out;
  }
  // ticks from zero that always reach past the largest value
  const yTicks = (max) => { const t = niceTicks(0, max * 1.05, 5); const st = t[1] - t[0] || 1; while (t[t.length - 1] < max * 1.02) t.push(+(t[t.length - 1] + st).toFixed(6)); return t; };
  const LOGT = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, bold) => { mctx.font = `${bold ? 700 : 500} 12.5px "Instrument Sans", system-ui, sans-serif`; return mctx.measureText(s).width; };
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function placeLabels(items, box, obstacles) {
    const taken = [...obstacles], out = [];
    const angles = [0, 180, -40, 40, 140, -140, -90, 90, -20, 20, 160, -160];
    const radii = box.x1 - box.x0 < 520 ? [10, 22, 36] : [10, 22, 36, 54, 76];
    for (const it of items) {
      const w = tw(it.text, it.bold) + 4, h = 16;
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
        const len = Math.hypot(cx - it.x, cy - it.y), s0 = it.r + 3;
        if (len > s0 + 8) lead = `<line class="lead" x1="${(it.x + ((cx - it.x) / len) * s0).toFixed(1)}" y1="${(it.y + ((cy - it.y) / len) * s0).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>`;
      }
      out.push(`${lead}<text class="lbl${it.bold ? " hi" : ""}" x="${(b.x + 2).toFixed(1)}" y="${(b.y + 12).toFixed(1)}">${esc(it.text)}</text>`);
    }
    return out.join("");
  }

  /* ---------- the map: one chart, four layouts ---------- */
  const svg = $("#map-svg");
  const MAP = { cur: new Map(), raf: 0, built: false };
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function buildMap() {
    svg.innerHTML = `<g class="axes"></g><g class="extra"></g>
      <g class="dots">${ALL.map((m, i) => `<circle class="mdot" data-i="${i}" r="0"/>`).join("")}</g>
      <g class="labels"></g><g class="hits">${ALL.map((m, i) => `<circle class="hit" tabindex="0" role="img" aria-label="${esc(m.name)}" data-i="${i}" r="0"/>`).join("")}</g>`;
    MAP.cur = new Map(); MAP.built = true;
  }

  function frontierSteps(list) {
    const s = [...list].sort((a, b) => a.t - b.t || b.index - a.index), out = []; let best = -1;
    for (const m of s) if (m.index > best) { best = m.index; out.push(m); }
    return out;
  }

  function layout(step) {
    const W = svg.clientWidth || 800, H = svg.clientHeight || 500;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const narrow = W < 560;
    const m = { t: 26, r: narrow ? 14 : 28, b: 44, l: narrow ? 40 : 54 };
    const vis = new Set(shown());
    const pos = new Map();
    let axes = "", extra = "", labelPrio = (d) => d.index, labelCount = 99, obst = [];
    const data = ALL.filter((d) => vis.has(d));
    const hide = (i) => { const c = MAP.cur.get(i); pos.set(i, { x: c ? c.x : W / 2, y: c ? c.y : H / 2, r: 0 }); };
    if (!data.length) {
      ALL.forEach((_, i) => hide(i));
      return { pos, axes: `<text class="ttl" x="${W / 2}" y="${H / 2}" text-anchor="middle">No models match. Clear the search or the open-weights filter.</text>`, extra: "", labels: "" };
    }

    const axisFrame = (X, Y, xt, yt, xFmt, yFmt, xl, yl) => {
      let s = "";
      yt.forEach((v) => { s += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${m.l - 10}" y="${Y(v) + 4}" text-anchor="end">${yFmt(v)}</text>`; });
      xt.forEach((v) => { s += `<line class="grid" y1="${m.t}" y2="${H - m.b}" x1="${X(v)}" x2="${X(v)}"/><text class="tick" y="${H - m.b + 18}" x="${X(v)}" text-anchor="middle">${xFmt(v)}</text>`; });
      return s + `<line class="base" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>
        <text class="ttl" x="${W - m.r}" y="${H - 6}" text-anchor="end">${esc(xl)}</text><text class="ttl" x="${m.l}" y="${m.t - 10}">${esc(yl)}</text>`;
    };

    if (step === 0) {
      const cx = W / 2, cy = H / 2 + 6, R = Math.min(W * 0.46, H * 0.44), max = Math.max(...data.map((d) => d.index));
      const order = [...data].sort((a, b) => b.index - a.index);
      order.forEach((d, k) => {
        const a = k * 2.39996 - 1.2, rad = Math.sqrt((k + 0.6) / order.length) * R;
        pos.set(ALL.indexOf(d), { x: cx + Math.cos(a) * rad * (W > H ? 1.3 : 1), y: cy + Math.sin(a) * rad * 0.92, r: 2.5 + (d.index / max) ** 2 * (narrow ? 8 : 11) });
      });
      labelCount = narrow ? 5 : 10;
    }

    if (step === 1) {
      const xs = data.map((d) => d.blended);
      const x0 = Math.min(...xs) / 1.5, x1 = Math.max(...xs) * 1.5;
      const X = logS(x0, x1, m.l, W - m.r);
      let xt = LOGT.filter((t) => t >= x0 && t <= x1); if (narrow) xt = xt.filter((_, i) => i % 2 === 0);
      const yt = yTicks(Math.max(...data.map((d) => d.index))), y1 = yt[yt.length - 1];
      const Y = lin(0, y1, H - m.b, m.t);
      data.forEach((d) => pos.set(ALL.indexOf(d), { x: X(d.blended), y: Y(d.index), r: narrow ? 4 : 4.5 }));
      axes = axisFrame(X, Y, xt, yt, (v) => "$" + v, (v) => v, "Blended price, US$ per million tokens (log scale)", "Intelligence index");
      if (data.length > 2) {
        const zx = X(median(xs)), zy = Y(median(data.map((d) => d.index)));
        const zt = narrow ? "Better value" : "Smarter and cheaper than the median";
        extra = `<rect class="zone" x="${m.l}" y="${m.t}" width="${Math.max(0, zx - m.l)}" height="${Math.max(0, zy - m.t)}"/><text class="zl" x="${m.l + 12}" y="${m.t + 20}">${zt}</text>`;
        obst.push({ x: m.l + 8, y: m.t + 6, w: tw(zt) + 10, h: 20 });
      }
    }

    if (step === 2) {
      const X = lin(0, Math.max(...data.map((d) => d.ttft)) * 1.06, m.l, W - m.r);
      const xt = niceTicks(0, Math.max(...data.map((d) => d.ttft)) * 1.06, narrow ? 4 : 6);
      const yt = yTicks(Math.max(...data.map((d) => d.speed))), y1 = yt[yt.length - 1];
      const Y = lin(0, y1, H - m.b, m.t);
      data.forEach((d) => pos.set(ALL.indexOf(d), { x: X(d.ttft), y: Y(d.speed), r: narrow ? 4 : 4.5 }));
      axes = axisFrame(X, Y, xt, yt, (v) => v + " s", (v) => v, "Seconds to first token", "Output tokens per second");
      labelPrio = (d) => d.speed; labelCount = narrow ? 6 : 12;
    }

    if (step === 3) {
      const ts = data.map((d) => d.t), t0 = Math.min(...ts) - 0.12, t1 = Math.max(...ts) + 0.2;
      const X = lin(t0, t1, m.l, W - m.r);
      const xt = niceTicks(t0, t1, narrow ? 3 : 6).filter((v) => Math.abs(v * 4 - Math.round(v * 4)) < 1e-6);
      const yt = yTicks(Math.max(...data.map((d) => d.index))), y1 = yt[yt.length - 1];
      const Y = lin(0, y1, H - m.b, m.t);
      data.forEach((d) => pos.set(ALL.indexOf(d), { x: X(d.t), y: Y(d.index), r: narrow ? 4 : 4.5 }));
      axes = axisFrame(X, Y, xt, yt, (v) => { const y = Math.floor(v + 1e-6); return `${months[Math.round((v - y) * 12) % 12]} ${String(y).slice(2)}`; }, (v) => v, "Release date", "Intelligence index");
      const path = (st) => {
        if (!st.length) return "";
        let p = `M${X(st[0].t).toFixed(1)},${Y(st[0].index).toFixed(1)}`;
        for (let i = 1; i < st.length; i++) p += `H${X(st[i].t).toFixed(1)}V${Y(st[i].index).toFixed(1)}`;
        return p + `H${X(t1).toFixed(1)}`;
      };
      const fp = frontierSteps(data.filter((d) => !d.open)), fo = frontierSteps(data.filter((d) => d.open));
      extra = `<path class="frontier p" pathLength="1" d="${path(fp)}"/><path class="frontier o" pathLength="1" d="${path(fo)}"/>`;
      if (fp.length) { const y = Y(fp[fp.length - 1].index) - 10; extra += `<text class="flbl" x="${W - m.r}" y="${y}" text-anchor="end">Proprietary</text>`; obst.push({ x: W - m.r - 90, y: y - 13, w: 90, h: 18 }); }
      if (fo.length) { const y = Y(fo[fo.length - 1].index) - 10; extra += `<text class="flbl" x="${W - m.r}" y="${y}" text-anchor="end">Open weights</text>`; obst.push({ x: W - m.r - 100, y: y - 13, w: 100, h: 18 }); }
      [fp, fo].forEach((st) => st.forEach((d, i) => {
        const xa = X(d.t), xb = st[i + 1] ? X(st[i + 1].t) : X(t1), y = Y(d.index);
        obst.push({ x: xa, y: y - 3, w: xb - xa, h: 6 });
        if (st[i + 1]) { const y2 = Y(st[i + 1].index); obst.push({ x: xb - 3, y: Math.min(y, y2), w: 6, h: Math.abs(y - y2) }); }
      }));
      labelPrio = (d) => (fp.includes(d) || fo.includes(d) ? 100 : 0) + d.index;
    }

    ALL.forEach((_, i) => { if (!pos.has(i)) hide(i); });
    const items = data.map((d) => ({ d, ...pos.get(ALL.indexOf(d)) }))
      .sort((a, b) => (isHi(b.d) - isHi(a.d)) || labelPrio(b.d) - labelPrio(a.d))
      .filter((p, k) => isHi(p.d) || (!state.lab && k < labelCount))
      .map((p) => ({ x: p.x, y: p.y, r: p.r, text: p.d.name, bold: isHi(p.d) }));
    const dotsBox = data.map((d) => { const p = pos.get(ALL.indexOf(d)); return { x: p.x - p.r - 2, y: p.y - p.r - 2, w: 2 * p.r + 4, h: 2 * p.r + 4 }; });
    const labels = placeLabels(items, { x0: step === 0 ? 4 : m.l + 2, x1: W - 4, y0: 4, y1: H - m.b - 2 }, dotsBox.concat(obst));
    return { pos, axes, extra, labels };
  }

  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  function goStep(step, animate = true) {
    if (!MAP.built) buildMap();
    state.step = step;
    const L = layout(step);
    const axG = svg.querySelector(".axes"), exG = svg.querySelector(".extra"), lbG = svg.querySelector(".labels");
    // restart the fade/draw animations
    axG.innerHTML = L.axes; exG.innerHTML = L.extra;
    for (const g of [axG, exG]) { g.style.animation = "none"; void g.getBoundingClientRect(); g.style.animation = ""; }
    lbG.classList.remove("on");
    const dots = [...svg.querySelectorAll(".mdot")], hits = [...svg.querySelectorAll(".hit")];
    const from = new Map(MAP.cur);
    const W = svg.clientWidth, H = svg.clientHeight;
    dots.forEach((c, i) => { if (!from.has(i)) from.set(i, { x: W / 2, y: H / 2, r: 0 }); });
    const dur = animate && !reduce ? 900 : 0, stag = animate && !reduce ? 10 : 0, t0 = performance.now();
    cancelAnimationFrame(MAP.raf);
    const done = () => {
      lbG.innerHTML = L.labels; lbG.classList.add("on");
      hits.forEach((h, i) => { const p = L.pos.get(i); h.setAttribute("cx", p.x.toFixed(1)); h.setAttribute("cy", p.y.toFixed(1)); h.setAttribute("r", p.r > 0 ? Math.max(12, p.r + 4) : 0); h.style.display = p.r > 0 ? "" : "none"; });
    };
    const frame = (now) => {
      let all = true;
      dots.forEach((c, i) => {
        const a = from.get(i), b = L.pos.get(i);
        const k = dur ? Math.max(0, Math.min(1, (now - t0 - i * stag) / dur)) : 1;
        if (k < 1) all = false;
        const e = ease(k), p = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, r: a.r + (b.r - a.r) * e };
        c.setAttribute("cx", p.x.toFixed(1)); c.setAttribute("cy", p.y.toFixed(1)); c.setAttribute("r", Math.max(0, p.r).toFixed(2));
        MAP.cur.set(i, p);
      });
      if (!all) MAP.raf = requestAnimationFrame(frame); else done();
    };
    dots.forEach((c, i) => { const m = ALL[i]; c.classList.toggle("hi", isHi(m)); c.classList.toggle("dim", isDim(m)); c.classList.toggle("open", step === 3 && m.open && !state.lab); });
    MAP.raf = requestAnimationFrame(frame);
  }

  function storyText() {
    const d = shown();
    const set = (id, t) => { $(id).textContent = t; };
    if (!d.length) { ["#s0-h", "#s1-h", "#s2-h", "#s3-h"].forEach((id) => set(id, "No models match these filters")); ["#s0-p", "#s1-p", "#s2-p", "#s3-p"].forEach((id) => set(id, "")); return; }
    const lead = maxBy(d, (m) => m.index), labs = new Set(d.map((m) => m.lab)).size;
    set("#s0-h", `${d.length} models, ${labs} labs, one map`);
    set("#s0-p", `Each dot is a model; bigger dots score higher on the intelligence index. ${lead.name} is the largest, at ${lead.index}. Scroll on and the dots rearrange to answer a new question.`);
    const pool = d.filter((m) => m !== lead && m.index >= lead.index * 0.6);
    const val = maxBy(pool.length ? pool : d, (m) => m.index / m.blended);
    if (val && val !== lead) set("#s1-h", `${val.name} gets ${pct(val.index / lead.index)} of the top score for ${pct(val.blended / lead.blended)} of the price`);
    else set("#s1-h", `${lead.name} leads with an index of ${lead.index}`);
    const inZone = d.filter((m) => m.blended < median(d.map((x) => x.blended)) && m.index > median(d.map((x) => x.index)));
    set("#s1-p", `Price runs on a log scale here, so each gridline is a big jump in cost. ${inZone.length ? `${inZone.length} model${inZone.length > 1 ? "s sit" : " sits"} in the shaded corner, smarter and cheaper than the median: ${inZone.slice(0, 4).map((m) => m.name).join(", ")}${inZone.length > 4 ? " and more" : ""}.` : "No model is both smarter and cheaper than the median."}`);
    const fast = maxBy(d, (m) => m.speed), medS = median(d.map((m) => m.speed)), slow = maxBy(d, (m) => m.ttft);
    set("#s2-h", `${fast.name} streams ${Math.round(fast.speed)} tokens a second, ${(fast.speed / medS).toFixed(1)} times the median`);
    set("#s2-p", `Up and to the left is best: quick to start and quick to stream. Reasoning models think before they answer, so they drift right; ${slow.name} waits ${slow.ttft.toFixed(1)} seconds before its first token.`);
    const fp = frontierSteps(d.filter((m) => !m.open)), fo = frontierSteps(d.filter((m) => m.open));
    if (fp.length && fo.length) {
      const bp = fp[fp.length - 1], bo = fo[fo.length - 1], gap = bp.index - bo.index;
      const caught = fp.find((m) => m.index >= bo.index), lag = caught ? Math.round((bo.t - caught.t) * 12) : 0;
      set("#s3-h", gap > 0 ? `Open weights trail the frontier by ${gap} points` : "Open weights have caught the frontier");
      set("#s3-p", `Blue marks open-weights models. The lines step up whenever a release sets a new best. The top open model, ${bo.name}, scores ${bo.index}; ${bp.name} scores ${bp.index}.${caught && lag > 0 ? ` Proprietary models first reached ${bo.index} with ${caught.name}, about ${lag} months earlier.` : ""}`);
    } else {
      set("#s3-h", "The frontier over time");
      set("#s3-p", "Show both proprietary and open-weights models to compare their frontiers.");
    }
  }

  function legend() {
    const labs = [...new Set(ALL.map((m) => m.lab))].sort();
    if (state.lab && !labs.includes(state.lab)) state.lab = "";
    $("#lab").innerHTML = `<option value="">All labs</option>` + labs.map((l) => `<option value="${esc(l)}">${esc(l)}</option>`).join("");
    $("#lab").value = state.lab;
  }

  /* ---------- leaderboard ---------- */
  let lbSeen = false;
  function leaderboard(animate) {
    const M = METRICS[state.metric];
    const d = [...shown()].sort((a, b) => (M.hi ? M.get(b) - M.get(a) : M.get(a) - M.get(b)));
    const max = Math.max(...d.map(M.get), 0) || 1;
    const lb = $("#lb");
    lb.classList.remove("in");
    lb.innerHTML = d.length ? d.map((m, i) => `<div class="lb-row${isDim(m) ? " dim" : ""}${isHi(m) ? " hi" : ""}" data-i="${ALL.indexOf(m)}" style="--w:${(M.get(m) / max).toFixed(4)};--d:${i}">
        <span class="lb-rank">${i + 1}</span>
        <span class="lb-name">${esc(m.name)}<small>${esc(m.lab)}</small></span>
        <span class="lb-track"><i class="lb-bar"></i></span>
        <span class="lb-val">${M.fmt(M.get(m))}</span></div>`).join("") : `<p class="lede">No models match these filters.</p>`;
    if (lbSeen) { if (animate) void lb.offsetWidth; lb.classList.add("in"); }
    $("#metric").querySelectorAll("button").forEach((b) => { const on = b.dataset.k === state.metric; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    if (!d.length) { $("#h-lb").textContent = "Leaderboard"; $("#lb-p").textContent = ""; return; }
    const top = d[0], second = d[1];
    $("#h-lb").textContent = `${top.name} ${M.verb}`;
    $("#lb-p").textContent = `Ranked by ${M.long}: ${M.fmt(M.get(top))}${second ? `, ${M.hi ? "ahead of" : "against"} ${M.fmt(M.get(second))} for ${second.name}` : ""}.`;
  }

  /* ---------- benchmarks ---------- */
  function benchmarks() {
    const d = shown();
    $("#bench-key").innerHTML = BENCH.map(([, full, short, desc]) => `<div><dt>${esc(short)}</dt><dd>${esc(desc)}${short !== full ? ` (${esc(full)})` : ""}</dd></div>`).join("");
    const cols = [["index", "Intelligence index", "Index"], ...BENCH];
    const get = (m, k) => (k === "index" ? m.index : m.bench[k]);
    const rows = [...d].sort((a, b) => ((get(a, state.heat) ?? -1) - (get(b, state.heat) ?? -1)) * state.heatDir);
    const range = {};
    cols.forEach(([k]) => { const v = d.map((m) => get(m, k)).filter((x) => x != null); range[k] = [Math.min(...v), Math.max(...v)]; });
    const cell = (m, k) => {
      const v = get(m, k); if (v == null) return `<td>–</td>`;
      const [lo, hi] = range[k], t = hi > lo ? (v - lo) / (hi - lo) : 1, p = Math.round(4 + t * 80);
      return `<td style="background:color-mix(in oklab, var(--acc) ${p}%, var(--bg));color:${p > 50 ? "#fff" : "var(--ink)"}">${v}</td>`;
    };
    $("#heat").innerHTML = `<thead><tr><th scope="col"><span class="vh">Model</span></th>${cols.map(([k, full, short]) => `<th scope="col"><button type="button" data-k="${k}" title="${esc(full)}"${state.heat === k ? ` aria-sort="${state.heatDir < 0 ? "descending" : "ascending"}"` : ""}>${esc(short)}${state.heat === k ? (state.heatDir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((m) => `<tr class="${isDim(m) ? "dim" : ""}${isHi(m) ? " hi" : ""}"><th scope="row">${esc(m.name)}</th>${cols.map(([k]) => cell(m, k)).join("")}</tr>`).join("")}</tbody>`;
    if (!d.length) { $("#h-bench").textContent = "Benchmarks"; return; }
    const meds = BENCH.map(([k, full]) => ({ k, full, med: median(d.map((m) => m.bench[k]).filter((x) => x != null)) }));
    const hard = minBy(meds, (x) => x.med), best = maxBy(d, (m) => m.bench[hard.k] ?? -1);
    $("#h-bench").textContent = `${hard.full} is the hardest test: the best model scores ${best.bench[hard.k]}%`;
  }

  /* ---------- versus ---------- */
  const VS = [
    ["Intelligence", (m) => m.index, (v) => v, true],
    ...BENCH.map(([k, , short]) => [short, (m) => m.bench[k], (v) => v + "%", true]),
    ["Output speed", (m) => m.speed, (v) => Math.round(v) + " tok/s", true],
    ["Context", (m) => m.context, ctx, true],
    ["Blended price", (m) => m.blended, usd, false],
    ["First token", (m) => m.ttft, (v) => v.toFixed(1) + " s", false],
  ];
  function fillPicks() {
    const opts = ALL.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join("");
    $("#pa").innerHTML = opts; $("#pb").innerHTML = opts;
    if (state.a == null || !ALL[state.a]) state.a = ALL.indexOf(maxBy(ALL, (m) => m.index));
    if (state.b == null || !ALL[state.b] || state.b === state.a) {
      const o = maxBy(ALL.filter((m, i) => m.open && i !== state.a), (m) => m.index) || ALL.find((_, i) => i !== state.a);
      state.b = ALL.indexOf(o);
    }
    $("#pa").value = state.a; $("#pb").value = state.b;
  }
  function versus() {
    const A = ALL[state.a], B = ALL[state.b]; if (!A || !B) return;
    let wa = 0, wb = 0, n = 0;
    const rows = VS.map(([label, f, fmt, hi]) => {
      const va = f(A), vb = f(B), max = Math.max(...ALL.map(f).filter((x) => x != null)) || 1;
      const w = (v) => (v == null ? 0 : v / max);
      let win = 0;
      if (va != null && vb != null) { n++; if (va !== vb) { win = (hi ? va > vb : va < vb) ? 1 : 2; win === 1 ? wa++ : wb++; } }
      return `<div class="vrow"><div class="vside a"><i class="vb" style="width:calc((100% - 4.5rem) * ${w(va).toFixed(4)})"></i><span class="vv${win === 1 ? " win" : ""}">${va == null ? "–" : fmt(va)}</span></div>
        <div class="mid">${esc(label)}</div>
        <div class="vside b"><i class="vb" style="width:calc((100% - 4.5rem) * ${w(vb).toFixed(4)})"></i><span class="vv${win === 2 ? " win" : ""}">${vb == null ? "–" : fmt(vb)}</span></div></div>`;
    }).join("");
    $("#vs").innerHTML = `<div class="vhead"><span>${esc(A.name)}</span><span class="mid">${wa} to ${wb}</span><span>${esc(B.name)}</span></div>${rows}`;
    const [w, l, wn, ln] = wa >= wb ? [A, B, wa, wb] : [B, A, wb, wa];
    $("#h-vs").textContent = A === B ? "Pick two different models" : wn === ln ? `${A.name} and ${B.name} split ${n} measures evenly` : `${w.name} beats ${l.name} on ${wn} of ${n} measures`;
  }

  /* ---------- cost ---------- */
  function cost() {
    const T = Math.max(0, +state.tokens || 0), sh = state.share / 100;
    const d = shown().map((m) => ({ m, inp: T * sh * m.pin, out: T * (1 - sh) * m.pout })).sort((a, b) => a.inp + a.out - (b.inp + b.out));
    const max = Math.max(...d.map((x) => x.inp + x.out), 0) || 1;
    $("#costbars").innerHTML = d.length ? d.map(({ m, inp, out }) => {
      const tot = inp + out;
      return `<div class="crow${isDim(m) ? " dim" : ""}${isHi(m) ? " hi" : ""}" title="${esc(m.name)}: input ${usd(inp)}, output ${usd(out)}"><div class="nm">${esc(m.name)}</div>
        <div class="ctr"><div class="cbar" style="--w:${(tot / max).toFixed(4)}">${inp > 0 ? `<i class="ci" style="width:${((inp / (tot || 1)) * 100).toFixed(2)}%"></i>` : ""}${out > 0 ? `<i class="co"></i>` : ""}</div><span class="cval">${usd(tot)}</span></div></div>`;
    }).join("") : `<p class="lede">No models match these filters.</p>`;
    $("#share-out").textContent = state.share + "%";
    if (!d.length) { $("#h-cost").textContent = "Monthly cost"; return; }
    const lo = d[0], hi = d[d.length - 1];
    $("#h-cost").textContent = `At ${T.toLocaleString("en-US")}M tokens a month, bills run from ${usd(lo.inp + lo.out)} to ${usd(hi.inp + hi.out)}`;
  }

  /* ---------- register ---------- */
  const REG = [
    ["name", "Model", (m) => `${esc(m.name)}`], ["lab", "Lab", (m) => esc(m.lab)], ["t", "Released", (m) => esc(m.released)],
    ["open", "Weights", (m) => (m.open ? "Open" : `<span class="muted">Closed</span>`)], ["index", "Index", (m) => m.index],
    ["pin", "Input $/M", (m) => usd(m.pin)], ["pout", "Output $/M", (m) => usd(m.pout)], ["blended", "Blended $/M", (m) => usd(m.blended)],
    ["speed", "Tok/s", (m) => Math.round(m.speed)], ["ttft", "First token", (m) => m.ttft.toFixed(1) + " s"], ["context", "Context", (m) => ctx(m.context)],
  ];
  function register() {
    const k = state.reg, dir = state.regDir;
    const q = state.q.trim().toLowerCase();
    const rows = shown().filter((m) => !q || (m.name + " " + m.lab).toLowerCase().includes(q)).sort((a, b) => { const x = a[k], y = b[k]; return (typeof x === "string" ? x.localeCompare(y) : x === y ? 0 : x > y ? 1 : -1) * dir; });
    $("#reg").innerHTML = `<thead><tr>${REG.map(([key, label]) => `<th scope="col"><button type="button" data-k="${key}"${key === k ? ` aria-sort="${dir < 0 ? "descending" : "ascending"}"` : ""}>${label}${key === k ? (dir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((m) => `<tr class="${isDim(m) ? "dim" : ""}${isHi(m) ? " hi" : ""}">${REG.map(([, , f]) => `<td>${f(m)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  /* ---------- render ---------- */
  function render(animateMap = true) {
    storyText(); goStep(state.step, animateMap); leaderboard(false); benchmarks(); cost(); versus(); register();
  }

  /* ---------- events ---------- */
  const setLab = (l) => { state.lab = l; legend(); render(false); };
  $("#lab").addEventListener("change", (e) => setLab(e.target.value));
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; register(); });
  $("#openOnly").addEventListener("change", (e) => { state.open = e.target.checked; render(); });

  $("#metric").innerHTML = Object.entries(METRICS).map(([k, M]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === state.metric}">${M.label}</button>`).join("");
  $("#metric").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { state.metric = b.dataset.k; leaderboard(true); } });
  $("#metric").addEventListener("keydown", (e) => {
    if (!/Arrow(Left|Right)/.test(e.key)) return;
    const keys = Object.keys(METRICS), i = keys.indexOf(state.metric);
    state.metric = keys[(i + (e.key === "ArrowRight" ? 1 : -1) + keys.length) % keys.length];
    leaderboard(true); $(`#metric [data-k="${state.metric}"]`).focus(); e.preventDefault();
  });
  $("#heat").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (state.heat === b.dataset.k) state.heatDir *= -1; else { state.heat = b.dataset.k; state.heatDir = -1; }
    benchmarks(); $(`#heat [data-k="${state.heat}"]`).focus();
  });
  $("#reg").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const k = b.dataset.k;
    if (state.reg === k) state.regDir *= -1; else { state.reg = k; state.regDir = ["name", "lab", "pin", "pout", "blended", "ttft"].includes(k) ? 1 : -1; }
    register(); $(`#reg [data-k="${state.reg}"]`).focus();
  });
  $("#tokens").addEventListener("input", (e) => { state.tokens = e.target.value; cost(); });
  $("#share").addEventListener("input", (e) => { state.share = +e.target.value; cost(); });
  $("#pa").addEventListener("change", (e) => { state.a = +e.target.value; versus(); });
  $("#pb").addEventListener("change", (e) => { state.b = +e.target.value; versus(); });
  $("#swap").addEventListener("click", () => { [state.a, state.b] = [state.b, state.a]; $("#pa").value = state.a; $("#pb").value = state.b; versus(); });

  // hover: map dots and leaderboard rows
  const mapHover = (e) => {
    const t = e.target.closest(".hit"); if (!t) return hideTip();
    const m = ALL[+t.dataset.i]; if (!m) return;
    let x = e.clientX, y = e.clientY;
    if (e.type === "focusin") { const r = t.getBoundingClientRect(); x = r.right; y = r.top; }
    showTip(modelTip(m), x, y);
  };
  svg.addEventListener("pointermove", mapHover); svg.addEventListener("focusin", mapHover);
  svg.addEventListener("pointerleave", hideTip); svg.addEventListener("focusout", hideTip);
  $("#lb").addEventListener("pointermove", (e) => { const r = e.target.closest(".lb-row"); if (r && ALL[+r.dataset.i]) showTip(modelTip(ALL[+r.dataset.i]), e.clientX, e.clientY); else hideTip(); });
  $("#lb").addEventListener("pointerleave", hideTip);

  // scroll steps drive the map
  const stepEls = [...document.querySelectorAll(".step")];
  const stepIO = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const s = +en.target.dataset.step;
      stepEls.forEach((el) => el.classList.toggle("on", el === en.target));
      if (s !== state.step) goStep(s);
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  stepEls.forEach((el) => stepIO.observe(el));

  // leaderboard bars grow the first time they come into view
  const lbIO = new IntersectionObserver(([en]) => { if (en.isIntersecting) { lbSeen = true; $("#lb").classList.add("in"); lbIO.disconnect(); } }, { threshold: 0.15 });
  lbIO.observe($("#lb"));

  /* ---------- data panel ---------- */
  const strip = (list) => list.map(({ blended, t, ...rest }) => rest);
  const fillJson = () => { $("#json").value = JSON.stringify(strip(ALL), null, 2); };
  const msg = (t, err) => { const m = $("#msg"); m.textContent = t; m.className = err ? "err" : ""; };
  function validate(d) {
    if (!Array.isArray(d) || !d.length) throw new Error("Expected a non-empty JSON array of models.");
    d.forEach((m, i) => {
      const miss = ["name", "lab", "index", "pin", "pout", "speed", "ttft", "context"].filter((k) => m[k] == null);
      if (miss.length) throw new Error(`Model ${i + 1} is missing ${miss.join(", ")}.`);
      ["index", "pin", "pout", "speed", "ttft", "context"].forEach((k) => { if (typeof m[k] !== "number" || !(m[k] > 0)) throw new Error(`Model ${i + 1}: ${k} must be a positive number.`); });
      m.name = String(m.name); m.lab = String(m.lab); m.released = String(m.released || "2026-01"); m.open = !!m.open;
    });
    return d;
  }
  const reboot = () => { state.a = state.b = null; MAP.built = false; legend(); fillPicks(); heroStats(); render(); };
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
  addEventListener("claude:export", (e) => e.detail?.setRows?.("#reg", shown().map((m) => ({
    Model: m.name, Lab: m.lab, Released: m.released, Weights: m.open ? "Open" : "Closed", Index: m.index,
    "Input $/M": m.pin, "Output $/M": m.pout, "Tok/s": m.speed, "First token (s)": m.ttft, "Context (K)": m.context,
  }))));

  /* ---------- boot ---------- */
  legend(); fillPicks(); fillJson(); heroStats();
  storyText(); goStep(0, true); leaderboard(false); benchmarks(); cost(); versus(); register();
  stepEls[0].classList.add("on");
  let lastW = svg.clientWidth, lastH = svg.clientHeight;
  new ResizeObserver(() => {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (Math.abs(w - lastW) > 1 || Math.abs(h - lastH) > 40) { lastW = w; lastH = h; goStep(state.step, false); }
  }).observe(svg);
  document.fonts?.ready.then(() => goStep(state.step, false));
}
