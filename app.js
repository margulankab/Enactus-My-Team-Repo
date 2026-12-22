{
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NS = "http://www.w3.org/2000/svg";
  const KEY = "model-atlas-data-v1";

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

  const METRICS = {
    index: { label: "Intelligence", long: "intelligence index", get: (m) => m.index, fmt: (v) => v.toFixed(0), hi: true },
    speed: { label: "Speed", long: "output speed", get: (m) => m.speed, fmt: (v) => Math.round(v) + " tok/s", hi: true },
    blended: { label: "Price", long: "blended price per million tokens", get: (m) => m.blended, fmt: usd, hi: false },
    ttft: { label: "Latency", long: "time to first token", get: (m) => m.ttft, fmt: (v) => v.toFixed(1) + " s", hi: false },
    context: { label: "Context", long: "context window", get: (m) => m.context, fmt: (v) => ctx(v) + " tokens", hi: true },
  };

  const state = { lab: null, open: false, q: "", metric: "index", heat: "index", heatDir: -1, reg: "index", regDir: -1, a: null, b: null, tokens: 100, share: 75 };

  const norm = (list) => list.map((m) => ({ ...m, bench: m.bench || {}, blended: (3 * m.pin + m.pout) / 4, t: toT(m.released) }));
  function toT(s) {
    const [y, mo] = String(s || "2025-01").split("-").map(Number);
    return y + ((mo || 1) - 1) / 12;
  }
  function loadSaved() {
    try {
      const s = localStorage.getItem(KEY);
      if (s) { const d = JSON.parse(s); if (Array.isArray(d) && d.length) return d; }
    } catch (e) { /* storage unavailable */ }
    return null;
  }
  let ALL = norm(loadSaved() || window.MODELS);

  const shown = () => {
    const q = state.q.trim().toLowerCase();
    return ALL.filter((m) => (!state.open || m.open) && (!q || (m.name + " " + m.lab).toLowerCase().includes(q)));
  };
  const isHi = (m) => state.lab === m.lab;
  const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
  const maxBy = (a, f) => a.reduce((b, m) => (b == null || f(m) > f(b) ? m : b), null);
  const minBy = (a, f) => a.reduce((b, m) => (b == null || f(m) < f(b) ? m : b), null);

  /* ---------- tooltip ---------- */
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 16, top = y + 16;
    if (left + r.width > innerWidth - 8) left = x - r.width - 16;
    if (top + r.height > innerHeight - 8) top = y - r.height - 16;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  function modelTip(m) {
    return `<b>${esc(m.name)}</b><span>${esc(m.lab)} · ${m.open ? "open weights" : "proprietary"} · ${esc(m.released)}</span>
      <table><tr><td>Intelligence</td><td>${m.index}</td></tr>
      <tr><td>Blended price</td><td>${usd(m.blended)}</td></tr>
      <tr><td>Input / output</td><td>${usd(m.pin)} / ${usd(m.pout)}</td></tr>
      <tr><td>Speed</td><td>${Math.round(m.speed)} tok/s</td></tr>
      <tr><td>First token</td><td>${m.ttft.toFixed(1)} s</td></tr>
      <tr><td>Context</td><td>${ctx(m.context)}</td></tr></table>`;
  }

  /* ---------- scales & ticks ---------- */
  const lin = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
  const logS = (d0, d1, r0, r1) => (v) => r0 + ((Math.log10(v) - Math.log10(d0)) / (Math.log10(d1) - Math.log10(d0) || 1)) * (r1 - r0);
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => span / s <= n) || mag * 10;
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(6));
    return out;
  }
  const LOGT = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200];

  /* ---------- text measuring & label placement ---------- */
  const mctx = document.createElement("canvas").getContext("2d");
  const tw = (s, bold) => { mctx.font = `${bold ? 700 : 500} 13px Literata, Georgia, serif`; return mctx.measureText(s).width; };
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // Greedy placement: try spots around each point, nearest first; draw a leader line when the label sits away from its dot.
  function placeLabels(items, box, obstacles) {
    const taken = [...obstacles];
    const out = [];
    const angles = [0, 180, -40, 40, 140, -140, -90, 90, -20, 20, 160, -160];
    for (const it of items) {
      const w = tw(it.text, it.bold) + 4, h = 16;
      let hit = null;
      for (const r of box.x1 - box.x0 < 480 ? [9, 20, 34] : [9, 20, 34, 52, 74]) {
        for (const a of angles) {
          const rad = (a * Math.PI) / 180, dx = Math.cos(rad) * r, dy = Math.sin(rad) * r;
          const ax = it.x + dx, ay = it.y + dy;
          const x = dx > 3 ? ax : dx < -3 ? ax - w : ax - w / 2;
          const y = ay - h / 2;
          const b = { x, y, w, h };
          if (x < box.x0 || x + w > box.x1 || y < box.y0 || y + h > box.y1) continue;
          if (taken.some((t) => overlap(b, t))) continue;
          hit = { b, r, ax, ay };
          break;
        }
        if (hit) break;
      }
      if (!hit) continue;
      taken.push(hit.b);
      const { b } = hit;
      let lead = "";
      if (hit.r > 12) {
        const cx = Math.max(b.x, Math.min(it.x, b.x + b.w)), cy = Math.max(b.y, Math.min(it.y, b.y + b.h));
        const len = Math.hypot(cx - it.x, cy - it.y);
        if (len > 14) {
          const sx = it.x + ((cx - it.x) / len) * 7, sy = it.y + ((cy - it.y) / len) * 7;
          lead = `<line class="lead" x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>`;
        }
      }
      out.push(`${lead}<text class="lbl${it.bold ? " hi" : ""}" x="${(b.x + 2).toFixed(1)}" y="${(b.y + 12).toFixed(1)}">${esc(it.text)}</text>`);
    }
    return out.join("");
  }

  /* ---------- generic scatter ---------- */
  function scatter(svg, data, c) {
    const W = svg.clientWidth || 600;
    const H = Math.round(Math.max(c.minH || 320, Math.min(c.maxH || 580, W * (c.ratio || 0.66))));
    const m = { t: 18, r: 18, b: 50, l: 50 };
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", H);
    if (!data.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="ttl">No models match these filters. Clear the search or the open-weights toggle.</text>`; return; }
    const xs = data.map(c.x), ys = data.map(c.y);
    let x0, x1, X, xt;
    if (c.xlog) {
      x0 = Math.min(...xs) / 1.5; x1 = Math.max(...xs) * 1.5;
      X = logS(x0, x1, m.l, W - m.r);
      xt = LOGT.filter((t) => t >= x0 && t <= x1);
      if (W < 480) xt = xt.filter((t, i) => i % 2 === 0);
    } else {
      x0 = c.x0 ?? 0; x1 = Math.max(...xs) + (Math.max(...xs) - x0) * 0.06;
      xt = niceTicks(x0, x1, W < 480 ? 4 : 6); x1 = Math.max(x1, xt[xt.length - 1]);
      X = lin(x0, x1, m.l, W - m.r);
    }
    const y0 = c.y0 ?? 0, yt = niceTicks(y0, Math.max(...ys) * 1.06, 5);
    const y1 = Math.max(yt[yt.length - 1], Math.max(...ys) * 1.06);
    const Y = lin(y0, y1, H - m.b, m.t);
    const s = [];
    // zone
    if (c.zone) s.push(c.zone(X, Y, { x0, x1, y0, y1, m, W, H }));
    // grid
    yt.forEach((v) => s.push(`<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tick" x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${c.yFmt ? c.yFmt(v) : v}</text>`));
    xt.forEach((v) => s.push(`<line class="grid" y1="${m.t}" y2="${H - m.b}" x1="${X(v)}" x2="${X(v)}"/><text class="tick" y="${H - m.b + 18}" x="${X(v)}" text-anchor="middle">${c.xFmt(v)}</text>`));
    s.push(`<line class="base" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`);
    s.push(`<text class="ttl" x="${W - m.r}" y="${H - 8}" text-anchor="end">${esc(c.xLabel)}</text>`);
    s.push(`<text class="ttl" x="${m.l}" y="${m.t - 4}" dy="-2">${esc(c.yLabel)}</text>`);
    if (c.extra) s.push(c.extra(X, Y, { m, W, H }));
    // dots: dim first, highlighted on top
    const pts = data.map((d, i) => ({ d, i, x: X(c.x(d)), y: Y(c.y(d)) }));
    const order = [...pts].sort((a, b) => (isHi(a.d) - isHi(b.d)) || (c.color ? 0 : 0));
    order.forEach((p) => {
      const hi = isHi(p.d);
      const fill = c.color ? c.color(p.d) : hi ? "var(--car)" : "var(--pru)";
      const op = state.lab && !hi ? 0.35 : 1;
      s.push(`<circle class="dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${hi ? 6.5 : 5.5}" fill="${fill}" opacity="${op}"/>`);
    });
    // labels: highlighted lab first, then by priority
    const prio = c.prio || ((d) => d.index);
    const items = [...pts]
      .sort((a, b) => (isHi(b.d) - isHi(a.d)) || prio(b.d) - prio(a.d))
      .filter((p) => !state.lab || isHi(p.d) || c.labelAll !== false)
      .map((p) => ({ x: p.x, y: p.y, text: p.d.name, bold: isHi(p.d) }));
    const obstacles = pts.map((p) => ({ x: p.x - 7, y: p.y - 7, w: 14, h: 14 })).concat(c.obst ? c.obst(X, Y, { m, W, H }) : []);
    s.push(placeLabels(items, { x0: m.l + 2, x1: W - 4, y0: 4, y1: H - m.b - 2 }, obstacles));
    // hit targets
    pts.forEach((p) => s.push(`<circle class="hit" tabindex="0" role="img" aria-label="${esc(p.d.name)}" data-i="${ALL.indexOf(p.d)}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="13"/>`));
    svg.innerHTML = s.join("");
  }

  function bindHover(svg, html) {
    const on = (e) => {
      const t = e.target.closest(".hit");
      if (!t) return hideTip();
      const mdl = ALL[+t.dataset.i];
      if (!mdl) return;
      let x = e.clientX, y = e.clientY;
      if (e.type === "focusin") { const r = t.getBoundingClientRect(); x = r.right; y = r.top; }
      showTip(html(mdl), x, y);
    };
    svg.addEventListener("pointermove", on);
    svg.addEventListener("focusin", on);
    svg.addEventListener("pointerleave", hideTip);
    svg.addEventListener("focusout", hideTip);
  }

  /* ---------- Plate I: value ---------- */
  const zoneText = (W) => (W < 520 ? "Smarter, cheaper" : "Smarter and cheaper than the median");
  function drawValue() {
    const data = shown();
    const mx = median(data.map((d) => d.blended)), my = median(data.map((d) => d.index));
    scatter($("#sc-value"), data, {
      x: (d) => d.blended, y: (d) => d.index, xlog: true,
      xFmt: (v) => "$" + v, yLabel: "Intelligence index", xLabel: "Blended price, US$ per million tokens (log scale)",
      ratio: 0.7, maxH: 620, minH: 400,
      obst: (X, Y, g) => (data.length < 3 ? [] : [{ x: g.m.l + 8, y: g.m.t + 4, w: tw(zoneText(g.W)) + 6, h: 18 }]),
      zone: (X, Y, g) => {
        if (data.length < 3) return "";
        const zx = X(mx), zy = Y(my);
        return `<rect class="zone" x="${g.m.l}" y="${g.m.t}" width="${Math.max(0, zx - g.m.l)}" height="${Math.max(0, zy - g.m.t)}"/>
          <text class="zl" x="${g.m.l + 10}" y="${g.m.t + 18}">${zoneText(g.W)}</text>`;
      },
    });
  }

  function valueText() {
    const d = shown();
    const h = $("#h-value"), lede = $("#value-lede"), figs = $("#value-figs");
    if (!d.length) { h.textContent = "No models match these filters"; lede.textContent = ""; figs.innerHTML = ""; return; }
    const lead = maxBy(d, (m) => m.index);
    const pool = d.filter((m) => m !== lead && m.index >= lead.index * 0.6);
    const val = maxBy(pool.length ? pool : d, (m) => m.index / m.blended);
    const fast = maxBy(d, (m) => m.speed);
    const cheap = minBy(d, (m) => m.blended);
    if (val && val !== lead) {
      h.textContent = `${lead.name} leads at ${lead.index}; ${val.name} reaches ${pct(val.index / lead.index)} of that score for ${pct(val.blended / lead.blended)} of the price`;
    } else {
      h.textContent = `${lead.name} leads the atlas with an intelligence index of ${lead.index}`;
    }
    lede.textContent = `${d.length} models from ${new Set(d.map((m) => m.lab)).size} labs. Price and capability no longer move together: the most expensive model costs ${Math.round(maxBy(d, (m) => m.blended).blended / cheap.blended)} times the cheapest.`;
    const fig = (t, v, s) => `<div><dt>${esc(t)}</dt><dd>${esc(v)}<small>${esc(s)}</small></dd></div>`;
    figs.innerHTML =
      fig("Highest index", String(lead.index), lead.name) +
      fig("Best score per dollar", val.name, `index ${val.index} for ${usd(val.blended)}`) +
      fig("Fastest output", Math.round(fast.speed) + " tok/s", fast.name) +
      fig("Lowest price", usd(cheap.blended), cheap.name);
  }

  /* ---------- Plate II: ranking ---------- */
  function drawRanking() {
    const M = METRICS[state.metric];
    const d = [...shown()].sort((a, b) => (M.hi ? M.get(b) - M.get(a) : M.get(a) - M.get(b)));
    const max = Math.max(...d.map(M.get), 0) || 1;
    $("#bars").innerHTML = d.length
      ? d.map((m, i) => `<div class="brow${isHi(m) ? " hi" : ""}${state.lab && !isHi(m) ? " dim" : ""}" data-i="${ALL.indexOf(m)}">
          <div class="nm"><span class="rank">${i + 1}</span>${esc(m.name)}<small>${esc(m.lab)}${m.open ? ", open weights" : ""}</small></div>
          <div class="tr"><div class="b" style="width:calc((100% - 5.5rem) * ${(M.get(m) / max).toFixed(4)})"></div><span class="v">${M.fmt(M.get(m))}</span></div></div>`).join("")
      : `<p>No models match these filters.</p>`;
    $("#metric").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", b.dataset.k === state.metric));
    if (!d.length) { $("#h-ranking").textContent = "Ranking"; $("#rank-lede").textContent = ""; return; }
    const top = d[0], second = d[1];
    const verb = { index: "scores highest", speed: "is fastest", blended: "is cheapest", ttft: "answers soonest", context: "remembers the most" }[state.metric];
    $("#h-ranking").textContent = `${top.name} ${verb}`;
    let gap = "";
    if (second) {
      const a = M.get(top), b = M.get(second);
      gap = M.hi ? `${M.fmt(a)}, ahead of ${second.name} at ${M.fmt(b)}.` : `${M.fmt(a)}, against ${M.fmt(b)} for ${second.name}.`;
    }
    $("#rank-lede").textContent = `Ranked by ${M.long}. ${top.name}: ${gap}`;
  }

  /* ---------- Plate III: speed ---------- */
  function drawSpeed() {
    const d = shown();
    scatter($("#sc-speed"), d, {
      x: (m) => m.ttft, y: (m) => m.speed, x0: 0,
      xFmt: (v) => v + " s", yLabel: "Output tokens per second", xLabel: "Seconds to first token",
      prio: (m) => m.speed, ratio: 0.6, maxH: 520,
    });
    if (!d.length) { $("#h-speed").textContent = "Speed against latency"; return; }
    const f = maxBy(d, (m) => m.speed), med = median(d.map((m) => m.speed));
    $("#h-speed").textContent = `${f.name} streams ${Math.round(f.speed)} tokens a second, ${(f.speed / med).toFixed(1)} times the median`;
  }

  /* ---------- Plate IV: benchmarks ---------- */
  function drawHeat() {
    const d = shown();
    const cols = [["index", "Intelligence index", "Index"], ...BENCH];
    const get = (m, k) => (k === "index" ? m.index : m.bench[k]);
    const rows = [...d].sort((a, b) => ((get(a, state.heat) ?? -1) - (get(b, state.heat) ?? -1)) * state.heatDir);
    const range = {};
    cols.forEach(([k]) => { const v = d.map((m) => get(m, k)).filter((x) => x != null); range[k] = [Math.min(...v), Math.max(...v)]; });
    const cell = (m, k) => {
      const v = get(m, k);
      if (v == null) return `<td>–</td>`;
      const [lo, hi] = range[k], t = hi > lo ? (v - lo) / (hi - lo) : 1;
      const p = Math.round(8 + t * 82);
      return `<td style="background:color-mix(in oklab, var(--pru) ${p}%, var(--bg));color:${p > 52 ? "#fff" : "var(--ink)"}">${v}</td>`;
    };
    $("#heat").innerHTML = `<thead><tr><th scope="col"><span class="vh">Model</span></th>${cols.map(([k, full, short]) =>
      `<th scope="col"><button type="button" data-k="${k}" title="${esc(full)}"${state.heat === k ? ` aria-sort="${state.heatDir < 0 ? "descending" : "ascending"}"` : ""}>${esc(short)}${state.heat === k ? (state.heatDir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((m) => `<tr class="${isHi(m) ? "hi" : ""}"><th scope="row">${esc(m.name)}</th>${cols.map(([k]) => cell(m, k)).join("")}</tr>`).join("")}</tbody>`;
    if (!d.length) { $("#h-bench").textContent = "Benchmark scores"; return; }
    const meds = BENCH.map(([k, full]) => ({ k, full, med: median(d.map((m) => m.bench[k]).filter((x) => x != null)) }));
    const hard = minBy(meds, (x) => x.med);
    const best = maxBy(d, (m) => m.bench[hard.k] ?? -1);
    $("#h-bench").textContent = `${hard.full} is the hardest test: the best model, ${best.name}, scores ${best.bench[hard.k]}%`;
    $("#bench-key").innerHTML = BENCH.map(([, full, short, desc]) => `<div><dt>${esc(short)}</dt><dd>${esc(desc)}${short !== full ? ` (${esc(full)})` : ""}</dd></div>`).join("");
  }

  /* ---------- Plate V: frontier ---------- */
  function frontierLine(list) {
    const s = [...list].sort((a, b) => a.t - b.t || b.index - a.index);
    const steps = [];
    let best = -1;
    for (const m of s) if (m.index > best) { best = m.index; steps.push(m); }
    return steps;
  }
  function drawFrontier() {
    const d = shown();
    const prop = d.filter((m) => !m.open), open = d.filter((m) => m.open);
    const fp = frontierLine(prop), fo = frontierLine(open);
    const tMax = Math.max(...d.map((m) => m.t), 2026) + 1 / 12;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const svg = $("#sc-frontier");
    scatter(svg, d, {
      x: (m) => m.t, y: (m) => m.index, x0: Math.floor(Math.min(...d.map((m) => m.t), tMax) * 4) / 4 - 0.1,
      xFmt: (v) => { const y = Math.floor(v + 1e-6), mo = Math.round((v - y) * 12); return `${months[mo % 12]} ${String(y).slice(2)}`; },
      yLabel: "Intelligence index", xLabel: "Release date",
      color: (m) => (m.open ? "var(--car)" : "var(--pru)"),
      prio: (m) => (fp.includes(m) || fo.includes(m) ? 100 + m.index : m.index),
      ratio: 0.56, maxH: 500,
      obst: (X, Y, g) => {
        const boxes = [];
        for (const steps of [fp, fo]) steps.forEach((m, i) => {
          const xa = X(m.t), xb = Math.min(X(steps[i + 1] ? steps[i + 1].t : tMax), g.W - g.m.r), y = Y(m.index);
          boxes.push({ x: xa, y: y - 3, w: Math.max(0, xb - xa), h: 6 });
          if (steps[i + 1]) { const y2 = Y(steps[i + 1].index); boxes.push({ x: xb - 3, y: Math.min(y, y2), w: 6, h: Math.abs(y - y2) }); }
        });
        return boxes;
      },
      extra: (X, Y, g) => {
        const path = (steps, end) => {
          if (!steps.length) return "";
          let p = `M${X(steps[0].t)},${Y(steps[0].index)}`;
          for (let i = 1; i < steps.length; i++) p += `H${X(steps[i].t)}V${Y(steps[i].index)}`;
          p += `H${Math.min(X(end), g.W - g.m.r)}`;
          return p;
        };
        return `<path class="step" stroke="var(--pru)" d="${path(fp, tMax)}"/><path class="step" stroke="var(--car)" d="${path(fo, tMax)}"/>`;
      },
    });
    // the generic scatter colours highlighted labs; frontier keeps group colours, so ticks only
    const h = $("#h-frontier"), lede = $("#frontier-lede");
    if (!fp.length || !fo.length) { h.textContent = "The frontier over time"; lede.textContent = "Show both proprietary and open-weights models to compare their frontiers."; return; }
    const bp = fp[fp.length - 1], bo = fo[fo.length - 1];
    const gap = bp.index - bo.index;
    const caught = fp.find((m) => m.index >= bo.index);
    const lagMonths = caught ? Math.round((bo.t - caught.t) * 12) : null;
    h.textContent = gap > 0 ? `Open weights trail the frontier by ${gap} points` : `Open weights have caught the frontier`;
    lede.textContent = `The best open model, ${bo.name}, scores ${bo.index} against ${bp.index} for ${bp.name}.` +
      (caught && lagMonths > 0 ? ` Proprietary models first reached that level with ${caught.name}, about ${lagMonths} months earlier.` : "");
  }

  /* ---------- Plate VI: cost ---------- */
  function drawCost() {
    const T = Math.max(0, +state.tokens || 0), sh = state.share / 100;
    const d = shown().map((m) => ({ m, inp: T * sh * m.pin, out: T * (1 - sh) * m.pout })).sort((a, b) => a.inp + a.out - (b.inp + b.out));
    const max = Math.max(...d.map((x) => x.inp + x.out), 0) || 1;
    $("#costbars").innerHTML = d.length ? d.map(({ m, inp, out }) => {
      const wi = (inp / max) * 100, wo = (out / max) * 100;
      return `<div class="brow${isHi(m) ? " hi" : ""}${state.lab && !isHi(m) ? " dim" : ""}" title="${esc(m.name)}: input ${usd(inp)}, output ${usd(out)}">
        <div class="nm">${esc(m.name)}<small>${esc(m.lab)}</small></div>
        <div class="tr"><div style="display:flex;flex:none;width:calc((100% - 5.5rem) * ${((wi + wo) / 100).toFixed(4)})">
          ${inp > 0 ? `<div class="b${out > 0 ? " flat" : ""}" style="width:${((wi / (wi + wo || 1)) * 100).toFixed(2)}%;flex:none"></div>` : ""}
          ${out > 0 ? `<div class="b soft" style="flex:1"></div>` : ""}</div>
        <span class="v">${usd(inp + out)}</span></div></div>`;
    }).join("") : `<p>No models match these filters.</p>`;
    $("#share-out").textContent = state.share + "%";
    if (!d.length) { $("#h-cost").textContent = "Monthly cost"; return; }
    const lo = d[0], hi = d[d.length - 1];
    $("#h-cost").textContent = `At ${T.toLocaleString("en-US")}M tokens a month, bills run from ${usd(lo.inp + lo.out)} to ${usd(hi.inp + hi.out)}`;
  }

  /* ---------- Plate VII: head to head ---------- */
  const H2H = [
    ["Intelligence index", (m) => m.index, (v) => v, true],
    ...BENCH.map(([k, full, short]) => [short, (m) => m.bench[k], (v) => v + "%", true]),
    ["Output speed", (m) => m.speed, (v) => Math.round(v) + " tok/s", true],
    ["Context window", (m) => m.context, ctx, true],
    ["Blended price", (m) => m.blended, usd, false],
    ["First token", (m) => m.ttft, (v) => v.toFixed(1) + " s", false],
  ];
  function fillPicks() {
    const opts = ALL.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join("");
    $("#pa").innerHTML = opts; $("#pb").innerHTML = opts;
    if (state.a == null || !ALL[state.a]) state.a = ALL.indexOf(maxBy(ALL, (m) => m.index));
    if (state.b == null || !ALL[state.b] || state.b === state.a) {
      const o = maxBy(ALL.filter((m) => m.open && ALL.indexOf(m) !== state.a), (m) => m.index) || ALL.find((_, i) => i !== state.a);
      state.b = ALL.indexOf(o);
    }
    $("#pa").value = state.a; $("#pb").value = state.b;
  }
  function drawH2H() {
    const A = ALL[state.a], B = ALL[state.b];
    if (!A || !B) return;
    let wa = 0, wb = 0, n = 0;
    const rows = H2H.map(([label, f, fmt, hi]) => {
      const va = f(A), vb = f(B);
      const all = ALL.map(f).filter((x) => x != null);
      const max = Math.max(...all) || 1;
      const w = (v) => (v == null ? 0 : v / max);
      let win = 0;
      if (va != null && vb != null && va !== vb) { n++; win = (hi ? va > vb : va < vb) ? 1 : 2; win === 1 ? wa++ : wb++; }
      else if (va != null && vb != null) n++;
      return `<div class="hrow"><div class="side-a"><div class="b" style="width:calc((100% - 4.5rem) * ${w(va).toFixed(4)})"></div><span class="v${win === 1 ? " win" : ""}">${va == null ? "–" : fmt(va)}</span></div>
        <div class="mid">${esc(label)}</div>
        <div class="side-b"><div class="b" style="width:calc((100% - 4.5rem) * ${w(vb).toFixed(4)})"></div><span class="v${win === 2 ? " win" : ""}">${vb == null ? "–" : fmt(vb)}</span></div></div>`;
    }).join("");
    $("#h2h").innerHTML = `<div class="hhead"><span>${esc(A.name)}</span><span></span><span>${esc(B.name)}</span></div>${rows}`;
    const [w, l, wn, ln] = wa >= wb ? [A, B, wa, wb] : [B, A, wb, wa];
    $("#h-versus").textContent = A === B ? "Pick two different models" : wn === ln ? `${A.name} and ${B.name} split ${n} measures evenly` : `${w.name} beats ${l.name} on ${wn} of ${n} measures`;
  }

  /* ---------- Plate VIII: register ---------- */
  const REG = [
    ["name", "Model", (m) => esc(m.name)],
    ["lab", "Lab", (m) => esc(m.lab)],
    ["t", "Released", (m) => esc(m.released)],
    ["open", "Weights", (m) => `<span class="tag">${m.open ? "Open" : "Closed"}</span>`],
    ["index", "Index", (m) => m.index],
    ["pin", "Input $/M", (m) => usd(m.pin)],
    ["pout", "Output $/M", (m) => usd(m.pout)],
    ["blended", "Blended $/M", (m) => usd(m.blended)],
    ["speed", "Tok/s", (m) => Math.round(m.speed)],
    ["ttft", "First token", (m) => m.ttft.toFixed(1) + " s"],
    ["context", "Context", (m) => ctx(m.context)],
  ];
  function drawReg() {
    const k = state.reg, dir = state.regDir;
    const rows = [...shown()].sort((a, b) => {
      const x = a[k], y = b[k];
      return (typeof x === "string" ? x.localeCompare(y) : (x === y ? 0 : x > y ? 1 : -1)) * dir;
    });
    $("#reg").innerHTML = `<thead><tr>${REG.map(([key, label]) => `<th scope="col"><button type="button" data-k="${key}"${key === k ? ` aria-sort="${dir < 0 ? "descending" : "ascending"}"` : ""}>${label}${key === k ? (dir < 0 ? " ↓" : " ↑") : ""}</button></th>`).join("")}</tr></thead>
      <tbody>${rows.map((m) => `<tr class="${isHi(m) ? "hi" : ""}">${REG.map(([, , f]) => `<td>${f(m)}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }

  /* ---------- controls ---------- */
  function drawLabs() {
    const labs = [...new Set(ALL.map((m) => m.lab))];
    if (state.lab && !labs.includes(state.lab)) state.lab = null;
    $("#labs").innerHTML = labs.map((l) => `<button type="button" data-lab="${esc(l)}" aria-pressed="${state.lab === l}">${esc(l)}</button>`).join("");
  }
  $("#metric").innerHTML = Object.entries(METRICS).map(([k, M]) => `<button type="button" role="radio" data-k="${k}" aria-checked="${k === state.metric}">${M.label}</button>`).join("");

  const charts = [drawValue, drawSpeed, drawFrontier];
  function render() {
    valueText(); drawValue(); drawRanking(); drawSpeed(); drawHeat(); drawFrontier(); drawCost(); drawH2H(); drawReg();
  }

  $("#labs").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.lab = state.lab === b.dataset.lab ? null : b.dataset.lab;
    drawLabs(); render();
  });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#openOnly").addEventListener("change", (e) => { state.open = e.target.checked; render(); });
  $("#metric").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; state.metric = b.dataset.k; drawRanking(); });
  $("#metric").addEventListener("keydown", (e) => {
    if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
    const keys = Object.keys(METRICS), i = keys.indexOf(state.metric), d = /Right|Down/.test(e.key) ? 1 : -1;
    state.metric = keys[(i + d + keys.length) % keys.length]; drawRanking();
    $(`#metric [data-k="${state.metric}"]`).focus(); e.preventDefault();
  });
  $("#heat").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (state.heat === b.dataset.k) state.heatDir *= -1; else { state.heat = b.dataset.k; state.heatDir = -1; }
    drawHeat(); $(`#heat [data-k="${state.heat}"]`).focus();
  });
  $("#reg").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const k = b.dataset.k;
    if (state.reg === k) state.regDir *= -1; else { state.reg = k; state.regDir = ["name", "lab", "pin", "pout", "blended", "ttft"].includes(k) ? 1 : -1; }
    drawReg(); $(`#reg [data-k="${state.reg}"]`).focus();
  });
  $("#tokens").addEventListener("input", (e) => { state.tokens = e.target.value; drawCost(); });
  $("#share").addEventListener("input", (e) => { state.share = +e.target.value; drawCost(); });
  $("#pa").addEventListener("change", (e) => { state.a = +e.target.value; drawH2H(); });
  $("#pb").addEventListener("change", (e) => { state.b = +e.target.value; drawH2H(); });
  $("#swap").addEventListener("click", () => { [state.a, state.b] = [state.b, state.a]; $("#pa").value = state.a; $("#pb").value = state.b; drawH2H(); });

  ["#sc-value", "#sc-speed", "#sc-frontier"].forEach((s) => bindHover($(s), modelTip));
  $("#bars").addEventListener("pointermove", (e) => { const r = e.target.closest(".brow"); if (r && ALL[+r.dataset.i]) showTip(modelTip(ALL[+r.dataset.i]), e.clientX, e.clientY); else hideTip(); });
  $("#bars").addEventListener("pointerleave", hideTip);
  addEventListener("scroll", hideTip, { passive: true });

  /* ---------- data panel ---------- */
  const strip = (list) => list.map(({ blended, t, ...rest }) => rest);
  const fillJson = () => { $("#json").value = JSON.stringify(strip(ALL), null, 2); };
  const msg = (t, err) => { const m = $("#msg"); m.textContent = t; m.className = err ? "err" : ""; };
  function validate(d) {
    if (!Array.isArray(d) || !d.length) throw new Error("Expected a non-empty JSON array of models.");
    d.forEach((m, i) => {
      const need = ["name", "lab", "index", "pin", "pout", "speed", "ttft", "context"];
      const miss = need.filter((k) => m[k] == null);
      if (miss.length) throw new Error(`Model ${i + 1} is missing ${miss.join(", ")}.`);
      ["index", "pin", "pout", "speed", "ttft", "context"].forEach((k) => { if (typeof m[k] !== "number" || !(m[k] > 0)) throw new Error(`Model ${i + 1}: ${k} must be a positive number.`); });
      m.name = String(m.name); m.lab = String(m.lab); m.released = String(m.released || "2026-01"); m.open = !!m.open;
    });
    return d;
  }
  $("#apply").addEventListener("click", () => {
    try {
      const d = validate(JSON.parse($("#json").value));
      ALL = norm(d); state.a = state.b = null;
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* not saved */ }
      drawLabs(); fillPicks(); render(); msg(`Applied ${d.length} models.`);
    } catch (e) { msg("Not applied. " + e.message, true); }
  });
  $("#reset").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    ALL = norm(window.MODELS); state.a = state.b = null;
    drawLabs(); fillPicks(); fillJson(); render(); msg("Sample data restored.");
  });
  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#json").value); msg("JSON copied."); }
    catch (e) { $("#json").select(); msg("Copy was blocked. The text is selected: press Ctrl+C or Cmd+C.", true); }
  });

  addEventListener("claude:export", (e) => e.detail?.setRows?.("#reg", shown().map((m) => ({
    Model: m.name, Lab: m.lab, Released: m.released, Weights: m.open ? "Open" : "Closed", Index: m.index,
    "Input $/M": m.pin, "Output $/M": m.pout, "Tok/s": m.speed, "First token (s)": m.ttft, "Context (K)": m.context,
  }))));

  drawLabs(); fillPicks(); fillJson(); render();
  const widths = new Map();
  const ro = new ResizeObserver((entries) => {
    if (entries.some((en) => Math.round(en.contentRect.width) !== widths.get(en.target))) {
      entries.forEach((en) => widths.set(en.target, Math.round(en.contentRect.width)));
      charts.forEach((f) => f());
    }
  });
  ["#sc-value", "#sc-speed", "#sc-frontier"].forEach((s) => ro.observe($(s)));
  document.fonts?.ready.then(() => charts.forEach((f) => f()));
}
