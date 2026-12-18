// Interaktive visualiseringer. Bruges i lektionerne som <viz navn/>. Ingen afhængigheder.
(function () {
  const V = (window.VIZ = {});
  const st = document.createElement("style");
  st.textContent = `.mg{display:inline-grid;gap:3px;vertical-align:top;margin:4px}.mg i{display:grid;place-items:center;width:36px;height:36px;border-radius:8px;font-style:normal;font-weight:800;font-size:14px;background:#eef2f6;color:#33475b}
  .mg.a i{background:#d8efff;color:#0f5f99}.mg.b i{background:#ffe7c2;color:#9a5a00}.mg.r i{background:#d9f7b8;color:#3e7d00}.mg.ghost i{opacity:.45;border:2px dashed #fff}
  .mg i.hl{outline:3px solid #ff4b4b}.mg i.hm{outline:3px solid #ce82ff}.vcap{font-weight:800;font-size:12px;color:var(--dim);text-transform:uppercase;letter-spacing:.05em}.vop{font-size:30px;font-weight:900;color:#afafaf;padding:0 6px;align-self:center}
  .vtab td{padding:3px 10px;border:2px solid var(--line)}.vtab{border-collapse:collapse;font-weight:800;font-size:15px;margin:8px 0}
  .bar{height:22px;border-radius:8px;background:var(--blue);min-width:2px;transition:width .15s}.barrow{display:flex;align-items:center;gap:10px;margin:5px 0;font-weight:800;font-size:15px}.barrow span.l{width:64px}.barrow span.v{width:56px;text-align:right;font-variant-numeric:tabular-nums}
  .vstep{font-size:16px;min-height:48px;padding:8px 12px;background:#fff;border:2px solid var(--line);border-radius:12px;margin:8px 0;font-weight:700}
  .heat td{width:22px;height:22px;text-align:center;font-size:11px;font-weight:800;border:1px solid #fff;padding:0;cursor:pointer}.heat th{font-size:12px;font-weight:800;color:var(--dim);padding:0 3px}`;
  document.head.appendChild(st);

  const $ = (s, r) => r.querySelector(s);
  const T = (el, t, body) => { el.innerHTML = `<div class="vt">${t}</div>${body}`; };
  const rngSeed = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const sigm = z => 1 / (1 + Math.exp(-z));
  function cv(el, w, h) {
    const c = document.createElement("canvas"), d = window.devicePixelRatio || 1;
    c.width = w * d; c.height = h * d; c.style.cssText = `width:100%;max-width:${w}px;height:auto;touch-action:none`;
    const g = c.getContext("2d"); g.scale(d, d); el.appendChild(c); return { c, g, w, h, pos: e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; } };
  }
  const range = (el, lab, min, max, step, val, fn, fmt) => {
    const l = document.createElement("label"); l.innerHTML = `${lab} <input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><b></b>`;
    const i = $("input", l), b = $("b", l), f = fmt || (x => (+x).toFixed(2));
    const upd = () => { b.textContent = f(+i.value); fn(+i.value); }; i.oninput = upd; b.textContent = f(val); el.appendChild(l);
    return { set(v) { i.value = v; b.textContent = f(+v); }, get: () => +i.value, input: i };
  };
  const btn = (el, t, fn) => { const b = document.createElement("button"); b.className = "vbtn"; b.textContent = t; b.onclick = fn; el.appendChild(b); return b; };
  const seg = (el, opts, cur, fn) => {
    const s = document.createElement("span"); s.className = "seg";
    opts.forEach(([k, t]) => { const b = document.createElement("button"); b.textContent = t; b.className = k === cur ? "on" : ""; b.onclick = () => { [...s.children].forEach(x => x.classList.remove("on")); b.classList.add("on"); fn(k); }; s.appendChild(b); });
    el.appendChild(s); return s;
  };
  const row = el => { const r = document.createElement("div"); r.className = "vrow"; el.appendChild(r); return r; };
  const heat = t => { // -1..1 → blå/hvid/rød
    const a = Math.min(1, Math.abs(t)); const c = t >= 0 ? [255, 120, 100] : [90, 160, 255];
    return `rgb(${Math.round(255 + (c[0] - 255) * a)},${Math.round(255 + (c[1] - 255) * a)},${Math.round(255 + (c[2] - 255) * a)})`;
  };

  // ============ 1. Akser ============
  V["akser"] = el => {
    const m = [[1, 2, 3], [4, 5, 6]]; let ax = 0;
    T(el, "Hvad betyder axis?", `<div class="vrow ctl"></div><div class="out1"></div><div class="note"></div>`);
    const ctl = $(".ctl", el);
    seg(ctl, [[0, "sum(axis=0)"], [1, "sum(axis=1)"]], 0, k => { ax = +k; draw(); });
    const draw = () => {
      const sums = ax === 0 ? [5, 7, 9] : [6, 15];
      let h = '<table class="vtab">';
      m.forEach((r, i) => { h += "<tr>" + r.map((v, j) => `<td style="background:${ax === 0 ? ["#d8efff", "#ffe7c2", "#d9f7b8"][j] : ["#d8efff", "#ffe7c2"][i]}">${v}</td>`).join(""); if (ax === 1) h += `<td style="border:0;font-size:22px">→</td><td style="background:${["#d8efff", "#ffe7c2"][i]}"><b>${sums[i]}</b></td>`; h += "</tr>"; });
      if (ax === 0) h += `<tr>${[0, 1, 2].map(() => '<td style="border:0;text-align:center;font-size:22px">↓</td>').join("")}</tr><tr>${sums.map((s, j) => `<td style="background:${["#d8efff", "#ffe7c2", "#d9f7b8"][j]}"><b>${s}</b></td>`).join("")}</tr>`;
      $(".out1", el).innerHTML = h + "</table>";
      $(".note", el).innerHTML = ax === 0 ? "Formen er <b>(2, 3)</b>. <code>axis=0</code> fjerner <b>det første tal</b> (2) — rækkerne bliver lagt sammen, og der er 3 kolonne-summer tilbage: form <b>(3,)</b>." : "Formen er <b>(2, 3)</b>. <code>axis=1</code> fjerner <b>det andet tal</b> (3) — hver række lægges sammen, og der er 2 række-summer tilbage: form <b>(2,)</b>.";
    };
    draw();
  };

  // ============ 2. Broadcasting ============
  V["broadcast"] = el => {
    const S = {
      a: { t: "(3,4) + (4,)", A: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], B: [[10, 20, 30, 40]], why: "B har form (4,) → behandles som (1, 4) → <b>rækken kopieres ned</b> til 3 rækker." },
      b: { t: "(3,4) + (3,1)", A: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], B: [[10], [20], [30]], why: "B har form (3, 1) → <b>kolonnen kopieres mod højre</b> til 4 kolonner." },
      c: { t: "(3,1) + (1,4)", A: [[1], [2], [3]], B: [[10, 20, 30, 40]], why: "<b>Begge</b> strækkes! Kolonnen (3,1) → (3,4) og rækken (1,4) → (3,4). Resultatet er et helt gitter: alle par." },
      d: { t: "(5,) − (5,1) ⚠️", A: [[1, 2, 3, 4, 5]], B: [[1], [2], [3], [4], [5]], op: "−", why: "Faldgruben! (5,) bliver til (1,5), og (5,1) forbliver. Begge strækkes til (5,5) — du får et gitter, ikke (5,)." },
    };
    let k = "a", stretched = false;
    T(el, "Broadcasting — se hvordan former strækkes", `<div class="vrow ctl"></div><div class="vrow body"></div><div class="vstep"></div>`);
    const ctl = $(".ctl", el);
    seg(ctl, Object.entries(S).map(([q, s]) => [q, s.t]), "a", q => { k = q; draw(); });
    btn(ctl, "▶ Stræk / vis kopier", () => { stretched = !stretched; draw(); });
    const grid = (m, cls) => `<div class="mg ${cls}" style="grid-template-columns:repeat(${m[0].length},36px)">${m.map(r => r.map(v => `<i>${v}</i>`).join("")).join("")}</div>`;
    const draw = () => {
      const s = S[k], op = s.op || "+", A = s.A, B = s.B, R = Math.max(A.length, B.length), C = Math.max(A[0].length, B[0].length);
      const st = (m, cls) => { const out = []; for (let i = 0; i < R; i++) out.push(Array.from({ length: C }, (_, j) => m[m.length === 1 ? 0 : i][m[0].length === 1 ? 0 : j])); return out; };
      const AA = st(A), BB = st(B), res = AA.map((r, i) => r.map((v, j) => op === "+" ? v + BB[i][j] : v - BB[i][j]));
      const sh = m => `(${m.length}, ${m[0].length})`;
      $(".body", el).innerHTML = `<div><div class="vcap">A ${stretched ? "strakt" : sh(A)}</div>${grid(stretched ? AA : A, "a" + (stretched ? " ghost" : ""))}</div><div class="vop">${op}</div><div><div class="vcap">B ${stretched ? "strakt" : sh(B)}</div>${grid(stretched ? BB : B, "b" + (stretched ? " ghost" : ""))}</div><div class="vop">=</div><div><div class="vcap">Resultat ${sh(res)}</div>${grid(res, "r")}</div>`;
      $(".vstep", el).innerHTML = s.why + (stretched ? "" : " <i>(Tryk ▶ for at se kopierne.)</i>");
    };
    draw();
  };

  // ============ 3. Matrixmultiplikation ============
  V["matmul"] = el => {
    const A = [[1, 2], [3, 4], [5, 6]], B = [[1, 0, 2], [4, 5, 1]];
    const C = A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
    T(el, "Matrixprodukt — peg på et felt i resultatet", `<div class="vrow body" style="align-items:flex-start"></div><div class="vstep"></div>`);
    let sel = [0, 0];
    const draw = () => {
      const [i, j] = sel;
      const g = (m, cls, f) => `<div class="mg ${cls}" style="grid-template-columns:repeat(${m[0].length},36px)">${m.map((r, a) => r.map((v, b) => `<i class="${f(a, b)}" data-a="${a}" data-b="${b}">${v}</i>`).join("")).join("")}</div>`;
      $(".body", el).innerHTML = `<div><div class="vcap">A (3,2)</div>${g(A, "a", (a) => a === i ? "hl" : "")}</div><div class="vop">@</div><div><div class="vcap">B (2,3)</div>${g(B, "b", (a, b) => b === j ? "hm" : "")}</div><div class="vop">=</div><div><div class="vcap">C (3,3)</div>${g(C, "r", (a, b) => a === i && b === j ? "hl" : "")}</div>`;
      $$(".mg.r i", el).forEach(x => { x.style.cursor = "pointer"; x.onmouseenter = x.onclick = () => { const n = [+x.dataset.a, +x.dataset.b]; if (n[0] === sel[0] && n[1] === sel[1]) return; sel = n; draw(); }; });
      $(".vstep", el).innerHTML = `C[${i},${j}] = (række ${i} i A) · (kolonne ${j} i B) = ${A[i].map((v, k) => `${v}·${B[k][j]}`).join(" + ")} = <b>${C[i][j]}</b>`;
    };
    const $$ = (s, r) => [...r.querySelectorAll(s)];
    draw();
  };

  // ============ 4. Neuron ============
  V["neuron"] = el => {
    const s = { x1: 1, x2: 1, w1: 10, w2: 10, b: -15 };
    T(el, "En neuron — drej på vægtene", `<div class="vrow ctl1"></div><div class="vrow ctl2"></div><div class="vstep eq"></div><div class="vrow"><div class="tt"></div></div><div class="vrow cvw"></div>`);
    const c1 = $(".ctl1", el), c2 = $(".ctl2", el), C = cv($(".cvw", el), 420, 130);
    const upd = () => { s.k = 1; draw(); };
    const tog = (n) => { const l = document.createElement("label"); l.innerHTML = `${n} <input type="checkbox" ${s[n] ? "checked" : ""}>`; $("input", l).onchange = e => { s[n] = e.target.checked ? 1 : 0; draw(); }; c1.appendChild(l); };
    tog("x1"); tog("x2");
    const R = {};
    R.w1 = range(c2, "w1", -10, 10, 0.5, s.w1, v => { s.w1 = v; draw(); }, v => v.toFixed(1));
    R.w2 = range(c2, "w2", -10, 10, 0.5, s.w2, v => { s.w2 = v; draw(); }, v => v.toFixed(1));
    R.b = range(c2, "bias b", -20, 20, 0.5, s.b, v => { s.b = v; draw(); }, v => v.toFixed(1));
    btn(c1, "OG-port", () => { s.w1 = s.w2 = 10; s.b = -15; sync(); });
    btn(c1, "ELLER-port", () => { s.w1 = s.w2 = 10; s.b = -5; sync(); });
    const sync = () => { R.w1.set(s.w1); R.w2.set(s.w2); R.b.set(s.b); draw(); };
    function draw() {
      const z = s.w1 * s.x1 + s.w2 * s.x2 + s.b, o = sigm(z);
      $(".eq", el).innerHTML = `z = ${s.w1}·${s.x1} + ${s.w2}·${s.x2} + (${s.b}) = <b>${z.toFixed(1)}</b> &nbsp;→&nbsp; sigmoid(z) = <b style="color:${o > .5 ? "var(--green-d)" : "var(--red)"}">${o.toFixed(3)}</b> ${o > .9 ? "🔥 tændt" : o < .1 ? "💤 slukket" : "🤔 usikker"}`;
      let t = '<table class="vtab"><tr><th>x1</th><th>x2</th><th>output</th></tr>';
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b]) => { const q = sigm(s.w1 * a + s.w2 * b + s.b); t += `<tr><td>${a}</td><td>${b}</td><td style="background:${q > .9 ? "#d9f7b8" : q < .1 ? "#ffe3e3" : "#fff4dd"}">${q.toFixed(2)}</td></tr>`; });
      $(".tt", el).innerHTML = t + "</table>";
      const g = C.g; g.clearRect(0, 0, C.w, C.h); g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, C.h - 20); g.lineTo(C.w, C.h - 20); g.moveTo(C.w / 2, 5); g.lineTo(C.w / 2, C.h); g.stroke();
      g.strokeStyle = "#1cb0f6"; g.lineWidth = 4; g.beginPath();
      for (let i = 0; i <= 200; i++) { const zz = -20 + i * 0.2, X = (zz + 20) / 40 * C.w, Y = C.h - 20 - sigm(zz) * (C.h - 30); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
      const zc = Math.max(-20, Math.min(20, z)); g.fillStyle = "#ff4b4b"; g.beginPath(); g.arc((zc + 20) / 40 * C.w, C.h - 20 - o * (C.h - 30), 7, 0, 7); g.fill();
      g.fillStyle = "#999"; g.font = "bold 11px sans-serif"; g.fillText("z = −20", 4, C.h - 6); g.fillText("z = 20", C.w - 46, C.h - 6); g.fillText("1", 4, 16);
    }
    draw();
  };

  // ============ 5. Aktiveringsfunktioner ============
  V["aktivering"] = el => {
    let k = "relu";
    T(el, "Aktiveringsfunktioner (fuld = funktion, stiplet = hældning)", `<div class="vrow ctl"></div><div class="cvw"></div>`);
    const C = cv($(".cvw", el), 460, 240);
    const F = { relu: [x => Math.max(0, x), x => x > 0 ? 1 : 0, "ReLU: max(0, z) — billig og virker godt. Hældning 0 for z<0 (derfor kan neuroner 'dø')."], sigmoid: [sigm, x => sigm(x) * (1 - sigm(x)), "Sigmoid: trykker alt ind i 0…1. Hældningen er højst 0,25 — den flader ud i enderne."], tanh: [Math.tanh, x => 1 - Math.tanh(x) ** 2, "tanh: som sigmoid, men fra −1 til 1 og centreret omkring 0."] };
    seg($(".ctl", el), [["relu", "ReLU"], ["sigmoid", "Sigmoid"], ["tanh", "tanh"]], "relu", q => { k = q; draw(); });
    const note = document.createElement("div"); note.className = "note"; el.appendChild(note);
    const draw = () => {
      const g = C.g, [f, d, t] = F[k]; g.clearRect(0, 0, C.w, C.h);
      const X = x => (x + 4) / 8 * C.w, Y = y => C.h / 2 - y * C.h / 3.2;
      g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(C.w, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), C.h); g.stroke();
      [[f, "#1cb0f6", []], [d, "#ff4b4b", [6, 5]]].forEach(([fn, col, dash]) => { g.strokeStyle = col; g.setLineDash(dash); g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 160; i++) { const x = -4 + i * 0.05; i ? g.lineTo(X(x), Y(fn(x))) : g.moveTo(X(x), Y(fn(x))); } g.stroke(); });
      g.setLineDash([]); note.textContent = t;
    };
    draw();
  };

  // ============ 6. Tab: -log(p) ============
  V["tab"] = el => {
    let y = 1, p = 0.5;
    T(el, "Krydsentropi: jo mere selvsikkert forkert, jo dyrere", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const C = cv($(".cvw", el), 460, 220), ctl = $(".ctl", el);
    seg(ctl, [[1, "Sandheden er JA (y=1)"], [0, "Sandheden er NEJ (y=0)"]], 1, k => { y = +k; draw(); });
    range(ctl, "Modellens p(ja)", 0.01, 0.99, 0.01, 0.5, v => { p = v; draw(); });
    const draw = () => {
      const g = C.g; g.clearRect(0, 0, C.w, C.h);
      const loss = q => -Math.log(y ? q : 1 - q), X = q => 30 + q * (C.w - 50), Yy = l => C.h - 25 - Math.min(l, 5) / 5 * (C.h - 40);
      g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.strokeRect(30, 10, C.w - 50, C.h - 35);
      g.strokeStyle = "#ff9600"; g.lineWidth = 4; g.beginPath(); for (let i = 1; i < 100; i++) { const q = i / 100; i > 1 ? g.lineTo(X(q), Yy(loss(q))) : g.moveTo(X(q), Yy(loss(q))); } g.stroke();
      g.fillStyle = "#ff4b4b"; g.beginPath(); g.arc(X(p), Yy(loss(p)), 8, 0, 7); g.fill();
      g.fillStyle = "#999"; g.font = "bold 11px sans-serif"; g.fillText("p=0", 28, C.h - 8); g.fillText("p=1", C.w - 36, C.h - 8); g.fillText("tab", 2, 20);
      $(".vstep", el).innerHTML = `Tab = −log(${y ? p.toFixed(2) : (1 - p).toFixed(2)}) = <b>${loss(p).toFixed(2)}</b> ${loss(p) > 2.5 ? "😱 meget forkert og meget sikker!" : loss(p) < 0.3 ? "😊 næsten rigtigt" : ""}`;
    };
    draw();
  };

  // ============ 7. Gradient descent ============
  V["gd"] = el => {
    let x = 0, lr = 0.1, n = 0, trail = [0], timer = null;
    T(el, "Gradient descent: gå ned ad bakke", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const C = cv($(".cvw", el), 540, 230), ctl = $(".ctl", el);
    const f = v => (v - 3) ** 2;
    const reset = () => { clearInterval(timer); x = 0; n = 0; trail = [0]; draw(); };
    const step = () => { x -= lr * 2 * (x - 3); n++; trail.push(x); if (trail.length > 60) trail.shift(); draw(); };
    range(ctl, "Læringsrate", 0.02, 1.2, 0.01, 0.1, v => { lr = v; reset(); });
    btn(ctl, "Ét skridt", step); btn(ctl, "▶ Kør 30", () => { clearInterval(timer); let k = 0; timer = setInterval(() => { step(); if (++k >= 30 || Math.abs(x) > 400) clearInterval(timer); }, 110); }); btn(ctl, "Nulstil", reset);
    function draw() {
      const g = C.g; g.clearRect(0, 0, C.w, C.h);
      const X = v => 20 + (v + 2) / 10 * (C.w - 40), Y = v => C.h - 20 - Math.min(v, 32) / 32 * (C.h - 40);
      g.strokeStyle = "#1cb0f6"; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 200; i++) { const v = -2 + i * 0.05; i ? g.lineTo(X(v), Y(f(v))) : g.moveTo(X(v), Y(f(v))); } g.stroke();
      trail.forEach((t, i) => { if (Math.abs(t) < 12) { g.fillStyle = `rgba(255,150,0,${0.15 + 0.5 * i / trail.length})`; g.beginPath(); g.arc(X(t), Y(f(t)), 5, 0, 7); g.fill(); } });
      const out = Math.abs(x) > 11; const bx = Math.max(-1.9, Math.min(7.9, x));
      g.font = "30px sans-serif"; g.textAlign = "center"; g.fillText(out ? "💥" : "⚽", X(bx), Y(out ? 0 : f(x)) - 6); g.textAlign = "left";
      g.fillStyle = "#58cc02"; g.fillRect(X(3) - 2, C.h - 22, 4, 18);
      $(".vstep", el).innerHTML = `Skridt ${n} · x = <b>${Math.abs(x) > 1e4 ? "∞" : x.toFixed(3)}</b> · tab = <b>${Math.abs(x) > 300 ? "enormt" : f(x).toFixed(3)}</b> · hvert skridt ganger afstanden til 3 med <b>${(1 - 2 * lr).toFixed(2)}</b> ${Math.abs(1 - 2 * lr) > 1 ? "— større end 1: den <b style='color:var(--red)'>eksploderer</b>!" : Math.abs(1 - 2 * lr) < .2 ? "— hurtigt!" : ""}`;
    }
    draw();
  };

  // ============ 8. Lineær regression ============
  V["linreg"] = el => {
    const r = rngSeed(3), pts = Array.from({ length: 28 }, () => { const x = r() * 2 - 1; return [x, 1.8 * x + 0.6 + gauss(r) * 0.18]; });
    let w = 0, b = 0, timer = null; const mse = () => pts.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) / pts.length;
    T(el, "Lær en streg: træk i w og b — eller lad maskinen gøre det", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const C = cv($(".cvw", el), 460, 260), ctl = $(".ctl", el);
    const W = range(ctl, "w (hældning)", -3, 3, 0.05, 0, v => { w = v; draw(); }), B = range(ctl, "b (forskydning)", -2, 2, 0.05, 0, v => { b = v; draw(); });
    btn(ctl, "🤖 Lad maskinen lære", () => { clearInterval(timer); timer = setInterval(() => { let dw = 0, db = 0; pts.forEach(([x, y]) => { const e = w * x + b - y; dw += 2 * e * x / pts.length; db += 2 * e / pts.length; }); w -= 0.15 * dw; b -= 0.15 * db; W.set(w); B.set(b); draw(); if (!el.isConnected) clearInterval(timer); }, 40); });
    btn(ctl, "Nulstil", () => { clearInterval(timer); w = b = 0; W.set(0); B.set(0); draw(); });
    function draw() {
      const g = C.g; g.clearRect(0, 0, C.w, C.h); const X = x => 20 + (x + 1) / 2 * (C.w - 40), Y = y => C.h / 2 - y * (C.h / 6.5);
      g.strokeStyle = "#eee"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(C.w, Y(0)); g.moveTo(X(0), 0); g.lineTo(X(0), C.h); g.stroke();
      pts.forEach(([x, y]) => { const py = w * x + b; g.strokeStyle = "rgba(255,75,75,.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(py)); g.stroke(); g.fillStyle = "#1cb0f6"; g.beginPath(); g.arc(X(x), Y(y), 5.5, 0, 7); g.fill(); });
      g.strokeStyle = "#58cc02"; g.lineWidth = 5; g.beginPath(); g.moveTo(X(-1), Y(-w + b)); g.lineTo(X(1), Y(w + b)); g.stroke();
      $(".vstep", el).innerHTML = `Linjen: y = <b>${w.toFixed(2)}</b>·x + <b>${b.toFixed(2)}</b> · MSE (de røde streger i anden) = <b>${mse().toFixed(3)}</b> <i style="color:var(--dim)">(sandheden er omtrent w=1,8 og b=0,6)</i>`;
    }
    draw();
  };

  // ============ 9. Softmax (+ temperatur) ============
  function softmaxViz(el, withT) {
    const names = ["Kat", "Hund", "Fugl", "Fisk"], z = [2, 1, 0.2, -1]; let temp = 1;
    T(el, withT ? "Temperatur: kreativitetsknappen" : "Softmax: fra scorer til sandsynligheder", `<div class="vrow ctl"></div><div class="bars"></div><div class="note"></div>`);
    const ctl = $(".ctl", el);
    z.forEach((v, i) => range(ctl, names[i], -4, 6, 0.1, v, q => { z[i] = q; draw(); }, q => q.toFixed(1)));
    if (withT) range(ctl, "Temperatur T", 0.1, 3, 0.05, 1, q => { temp = q; draw(); });
    const draw = () => {
      const s = z.map(v => v / temp), m = Math.max(...s), e = s.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b), p = e.map(v => v / t);
      $(".bars", el).innerHTML = p.map((v, i) => `<div class="barrow"><span class="l">${names[i]}</span><div class="bar" style="width:${Math.max(1, v * 60)}%;background:${["#ff9600", "#1cb0f6", "#58cc02", "#ce82ff"][i]}"></div><span class="v">${(v * 100).toFixed(1)}%</span></div>`).join("");
      $(".note", el).textContent = withT ? (temp < .5 ? "Lav T: modellen vælger næsten altid favoritten — sikkert, men kedeligt." : temp > 1.8 ? "Høj T: næsten tilfældigt — kreativt, men det ender i volapyk." : "T≈1: modellen sampler efter sine egne overbevisninger.") : "Summen er altid 100 %. Hæv én score, og de andre sandsynligheder falder.";
    };
    draw();
  }
  V["softmax"] = el => softmaxViz(el, false);
  V["temperatur"] = el => softmaxViz(el, true);

  // ============ 10. Legeplads: lille neuralt netværk i JS ============
  function playground(el, o) {
    o = Object.assign({ set: "spiral", h: 12, act: "tanh", lock: false }, o);
    let data, net, timer = null, steps = 0, loss = 0, acc = 0, running = false;
    const G = 40;
    T(el, o.kid ? "Bobos træning 🤖" : "Legeplads: træn et netværk og se grænsen vokse", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const ctl = $(".ctl", el), C = cv($(".cvw", el), 340, 340);
    const mk = (name) => {
      const r = rngSeed(7), P = []; const n = 200;
      for (let i = 0; i < n; i++) {
        let x, y, c = i % 2;
        if (name === "blobs") { x = (c ? .45 : -.45) + gauss(r) * .2; y = (c ? .4 : -.4) + gauss(r) * .2; }
        else if (name === "xor") { const a = r() < .5 ? 1 : -1, b = r() < .5 ? 1 : -1; x = a * .55 + gauss(r) * .16; y = b * .55 + gauss(r) * .16; c = a * b > 0 ? 1 : 0; }
        else if (name === "circles") { const t = r() * 6.283, q = (c ? .85 : .35) + gauss(r) * .05; x = q * Math.cos(t); y = q * Math.sin(t); }
        else if (name === "moons") { const t = r() * Math.PI; if (c) { x = 1 - Math.cos(t) - .5; y = .5 - Math.sin(t) - .2; } else { x = Math.cos(t) - .5; y = Math.sin(t) - .3; } x += gauss(r) * .07; y += gauss(r) * .07; x *= .9; y *= .9; }
        else { const t = Math.sqrt(r()) * 1, th = t * 9 + c * Math.PI; x = t * Math.cos(th) * .95 + gauss(r) * .025; y = t * Math.sin(th) * .95 + gauss(r) * .025; }
        P.push([x, y, c]);
      } return P;
    };
    const act = z => o.act === "relu" ? Math.max(0, z) : Math.tanh(z), dact = (z, a) => o.act === "relu" ? (z > 0 ? 1 : 0) : 1 - a * a;
    const init = () => {
      const r = rngSeed(11 + steps), dims = o.h > 0 ? [2, o.h, o.h, 2] : [2, 2];
      net = { L: dims.length - 1, W: [], b: [], mW: [], vW: [], mb: [], vb: [], t: 0 };
      for (let l = 0; l < net.L; l++) {
        const a = dims[l], c = dims[l + 1], s = Math.sqrt((o.act === "relu" ? 2 : 1) / a);
        net.W.push(Float64Array.from({ length: a * c }, () => gauss(r) * s)); net.b.push(new Float64Array(c));
        net.mW.push(new Float64Array(a * c)); net.vW.push(new Float64Array(a * c)); net.mb.push(new Float64Array(c)); net.vb.push(new Float64Array(c));
      } net.dims = dims; steps = 0;
    };
    const forward = (X, keep) => { // X: array of [x,y]; returns probs (+ cache)
      const n = X.length, A = [Float64Array.from(X.flatMap(p => [p[0], p[1]]))], Z = [];
      for (let l = 0; l < net.L; l++) {
        const a = net.dims[l], c = net.dims[l + 1], prev = A[l], z = new Float64Array(n * c);
        for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) { let s = net.b[l][j]; for (let k = 0; k < a; k++) s += prev[i * a + k] * net.W[l][k * c + j]; z[i * c + j] = s; }
        Z.push(z); A.push(l < net.L - 1 ? z.map(act) : z);
      }
      const lg = Z[net.L - 1], p = new Float64Array(n * 2);
      for (let i = 0; i < n; i++) { const m = Math.max(lg[2 * i], lg[2 * i + 1]), e0 = Math.exp(lg[2 * i] - m), e1 = Math.exp(lg[2 * i + 1] - m); p[2 * i] = e0 / (e0 + e1); p[2 * i + 1] = e1 / (e0 + e1); }
      return { p, A, Z };
    };
    const trainStep = () => {
      const n = data.length, f = forward(data), y = data.map(q => q[2]); loss = 0; acc = 0;
      let d = new Float64Array(n * 2);
      for (let i = 0; i < n; i++) { loss -= Math.log(f.p[2 * i + y[i]] + 1e-12) / n; acc += (f.p[2 * i + 1] > .5 ? 1 : 0) === y[i] ? 1 / n : 0; d[2 * i] = f.p[2 * i] / n; d[2 * i + 1] = f.p[2 * i + 1] / n; d[2 * i + y[i]] -= 1 / n; }
      net.t++; const lr = o.lr || (o.h > 0 ? 0.02 : 0.1), b1 = .9, b2 = .999;
      for (let l = net.L - 1; l >= 0; l--) {
        const a = net.dims[l], c = net.dims[l + 1], prev = f.A[l], dW = new Float64Array(a * c), db = new Float64Array(c), dp = l > 0 ? new Float64Array(n * a) : null;
        for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) { const g = d[i * c + j]; db[j] += g; for (let k = 0; k < a; k++) { dW[k * c + j] += prev[i * a + k] * g; if (dp) dp[i * a + k] += g * net.W[l][k * c + j]; } }
        const upd = (P, g, m, v) => { for (let i = 0; i < P.length; i++) { m[i] = b1 * m[i] + (1 - b1) * g[i]; v[i] = b2 * v[i] + (1 - b2) * g[i] * g[i]; P[i] -= lr * (m[i] / (1 - b1 ** net.t)) / (Math.sqrt(v[i] / (1 - b2 ** net.t)) + 1e-8); } };
        upd(net.W[l], dW, net.mW[l], net.vW[l]); upd(net.b[l], db, net.mb[l], net.vb[l]);
        if (dp) { for (let i = 0; i < n * a; i++) dp[i] *= dact(f.Z[l - 1][i], f.A[l][i]); d = dp; }
      }
      steps++;
    };
    const draw = () => {
      const g = C.g, pad = 6, S = C.w - 2 * pad; g.clearRect(0, 0, C.w, C.h);
      const grid = []; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) grid.push([-1.15 + 2.3 * (j + .5) / G, 1.15 - 2.3 * (i + .5) / G]);
      const { p } = forward(grid), cs = S / G;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const q = p[2 * (i * G + j) + 1]; g.fillStyle = `rgba(${Math.round(255 + (28 - 255) * q)},${Math.round(150 + (176 - 150) * q)},${Math.round(0 + 246 * q)},.38)`; g.fillRect(pad + j * cs, pad + i * cs, cs + .6, cs + .6); }
      data.forEach(([x, y, c]) => { g.beginPath(); g.arc(pad + (x + 1.15) / 2.3 * S, pad + (1.15 - y) / 2.3 * S, 4.3, 0, 7); g.fillStyle = c ? "#1cb0f6" : "#ff9600"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke(); });
      if (o.kid) { $(".vstep", el).innerHTML = `<span class="big">🤖 Bobo gætter rigtigt på ${(acc * 100).toFixed(0)}% ${acc > .97 ? "🎉🎉🎉" : acc > .85 ? "😄" : acc > .65 ? "🙂" : "🤔"}</span>${steps === 0 ? "<br>Tryk <b>Lær!</b> og se Bobo blive klogere." : ""}`; return; }
      $(".vstep", el).innerHTML = `Træningsskridt <b>${steps}</b> · tab <b>${loss.toFixed(3)}</b> · nøjagtighed <b style="color:${acc > .95 ? "var(--green-d)" : "inherit"}">${(acc * 100).toFixed(0)}%</b>${o.h === 0 ? " · <i>kun én neuron (en lige streg)</i>" : ` · ${o.h} neuroner × 2 lag`}`;
    };
    const loop = () => { if (!el.isConnected) return; if (running) { for (let k = 0; k < 6; k++) trainStep(); draw(); } timer = requestAnimationFrame(loop); };
    el.__step = n => { for (let k = 0; k < n; k++) trainStep(); draw(); return { steps, loss, acc }; };   // til test
    const reset = () => { data = mk(o.set); init(); trainStep(); steps = 0; draw(); };
    if (!o.lock) {
      seg(ctl, o.kid ? [["blobs", "☁️ Skyer"], ["xor", "🎲 Hjørner"], ["circles", "🎯 Cirkler"], ["moons", "🌙 Måner"], ["spiral", "🌀 Spiral"]] : [["blobs", "Skyer"], ["xor", "XOR"], ["circles", "Cirkler"], ["moons", "Måner"], ["spiral", "Spiral"]], o.set, k => { o.set = k; reset(); });
      range(ctl, o.kid ? "🧠 Hjerneceller" : "Neuroner pr. lag", o.kid ? 1 : 0, 24, 1, o.h, v => { o.h = v; reset(); }, v => v === 0 ? "ingen" : v);
      if (!o.kid) seg(ctl, [["tanh", "tanh"], ["relu", "ReLU"]], o.act, k => { o.act = k; reset(); });
    }
    const GO = o.kid ? "▶ Lær!" : "▶ Træn", STOP = o.kid ? "⏸ Stop" : "⏸ Pause";
    const pb = btn(ctl, GO, () => { running = !running; pb.textContent = running ? STOP : GO; }); if (o.auto) { running = true; pb.textContent = STOP; }
    btn(ctl, o.kid ? "🔄 Forfra" : "Nulstil", () => { reset(); });
    reset(); loop();
  }
  V["legeplads"] = el => playground(el, {});
  V["legeplads-linje"] = el => playground(el, { set: "blobs", h: 0, lock: true });
  V["legeplads-xor"] = el => playground(el, { set: "xor", h: 8, lock: true });
  V["legeplads-spiral"] = el => playground(el, { set: "spiral", h: 16, lock: true });
  V["kid-linje"] = el => playground(el, { set: "blobs", h: 0, lock: true, kid: true });
  V["kid-hjerne"] = el => playground(el, { set: "circles", h: 6, kid: true });

  // ============ 11. Beregningsgraf ============
  V["graf"] = el => {
    const N = { a: [50, 50, "a", 2], b: [50, 150, "b", -3], c: [200, 215, "c", 10], d: [330, 215, "d", -2], e: [190, 100, "e = a·b", -6], f: [330, 130, "f = e + c", 4], L: [460, 170, "L = f·d", -8] };
    const E = [["a", "e"], ["b", "e"], ["e", "f"], ["c", "f"], ["f", "L"], ["d", "L"]];
    const G = { L: 1, d: 4, f: -2, e: -2, c: -2, a: 6, b: -4 };
    const S = [
      ["Fire tal: a=2, b=−3, c=10, d=−2. Vi vil beregne L = (a·b + c)·d.", [], []],
      ["Frem: e = a·b = 2·(−3) = <b>−6</b>", ["e"], []], ["Frem: f = e + c = −6 + 10 = <b>4</b>", ["e", "f"], []], ["Frem: L = f·d = 4·(−2) = <b>−8</b>. Vi har gemt alle mellemregninger.", ["e", "f", "L"], []],
      ["Baglæns: hvor meget ændrer L sig, hvis L ændres? dL/dL = <b>1</b>.", ["e", "f", "L"], ["L"]],
      ["L = f·d: d får f·1 = <b>4</b>, og f får d·1 = <b>−2</b>.", ["e", "f", "L"], ["L", "d", "f"]],
      ["f = e + c: et plus giver gradienten <b>uændret</b> videre: e får −2 og c får −2.", ["e", "f", "L"], ["L", "d", "f", "e", "c"]],
      ["e = a·b: a får b·(−2) = <b>6</b>, og b får a·(−2) = <b>−4</b>. Færdig — alle gradienter fundet!", ["e", "f", "L"], ["L", "d", "f", "e", "c", "a", "b"]],
    ];
    let i = 0;
    T(el, "Beregningsgraf: frem og så baglæns (chain rule)", `<div class="vrow ctl"></div><div class="svgw"></div><div class="vstep"></div>`);
    const ctl = $(".ctl", el);
    btn(ctl, "◀ Tilbage", () => { i = Math.max(0, i - 1); draw(); }); btn(ctl, "Næste ▶", () => { i = Math.min(S.length - 1, i + 1); draw(); }); btn(ctl, "Forfra", () => { i = 0; draw(); });
    const draw = () => {
      const [txt, vals, grads] = S[i], leaf = ["a", "b", "c", "d"];
      let s = `<svg viewBox="0 0 540 270" style="width:100%;max-width:540px">`;
      E.forEach(([p, q]) => { s += `<line x1="${N[p][0]}" y1="${N[p][1]}" x2="${N[q][0]}" y2="${N[q][1]}" stroke="#cfd8e3" stroke-width="4"/>`; });
      Object.entries(N).forEach(([k, [x, y, lab, v]]) => {
        const show = leaf.includes(k) || vals.includes(k), gr = grads.includes(k);
        s += `<circle cx="${x}" cy="${y}" r="27" fill="${show ? "#d8efff" : "#f1f1f1"}" stroke="${show ? "#1cb0f6" : "#ddd"}" stroke-width="3"/><text x="${x}" y="${y - 32}" text-anchor="middle" font-size="12" font-weight="800" fill="#777">${lab}</text><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="900" fill="#1c5d8c">${show ? v : "?"}</text>`;
        if (gr) s += `<rect x="${x - 26}" y="${y + 30}" width="52" height="20" rx="8" fill="#ffe3e3"/><text x="${x}" y="${y + 45}" text-anchor="middle" font-size="13" font-weight="900" fill="#d33a3a">∂ ${G[k]}</text>`;
      });
      $(".svgw", el).innerHTML = s + "</svg>";
      $(".vstep", el).innerHTML = `<b>${i + 1}/${S.length}</b> · ${txt}`;
    };
    draw();
  };

  // ============ 12. Foldning ============
  V["foldning"] = el => {
    const img = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => i >= 2 && i <= 5 && j >= 2 && j <= 5 ? 9 : 0));
    const K = { lodret: [[1, 0, -1], [1, 0, -1], [1, 0, -1]], vandret: [[1, 1, 1], [0, 0, 0], [-1, -1, -1]], udtvær: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(v => v / 9)), skarp: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] };
    let k = "lodret", sel = [0, 0];
    T(el, "Foldning: en lille kerne glider hen over billedet", `<div class="vrow ctl"></div><div class="vrow body" style="align-items:flex-start"></div><div class="vstep"></div>`);
    seg($(".ctl", el), [["lodret", "Lodret kant"], ["vandret", "Vandret kant"], ["udtvær", "Udtværing"], ["skarp", "Skarphed"]], k, q => { k = q; draw(); });
    const draw = () => {
      const ker = K[k], out = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += img[i + a][j + b] * ker[a][b]; return s; }));
      const [si, sj] = sel, mx = Math.max(...out.flat().map(Math.abs)) || 1;
      let h = `<div><div class="vcap">Billede 8×8</div><table class="vtab" style="border-spacing:0">`;
      img.forEach((r, i) => { h += "<tr>" + r.map((v, j) => { const inw = i >= si && i < si + 3 && j >= sj && j < sj + 3; return `<td style="width:26px;height:26px;padding:0;text-align:center;font-size:11px;background:rgb(${255 - v * 25},${255 - v * 25},${255 - v * 25});color:${v > 4 ? "#fff" : "#999"};${inw ? "outline:3px solid #ff4b4b;outline-offset:-3px" : ""}">${v}</td>`; }).join("") + "</tr>"; });
      h += `</table></div><div class="vop">∗</div><div><div class="vcap">Kerne 3×3</div><table class="vtab">${ker.map(r => "<tr>" + r.map(v => `<td style="background:#ffe7c2">${Number.isInteger(v) ? v : v.toFixed(2)}</td>`).join("") + "</tr>").join("")}</table></div><div class="vop">=</div><div><div class="vcap">Resultat 6×6 (peg på et felt)</div><table class="vtab">`;
      out.forEach((r, i) => { h += "<tr>" + r.map((v, j) => `<td class="oc" data-i="${i}" data-j="${j}" style="width:30px;cursor:pointer;font-size:12px;background:${heat(v / mx)};${i === si && j === sj ? "outline:3px solid #ff4b4b" : ""}">${Math.round(v * 10) / 10}</td>`).join("") + "</tr>"; });
      $(".body", el).innerHTML = h + "</table></div>";
      [...el.querySelectorAll(".oc")].forEach(c => c.onmouseenter = c.onclick = () => { const n = [+c.dataset.i, +c.dataset.j]; if (n[0] === sel[0] && n[1] === sel[1]) return; sel = n; draw(); });
      let terms = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (ker[a][b] !== 0) terms.push(`${img[si + a][sj + b]}·${Number.isInteger(ker[a][b]) ? ker[a][b] : ker[a][b].toFixed(2)}`);
      $(".vstep", el).innerHTML = `Det røde vindue ganges med kernen og lægges sammen: ${terms.join(" + ")} = <b>${Math.round(out[si][sj] * 100) / 100}</b>. ${k === "lodret" ? "Rød = lysere mod højre, blå = mørkere mod højre. Kanterne lyser op!" : ""}`;
    };
    draw();
  };

  // ============ 13. Opmærksomhed ============
  V["opmaerksomhed"] = el => {
    const tok = ["Katten", "sad", "på", "måtten", "fordi", "den", "var", "træt"], n = tok.length;
    const r = rngSeed(5), S = Array.from({ length: n }, () => Array.from({ length: n }, () => r() * 1.2 - 0.6));
    const set = (i, j, v) => S[i][j] = v; set(5, 0, 4.2); set(5, 3, 2.4); set(7, 5, 2.6); set(7, 0, 2.9); set(1, 0, 3); set(3, 2, 3); set(2, 1, 2.2); set(6, 5, 2.2); set(4, 1, 2); set(0, 7, 1.8); set(1, 3, 1.6);
    let q = 5, causal = true, sc = 1;
    T(el, "Opmærksomhed: hvem kigger på hvem? (illustrerende tal)", `<div class="vrow ctl"></div><div class="vrow toks"></div><div class="bars"></div><div class="note"></div>`);
    const ctl = $(".ctl", el);
    const cl = document.createElement("label"); cl.innerHTML = `Kausal maske <input type="checkbox" checked>`; $("input", cl).onchange = e => { causal = e.target.checked; draw(); }; ctl.appendChild(cl);
    range(ctl, "Skarphed", 0.3, 3, 0.1, 1, v => { sc = v; draw(); }, v => v.toFixed(1));
    const W = i => { const a = tok.map((_, j) => causal && j > i ? -1e9 : S[i][j] * sc), m = Math.max(...a), e = a.map(v => Math.exp(v - m)), t = e.reduce((x, y) => x + y); return e.map(v => v / t); };
    const draw = () => {
      $(".toks", el).innerHTML = tok.map((t, i) => `<button class="vbtn" style="${i === q ? "background:#ddf4ff;border-color:#1cb0f6" : ""}" data-i="${i}">${t}</button>`).join("");
      [...el.querySelectorAll(".toks .vbtn")].forEach(b => b.onclick = () => { q = +b.dataset.i; draw(); });
      const w = W(q);
      $(".bars", el).innerHTML = tok.map((t, j) => `<div class="barrow"><span class="l" style="${j === q ? "color:var(--blue)" : ""}">${t}</span><div class="bar" style="width:${Math.max(.5, w[j] * 70)}%;background:${j > q && causal ? "#ddd" : "#ce82ff"}"></div><span class="v">${(w[j] * 100).toFixed(0)}%</span></div>`).join("");
      $(".note", el).innerHTML = `<b>«${tok[q]}»</b> ${causal && q < n - 1 ? "(må kun kigge tilbage)" : ""} spørger: <i>hvilke ord er vigtige for mig?</i> ${q === 5 ? "«den» finder <b>«Katten»</b> — nu ved modellen, hvem der er træt." : "Prøv at klikke på «den» og «træt»."}`;
    };
    draw();
  };

  // ============ 14. Bigram-tæller ============
  V["bigram"] = el => {
    T(el, "Bigram: hvilket tegn kommer efter hvilket?", `<div class="vrow"><label>Tekst <input class="tx" value="dyb læring er sjov og dyb læring er smart" style="font:inherit;padding:6px 10px;border:2px solid var(--line);border-radius:10px;width:320px;max-width:100%"></label></div><div class="tb" style="overflow:auto"></div><div class="vstep"></div><div class="bars"></div>`);
    let cur = null;
    const draw = () => {
      const txt = $(".tx", el).value.toLowerCase(), fr = {}; [...txt].forEach(c => fr[c] = (fr[c] || 0) + 1);
      const cs = Object.keys(fr).sort((a, b) => fr[b] - fr[a]).slice(0, 14).sort(), cnt = {};
      for (let i = 0; i < txt.length - 1; i++) { const a = txt[i], b = txt[i + 1]; (cnt[a] = cnt[a] || {})[b] = ((cnt[a] || {})[b] || 0) + 1; }
      const mx = Math.max(1, ...cs.flatMap(a => cs.map(b => (cnt[a] || {})[b] || 0))), nm = c => c === " " ? "␣" : c;
      let h = `<table class="heat"><tr><th></th>${cs.map(c => `<th>${nm(c)}</th>`).join("")}</tr>`;
      cs.forEach(a => { h += `<tr><th style="text-align:right;cursor:pointer;${a === cur ? "color:var(--blue)" : ""}" data-c="${a}">${nm(a)}</th>` + cs.map(b => { const v = (cnt[a] || {})[b] || 0; return `<td data-c="${a}" style="background:rgba(28,176,246,${v ? .15 + .85 * v / mx : 0});color:${v / mx > .6 ? "#fff" : "#245"}">${v || ""}</td>`; }).join("") + "</tr>"; });
      $(".tb", el).innerHTML = h + "</table>";
      [...el.querySelectorAll("[data-c]")].forEach(x => x.onclick = () => { cur = x.dataset.c; draw(); });
      if (cur && cnt[cur]) { const tot = Object.values(cnt[cur]).reduce((a, b) => a + b, 0); $(".vstep", el).innerHTML = `Efter «<b>${nm(cur)}</b>» kommer: (tæller ÷ ${tot} = sandsynlighed)`; $(".bars", el).innerHTML = Object.entries(cnt[cur]).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="barrow"><span class="l">${nm(c)}</span><div class="bar" style="width:${v / tot * 70}%"></div><span class="v">${(100 * v / tot).toFixed(0)}%</span></div>`).join(""); }
      else { $(".vstep", el).textContent = "Klik på et tegn i venstre kolonne for at se, hvad der typisk kommer bagefter. Skriv din egen tekst ovenfor!"; $(".bars", el).innerHTML = ""; }
    };
    $(".tx", el).oninput = draw; draw();
  };

  // ============ 15. Overfitting ============
  V["overfit"] = el => {
    let e = 40, reg = false;
    T(el, "Overfitting: når træningen bliver for god", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const C = cv($(".cvw", el), 500, 240), ctl = $(".ctl", el);
    const tr = t => 1.1 * Math.exp(-t / 16) + 0.02, va = t => 0.5 + 0.75 * Math.exp(-t / 10) + (reg ? 0.0008 : 0.0042) * Math.max(0, t - 28) ** 1.2 * (reg ? 1 : 1.4);
    range(ctl, "Epoker", 0, 100, 1, 40, v => { e = v; draw(); }, v => v);
    const lb = document.createElement("label"); lb.innerHTML = `Regularisering <input type="checkbox">`; $("input", lb).onchange = ev => { reg = ev.target.checked; draw(); }; ctl.appendChild(lb);
    function draw() {
      const g = C.g; g.clearRect(0, 0, C.w, C.h); const X = t => 30 + t / 100 * (C.w - 45), Y = v => C.h - 25 - (v - 0) / 1.9 * (C.h - 40);
      let best = 0; for (let t = 0; t <= 100; t++) if (va(t) < va(best)) best = t;
      g.fillStyle = "rgba(255,75,75,.09)"; g.fillRect(X(best), 8, X(100) - X(best), C.h - 33);
      g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.strokeRect(30, 8, C.w - 45, C.h - 33);
      [[tr, "#1cb0f6"], [va, "#ff9600"]].forEach(([f, c]) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); for (let t = 0; t <= e; t++) t ? g.lineTo(X(t), Y(f(t))) : g.moveTo(X(t), Y(f(t))); g.stroke(); });
      g.setLineDash([5, 5]); g.strokeStyle = "#58cc02"; g.beginPath(); g.moveTo(X(best), 8); g.lineTo(X(best), C.h - 25); g.stroke(); g.setLineDash([]);
      g.font = "bold 12px sans-serif"; g.fillStyle = "#1899d6"; g.fillText("træning", X(Math.min(e, 62)) + 4, Y(tr(Math.min(e, 62))) - 8); g.fillStyle = "#cc7800"; g.fillText("validering", X(Math.min(e, 88)) - 20, Y(va(Math.min(e, 88))) - 10);
      g.fillStyle = "#46a302"; g.fillText("bedste stopsted (epoke " + best + ")", X(best) + 6, 24); g.fillStyle = "#999"; g.fillText("epoker →", C.w - 70, C.h - 6);
      $(".vstep", el).innerHTML = `Epoke ${e}: tab på træning <b>${tr(e).toFixed(2)}</b>, på validering <b>${va(e).toFixed(2)}</b>. ${e > best + 6 ? "<b style='color:var(--red)'>Overfitting!</b> Træningen bliver bedre, men valideringen bliver dårligere — modellen husker i stedet for at lære." : e < best - 6 ? "Stadig i gang med at lære (underfit)." : "Her er vi tæt på det bedste punkt 👍"}`;
    }
    draw();
  };

  // ============ 16. Optimeringsalgoritmer ============
  V["optimerer"] = el => {
    T(el, "Optimeringsalgoritmer i en smal dal (f = ½x² + 5y²)", `<div class="vrow ctl"></div><div class="cvw"></div><div class="vstep"></div>`);
    const C = cv($(".cvw", el), 520, 260), ctl = $(".ctl", el), grad = ([x, y]) => [x, 10 * y];
    const paths = { SGD: [], Momentum: [], Adam: [] };
    const sgd = () => { let p = [-4.5, 2], out = [p]; for (let i = 0; i < 40; i++) { const g = grad(p); p = [p[0] - 0.18 * g[0], p[1] - 0.18 * g[1]]; out.push(p); } return out; };
    const mom = () => { let p = [-4.5, 2], v = [0, 0], out = [p]; for (let i = 0; i < 40; i++) { const g = grad(p); v = [.9 * v[0] + g[0], .9 * v[1] + g[1]]; p = [p[0] - 0.03 * v[0], p[1] - 0.03 * v[1]]; out.push(p); } return out; };
    const adam = () => { let p = [-4.5, 2], m = [0, 0], v = [0, 0], out = [p]; for (let t = 1; t <= 40; t++) { const g = grad(p); m = m.map((a, i) => .9 * a + .1 * g[i]); v = v.map((a, i) => .999 * a + .001 * g[i] ** 2); p = p.map((q, i) => q - 0.45 * (m[i] / (1 - .9 ** t)) / (Math.sqrt(v[i] / (1 - .999 ** t)) + 1e-8)); out.push(p); } return out; };
    paths.SGD = sgd(); paths.Momentum = mom(); paths.Adam = adam();
    const col = { SGD: "#ff4b4b", Momentum: "#ff9600", Adam: "#1cb0f6" }; let k = 0, timer = null;
    btn(ctl, "▶ Kør", () => { clearInterval(timer); k = 0; timer = setInterval(() => { k++; draw(); if (k >= 40 || !el.isConnected) clearInterval(timer); }, 90); });
    btn(ctl, "Vis alle", () => { clearInterval(timer); k = 40; draw(); });
    const X = x => C.w / 2 + x * 48, Y = y => C.h / 2 - y * 52;
    function draw() {
      const g = C.g; g.clearRect(0, 0, C.w, C.h);
      for (let c = 1; c <= 6; c++) { const L = c * c * 1.6; g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.beginPath(); g.ellipse(X(0), Y(0), Math.sqrt(2 * L) * 48, Math.sqrt(L / 5) * 52, 0, 0, 7); g.stroke(); }
      g.fillStyle = "#58cc02"; g.beginPath(); g.arc(X(0), Y(0), 7, 0, 7); g.fill();
      Object.entries(paths).forEach(([n, p]) => { g.strokeStyle = col[n]; g.lineWidth = 3; g.beginPath(); p.slice(0, k + 1).forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); const q = p[Math.min(k, 40)]; g.fillStyle = col[n]; g.beginPath(); g.arc(X(q[0]), Y(q[1]), 6, 0, 7); g.fill(); });
      $(".vstep", el).innerHTML = Object.keys(paths).map(n => { const q = paths[n][Math.min(k, 40)]; return `<span style="color:${col[n]}">● ${n}</span>: f=${(0.5 * q[0] ** 2 + 5 * q[1] ** 2).toFixed(3)}`; }).join(" &nbsp; ") + `<br><small style="color:var(--dim)">Skridt ${k}/40. SGD zig-zagger på tværs af dalen, momentum bygger fart, Adam tilpasser trinstørrelsen pr. retning.</small>`;
    }
    draw();
  };

  // ============ 17. Tensor-former gennem et netværk ============
  V["former"] = el => {
    let n = 32, d = 784, h = 128, k = 10;
    T(el, "Former og parametre i et netværk", `<div class="vrow ctl"></div><div class="vstep"></div><div class="flow-s"></div>`);
    const ctl = $(".ctl", el);
    range(ctl, "batch n", 1, 128, 1, 32, v => { n = v; draw(); }, v => v); range(ctl, "skjult h", 8, 512, 8, 128, v => { h = v; draw(); }, v => v);
    const draw = () => {
      const P1 = d * h + h, P2 = h * k + k;
      $(".flow-s", el).innerHTML = `<div class="flow"><span class="b g">X<small>(${n}, ${d})</small></span><span class="ar">@</span><span class="b bl">W₁<small>(${d}, ${h})</small></span><span class="ar">➜</span><span class="b p">ReLU<small>(${n}, ${h})</small></span><span class="ar">@</span><span class="b bl">W₂<small>(${h}, ${k})</small></span><span class="ar">➜</span><span class="b o">logits<small>(${n}, ${k})</small></span></div>`;
      $(".vstep", el).innerHTML = `Parametre: lag 1 = ${d}·${h}+${h} = <b>${P1.toLocaleString("da")}</b>, lag 2 = ${h}·${k}+${k} = <b>${P2.toLocaleString("da")}</b> → i alt <b>${(P1 + P2).toLocaleString("da")}</b>. Bemærk: batchen n ændrer aldrig antallet af parametre.`;
    };
    draw();
  };

  // ================= BØRNE-LEGE (enhed 0) =================
  const kst = document.createElement("style");
  kst.textContent = `.pxg{display:inline-grid;gap:4px;margin:4px}.pxg b{width:42px;height:42px;border-radius:9px;cursor:pointer;display:grid;place-items:center;font-weight:900;font-size:18px;border:2px solid #e5e5e5;background:#fff;color:#c4c4c4;user-select:none}
  .pxg b.on{background:#2b2b2b;color:#fff;border-color:#2b2b2b}.pxg.num b{cursor:default}.emo{font-size:54px;line-height:1.1}.sayit{font-size:22px;font-weight:900;margin:6px 0}
  .vote{display:flex;align-items:center;gap:12px;margin:8px 0;flex-wrap:wrap}.vote .face{font-size:40px;width:56px;text-align:center}.vote input[type=range]{width:200px}
  .chipw{border:2px solid var(--line);border-bottom-width:4px;background:#fff;border-radius:14px;padding:8px 14px;font-weight:800;font-size:18px;color:var(--text)}.chipw:hover{background:#eef8ff;border-color:#1cb0f6}`;
  document.head.appendChild(kst);

  // --- Tegn et billede af tal ---
  V["pixel"] = el => {
    const N = 6, g = Array.from({ length: N }, () => Array(N).fill(0));
    const P = { "😀 Smiley": ["000000", "010010", "000000", "100001", "011110", "000000"], "❤️ Hjerte": ["010010", "111111", "111111", "011110", "001100", "000000"], "➕ Plus": ["001100", "001100", "111111", "111111", "001100", "001100"] };
    T(el, "Tegn! Klik på firkanterne 🖌️", `<div class="vrow ctl"></div><div class="vrow body" style="align-items:flex-start"></div><div class="vstep"></div>`);
    const ctl = $(".ctl", el);
    Object.entries(P).forEach(([n, rows]) => btn(ctl, n, () => { rows.forEach((r, i) => [...r].forEach((c, j) => g[i][j] = +c)); draw(); }));
    btn(ctl, "🧽 Ryd", () => { g.forEach(r => r.fill(0)); draw(); });
    const draw = () => {
      const cell = (i, j, num) => `<b class="${g[i][j] ? "on" : ""}" data-i="${i}" data-j="${j}">${num ? g[i][j] : ""}</b>`;
      const grid = num => `<div class="pxg ${num ? "num" : ""}" style="grid-template-columns:repeat(${N},42px)">${g.map((r, i) => r.map((_, j) => cell(i, j, num)).join("")).join("")}</div>`;
      $(".body", el).innerHTML = `<div><div class="vcap">Dit billede 🖼️</div>${grid(false)}</div><div class="vop">➜</div><div><div class="vcap">Det Bobo ser 🤖</div>${grid(true)}</div>`;
      [...el.querySelectorAll(".pxg:not(.num) b")].forEach(b => b.onclick = () => { g[+b.dataset.i][+b.dataset.j] ^= 1; draw(); });
      const ones = g.flat().reduce((a, b) => a + b, 0);
      $(".vstep", el).innerHTML = `⚫ sort = <b>1</b> &nbsp; ⚪ hvid = <b>0</b> &nbsp; — du har ${ones} sorte firkanter.`;
    };
    draw();
  };

  // --- Varmt og koldt ---
  V["varmt"] = el => {
    let secret = 1 + Math.floor(Math.random() * 20), tries = 0, guess = 10;
    T(el, "Gæt Bobos hemmelige tal (1 til 20) 🔥🧊", `<div class="vrow ctl"></div><div class="emo" style="text-align:center">🤔</div><div class="sayit" style="text-align:center"></div><div class="bars"></div>`);
    const ctl = $(".ctl", el), S = range(ctl, "Dit gæt", 1, 20, 1, 10, v => { guess = v; }, v => v);
    btn(ctl, "🎯 Gæt!", () => {
      tries++; const d = Math.abs(guess - secret);
      const [e, t] = d === 0 ? ["🎉", `DU FANDT DEN! Tallet var ${secret}. (${tries} gæt)`] : d <= 2 ? ["🔥", "Brændende varmt!"] : d <= 5 ? ["☀️", "Varmt!"] : d <= 9 ? ["❄️", "Koldt…"] : ["🧊", "Iskoldt!"];
      $(".emo", el).textContent = e; $(".sayit", el).textContent = t;
      $(".bars", el).innerHTML = `<div class="barrow"><span class="l" style="width:110px">Fejl (afstand)</span><div class="bar" style="width:${Math.max(2, d / 19 * 70)}%;background:${d <= 2 ? "#58cc02" : d <= 5 ? "#ff9600" : "#ff4b4b"}"></div><span class="v">${d}</span></div><div class="note">Jo <b>længere væk</b>, jo <b>større fejl</b>. Bobo vil have fejlen til at blive <b>0</b>!</div>`;
    });
    btn(ctl, "🔄 Nyt tal", () => { secret = 1 + Math.floor(Math.random() * 20); tries = 0; $(".emo", el).textContent = "🤔"; $(".sayit", el).textContent = "Jeg har valgt et nyt tal!"; $(".bars", el).innerHTML = ""; });
  };

  // --- Ned ad bakken ---
  V["bakke"] = el => {
    let x = -4, n = 0, trail = [-4], msg = "Tryk på en knap for at give bolden et skub ned ad bakken!";
    T(el, "Rul bolden ned i bunden ⛰️", `<div class="vrow ctl"></div><div class="cvw"></div><div class="sayit"></div>`);
    const C = cv($(".cvw", el), 520, 230), ctl = $(".ctl", el);
    const move = lr => { x = x - lr * 2 * x; n++; trail.push(x); if (trail.length > 25) trail.shift();
      msg = Math.abs(x) > 8 ? "💥 Av! Bolden fløj ud af dalen. For store skridt!" : Math.abs(x) < 0.12 ? `🎉 Bolden er nede i bunden efter ${n} skridt!` : `Skridt ${n}…`; draw(); };
    btn(ctl, "🐜 Lille skridt", () => move(0.1)); btn(ctl, "🐻 Lagom skridt", () => move(0.4)); btn(ctl, "🦖 Kæmpe skridt", () => move(1.1));
    btn(ctl, "🔄 Forfra", () => { x = -4; n = 0; trail = [-4]; msg = "Tryk på en knap for at give bolden et skub!"; draw(); });
    function draw() {
      const g = C.g; g.clearRect(0, 0, C.w, C.h);
      const X = v => C.w / 2 + v * 28, Y = v => C.h - 30 - Math.min(v * v, 70) * 2.4;
      g.fillStyle = "#e8fbd5"; g.beginPath(); g.moveTo(X(-9), C.h); for (let i = -9; i <= 9; i += 0.2) g.lineTo(X(i), Y(i)); g.lineTo(X(9), C.h); g.fill();
      g.strokeStyle = "#58cc02"; g.lineWidth = 5; g.beginPath(); for (let i = -9; i <= 9; i += 0.2) i > -9 ? g.lineTo(X(i), Y(i)) : g.moveTo(X(i), Y(i)); g.stroke();
      g.font = "26px sans-serif"; g.textAlign = "center"; g.fillText("🏁", X(0), Y(0) + 24);
      trail.slice(0, -1).forEach(t => { if (Math.abs(t) < 8.5) { g.fillStyle = "rgba(255,150,0,.35)"; g.beginPath(); g.arc(X(t), Y(t) - 6, 6, 0, 7); g.fill(); } });
      const out = Math.abs(x) > 8, bx = Math.max(-8.8, Math.min(8.8, x)); g.font = "38px sans-serif"; g.fillText(out ? "💥" : "⚽", X(bx), Y(bx) - 8); g.textAlign = "left";
      $(".sayit", el).textContent = msg;
    }
    draw();
  };

  // --- Skal vi på tur? (en neuron) ---
  V["tur"] = el => {
    const F = [["☀️", "Solen skinner", 3, 1], ["🌧️", "Det regner", -5, 0], ["🍦", "Der er is", 1, 1]];
    T(el, "Skal vi på tur? Bobos hjernecelle stemmer 🗳️", `<div class="rows"></div><div class="sayit" style="text-align:center"></div><div class="vstep"></div>`);
    const rows = $(".rows", el);
    F.forEach((f, i) => { const d = document.createElement("div"); d.className = "vote"; d.innerHTML = `<span class="face">${f[0]}</span><label style="min-width:150px"><input type="checkbox" ${f[3] ? "checked" : ""}> ${f[1]}</label><label>Hvor meget betyder det? 😠<input type="range" min="-5" max="5" step="1" value="${f[2]}">😍 <b>${f[2] > 0 ? "+" : ""}${f[2]}</b></label>`; rows.appendChild(d);
      const ck = $("input[type=checkbox]", d), rg = $("input[type=range]", d), b = $("b", d);
      const upd = () => { f[2] = +rg.value; f[3] = ck.checked ? 1 : 0; b.textContent = (f[2] > 0 ? "+" : "") + f[2]; draw(); }; ck.onchange = upd; rg.oninput = upd; });
    function draw() {
      const parts = F.filter(f => f[3]).map(f => f[0] + (f[2] > 0 ? "+" : "") + f[2]), sum = F.reduce((a, f) => a + f[3] * f[2], 0);
      $(".sayit", el).innerHTML = sum > 0 ? "🎉 JA! Vi tager på tur!" : "🏠 Nej, vi bliver hjemme.";
      $(".vstep", el).innerHTML = `Stemmerne lægges sammen: ${parts.length ? parts.join(" &nbsp; ") : "ingen stemmer"} = <b>${sum}</b>. ${sum > 0 ? "Over 0 betyder JA." : "0 eller under betyder NEJ."}`;
    }
    draw();
  };

  // --- Bobo fortæller en historie (næste-ord-gæt) ---
  V["robotord"] = el => {
    const M = { "": [["Katten", 3], ["Hunden", 3], ["Robotten", 2]], Katten: [["sover", 3], ["spiser", 2], ["danser", 1]], Hunden: [["løber", 3], ["spiser", 2], ["synger", 1]], Robotten: [["danser", 3], ["lærer", 3], ["spiser", 1]], sover: [["i sengen", 3], ["på sofaen", 2]], spiser: [["en pizza", 3], ["en is", 3]], danser: [["på månen", 2], ["hele natten", 3]], løber: [["hurtigt", 3], ["i skoven", 2]], synger: [["højt", 3], ["en sang", 2]], lærer: [["nye ting", 3], ["at tælle", 2]] };
    let words = [];
    T(el, "Lav en historie med Bobo 📖", `<div class="sayit" style="min-height:44px"></div><div class="vrow opts"></div><div class="bars"></div><div class="vrow ctl"></div>`);
    const ctl = $(".ctl", el);
    btn(ctl, "🎲 Lad Bobo vælge", () => { const o = M[words[words.length - 1] || ""]; if (!o) return; const t = o.reduce((a, b) => a + b[1], 0); let r = Math.random() * t; for (const [w, k] of o) { r -= k; if (r <= 0) { words.push(w); break; } } draw(); });
    btn(ctl, "🔄 Ny historie", () => { words = []; draw(); });
    function draw() {
      const last = words[words.length - 1] || "", o = M[last];
      $(".sayit", el).textContent = words.length ? words.join(" ") + (o ? " …" : ".") : "Hvem skal historien handle om?";
      $(".opts", el).innerHTML = o ? o.map(([w]) => `<button class="chipw">${w}</button>`).join("") : "<b>🎉 Historien er slut! Tryk Ny historie.</b>";
      const t = o ? o.reduce((a, b) => a + b[1], 0) : 0;
      $(".bars", el).innerHTML = o ? `<div class="note">Bobos gæt på næste ord:</div>` + o.map(([w, k]) => `<div class="barrow"><span class="l" style="width:110px">${w}</span><div class="bar" style="width:${k / t * 70}%;background:#ce82ff"></div><span class="v">${Math.round(100 * k / t)}%</span></div>`).join("") : "";
      [...el.querySelectorAll(".chipw")].forEach(b => b.onclick = () => { words.push(b.textContent); draw(); });
    }
    draw();
  };
})();
