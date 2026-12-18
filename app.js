// Dyb Læring fra bunden — appen. Ingen build, ingen afhængigheder (bortset fra Pyodide til Python i browseren).
(function () {
  const U = window.UNITS || [], RAW = window.LESSONS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem("dlc:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("dlc:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- kursusstruktur: sti = lektioner → enhedstest → projekt ----------
  const PATH = [];
  let lessonNo = 0;
  U.forEach(u => {
    const ls = RAW.filter(l => l.unit === u.n);
    ls.filter(l => l.kind !== "project").forEach(l => PATH.push({ id: l.id, type: "lesson", unit: u.n, ref: l, num: u.n ? ++lessonNo : 0 }));
    const qs = [].concat(...ls.filter(l => l.kind !== "project").map(l => (l.quiz || []).map(q => Object.assign({}, q))));
    if (qs.length >= 4) PATH.push({ id: "test-" + u.n, type: "test", unit: u.n, qs, ref: { id: "test-" + u.n, title: "Enhedstest", minutes: 8, tasks: [] } });
    ls.filter(l => l.kind === "project").forEach(l => PATH.push({ id: l.id, type: "project", unit: u.n, ref: l }));
  });
  const nodeById = id => PATH.find(n => n.id === id);

  // ---------- fremskridt, XP, streak, badges ----------
  const taskKey = (l, i) => l.id + ":" + i;
  const taskDone = (l, i) => store.get("done:" + taskKey(l, i), false);
  const nodeDone = n => store.get("lesson:" + n.id, false);
  const getXP = () => store.get("xp", 0);
  const level = xp => Math.floor(xp / 250) + 1;
  const today = () => new Date().toISOString().slice(0, 10);
  const dayDiff = (a, b) => Math.round((new Date(a) - new Date(b)) / 864e5);
  function streakInfo() {
    const s = store.get("streak", { last: null, count: 0 });
    if (!s.last) return { count: 0, active: false };
    const d = dayDiff(today(), s.last);
    return d <= 1 ? { count: s.count, active: d === 0 } : { count: 0, active: false };
  }
  function bumpStreak() {
    const s = store.get("streak", { last: null, count: 0 }), t = today();
    if (s.last === t) return s.count;
    const c = s.last && dayDiff(t, s.last) === 1 ? s.count + 1 : 1;
    store.set("streak", { last: t, count: c }); return c;
  }
  function addXP(n) { if (n > 0) store.set("xp", getXP() + n); }
  const BADGES = [
    { id: "first", e: "🌱", t: "Første skridt", d: "Gennemfør din første lektion", ok: () => PATH.some(n => n.type === "lesson" && nodeDone(n)) },
    { id: "streak", e: "🔥", t: "På stime", d: "3 dage i træk", ok: () => (store.get("streak", { count: 0 }).count || 0) >= 3 && streakInfo().count >= 3 },
    { id: "xp100", e: "⚡", t: "100 XP", d: "Optjen 100 XP", ok: () => getXP() >= 100 },
    { id: "xp1000", e: "💎", t: "1000 XP", d: "Optjen 1000 XP", ok: () => getXP() >= 1000 },
    { id: "perfect", e: "🎯", t: "Perfekt!", d: "En lektion uden fejl", ok: () => store.get("perfect", false) },
    { id: "unit", e: "🏅", t: "Enhed klaret", d: "Alle lektioner i en enhed", ok: () => U.some(u => PATH.filter(n => n.unit === u.n && n.type === "lesson").every(nodeDone)) },
    { id: "project", e: "🛠️", t: "Bygger", d: "Fuldfør et projekt", ok: () => PATH.some(n => n.type === "project" && nodeDone(n)) },
    { id: "backprop", e: "🧠", t: "Backprop-mester", d: "Klar backpropagation 2", ok: () => store.get("lesson:backprop2", false) },
  ];
  function checkBadges() {
    const have = store.get("badges", []), nw = [];
    BADGES.forEach(b => { if (!have.includes(b.id) && b.ok()) { have.push(b.id); nw.push(b); } });
    if (nw.length) { store.set("badges", have); toast("🏆 Ny præstation: " + nw.map(b => b.e + " " + b.t).join(", ")); }
  }
  let toastT;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 3800); }

  // ---------- sukker i lektionstekst: <say> <tip> <warn> <info> <flow> <viz x/> ----------
  function sugar(h) {
    h = h.replace(/<say>([\s\S]*?)<\/say>/g, '<div class="talk"><div class="face">🤖</div><div class="bubble">$1</div></div>');
    h = h.replace(/<tip>([\s\S]*?)<\/tip>/g, '<div class="callout idea">$1</div>');
    h = h.replace(/<warn>([\s\S]*?)<\/warn>/g, '<div class="callout warn">$1</div>');
    h = h.replace(/<info>([\s\S]*?)<\/info>/g, '<div class="callout">$1</div>');
    h = h.replace(/<flow>([\s\S]*?)<\/flow>/g, (m, t) => {
      const parts = t.trim().split(/\s+(=>|<=)\s+/); let out = '<div class="flow">';
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === "=>") out += '<span class="ar">➜</span>';
        else if (parts[i] === "<=") out += '<span class="ar back">⬅</span>';
        else { const m2 = parts[i].match(/^([\s\S]*?)(?:\{(\w+)\})?$/); const [a, b] = m2[1].split("|"); out += `<span class="b ${m2[2] || ""}">${a}${b ? `<small>${b}</small>` : ""}</span>`; }
      }
      return out + "</div>";
    });
    h = h.replace(/<viz ([\w-]+)\s*\/?>/g, '<div class="viz" data-viz="$1"></div>');
    return h;
  }
  function mountViz(root) {
    $$(".viz[data-viz]", root).forEach(el => {
      const f = (window.VIZ || {})[el.dataset.viz];
      try { f ? f(el) : (el.textContent = "(visualisering mangler: " + el.dataset.viz + ")"); } catch (e) { el.textContent = "Visualiseringen kunne ikke indlæses: " + e.message; }
    });
  }

  // ---------- Python-arbejder (hentes først når en kodeopgave åbnes) ----------
  let worker = null, ready = false, pending = null, nextId = 1, readyWaiters = [];
  function setStatus(t) { const s = $("#status"); s.textContent = t; s.style.display = t ? "block" : "none"; }
  function startWorker() {
    ready = false; setStatus("Henter Python… (første gang ca. 10 sek.)");
    worker = new Worker("worker.js");
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === "ready") { ready = true; setStatus(""); readyWaiters.splice(0).forEach(f => f()); }
      else if (m.type === "fatal") setStatus("Kunne ikke hente Python: " + m.error + " (kræver internet første gang)");
      else if (m.type === "result" && pending && pending.id === m.id) { clearTimeout(pending.timer); const p = pending; pending = null; p.resolve(m); }
    };
  }
  const ensureWorker = () => { if (!worker) startWorker(); };
  const whenReady = () => ready ? Promise.resolve() : new Promise(r => { ensureWorker(); readyWaiters.push(r); });
  async function runPython(code, test, setup, timeoutMs = 90000) {
    await whenReady();
    if (pending) return { res: { ok: false, err: "En anden kørsel er i gang.", plots: [] }, out: "" };
    return new Promise((resolve) => {
      const id = nextId++;
      const timer = setTimeout(() => stopRun("Stoppet: koden kørte længere end " + timeoutMs / 1000 + " sek. (uendelig løkke?)."), timeoutMs);
      pending = { id, resolve, timer };
      worker.postMessage({ id, code, test, setup });
    });
  }
  function stopRun(msg) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const p = pending; pending = null;
    worker.terminate(); startWorker();
    p.resolve({ out: "", res: { ok: false, err: msg || "Stoppet.", plots: [] } });
  }

  // ---------- plots fra Python ----------
  const CLS = ["#1cb0f6", "#ff9600", "#58cc02", "#ce82ff", "#ff4b4b"];
  function drawPlot(cv, p) {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#777"; g.font = "bold 12px sans-serif"; g.fillText(p.title || "", 10, 16);
    const top = 24;
    if (p.kind === "image") {
      const d = p.data, H = d.length, W = d[0].length, flat = [].concat(...d), mn = Math.min(...flat), mx = Math.max(...flat);
      const s = Math.min((w - 20) / W, (h - top - 8) / H), ox = (w - s * W) / 2;
      for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) {
        const t = mx === mn ? 0.5 : (d[i][j] - mn) / (mx - mn), c = Math.round(255 * t);
        g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(ox + j * s, top + i * s, s + 0.5, s + 0.5);
      }
    } else if (p.kind === "boundary") {
      const n = p.grid.length, s = Math.min(w - 20, h - top - 8), ox = (w - s) / 2, cs = s / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.globalAlpha = 0.28; g.fillStyle = CLS[p.grid[i][j] % 5]; g.fillRect(ox + j * cs, top + (n - 1 - i) * cs, cs + 0.5, cs + 0.5); }
      g.globalAlpha = 1;
      p.pts.forEach((q, k) => {
        const x = ox + (q[0] - p.lo[0]) / (p.hi[0] - p.lo[0]) * s, y = top + (1 - (q[1] - p.lo[1]) / (p.hi[1] - p.lo[1])) * s;
        g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fillStyle = CLS[p.y[k] % 5]; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1; g.stroke();
      });
    } else {
      const v = p.values, mn = Math.min(...v), mx = Math.max(...v), pad = 36, x0 = pad, y0 = top, W = w - pad - 12, H = h - top - 26;
      g.strokeStyle = "#e5e5e5"; g.lineWidth = 2; g.strokeRect(x0, y0, W, H);
      g.fillStyle = "#999"; g.font = "11px sans-serif"; g.fillText(mx.toPrecision(3), 2, y0 + 8); g.fillText(mn.toPrecision(3), 2, y0 + H);
      g.fillText("0", x0, h - 8); g.fillText(String(v.length - 1), w - 36, h - 8);
      g.strokeStyle = "#1cb0f6"; g.lineWidth = 3; g.lineJoin = "round"; g.beginPath();
      v.forEach((y, i) => { const X = x0 + W * (v.length === 1 ? 0 : i / (v.length - 1)), Y = y0 + H * (1 - (mx === mn ? 0.5 : (y - mn) / (mx - mn))); i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
      g.stroke();
    }
  }

  // ---------- konfetti ----------
  function confetti() {
    const cv = document.createElement("canvas"); cv.id = "confetti"; document.body.appendChild(cv);
    const w = cv.width = innerWidth, h = cv.height = innerHeight, g = cv.getContext("2d");
    const ps = Array.from({ length: 150 }, () => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.5, vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 5, r: 4 + Math.random() * 6, c: CLS.concat(["#ffc800"])[Math.floor(Math.random() * 6)], a: Math.random() * 6 }));
    let t = 0;
    (function f() {
      g.clearRect(0, 0, w, h);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += .15; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 3, p.r, p.r / 1.6); g.restore(); });
      if (++t < 170) requestAnimationFrame(f); else cv.remove();
    })();
  }

  // ---------- forside ----------
  function topbar() {
    const s = streakInfo(), xp = getXP();
    return `<div id="top"><div class="in"><a class="logo" href="#/">🧠<span>Dyb Læring<small>fra bunden — på dansk</small></span></a><span class="spacer"></span>
      <span class="pill fire ${s.count ? "" : "off"}" title="Dage i træk">🔥 ${s.count}</span><span class="pill xp" title="Erfaringspoint">⚡ ${xp}</span><span class="pill lvl" title="Niveau">⭐ Niv. ${level(xp)}</span></div></div>`;
  }
  function nodeIcon(n) { return n.type === "project" ? "🏆" : n.type === "test" ? "⭐" : "📘"; }
  function nodeProgress(n) {
    if (nodeDone(n)) return { st: "done", p: 100 };
    const ts = n.ref.tasks || [], d = ts.filter((_, i) => taskDone(n.ref, i)).length;
    return d > 0 ? { st: "half", p: Math.round(100 * d / ts.length) } : { st: "", p: 0 };
  }
  function renderHome() {
    document.body.style.overflow = ""; P = null;
    const cur = PATH.find(n => !nodeDone(n)) || PATH[PATH.length - 1];
    const total = PATH.length, done = PATH.filter(nodeDone).length, pct = Math.round(100 * done / total);
    let units = "";
    U.forEach(u => {
      const ns = PATH.filter(n => n.unit === u.n); if (!ns.length) return;
      const ud = ns.filter(nodeDone).length;
      units += `<section class="unit" style="--c:${u.color}"><div class="unit-banner" style="background:${u.color};border-color:${u.dark}"><span class="ue">${u.emoji}</span><div><h2>${u.n ? "Enhed " + u.n + ": " : ""}${u.title}</h2><p>${u.blurb}</p></div><span class="uprog">${ud}/${ns.length}</span></div><div class="nodes">`;
      ns.forEach((n, i) => {
        const pr = nodeProgress(n), isCur = n === cur, cls = ["s1", "s2", "s3", "s4", "s1", "s5", "s6", "s7"][i % 8];
        const label = n.type === "lesson" ? (n.num ? `${n.num}. ` : "") + n.ref.title : n.type === "test" ? (n.unit ? "Enhedstest" : "Mini-quiz ⭐") : "Projekt: " + n.ref.title;
        const nt = (n.ref.tasks || []).length;
        const sub = n.type === "test" ? "Quiz på hele enheden" : n.type === "project" ? (n.unit ? "Byg noget rigtigt" : "Lav det selv!") : `ca. ${n.ref.minutes} min` + (nt ? ` · ${nt} opgaver` : " · leg og lær");
        const icon = pr.st === "done" ? (n.type === "project" ? "🏆" : "✓") : nodeIcon(n);
        units += `<a class="node ${n.type} ${pr.st} ${isCur ? "cur" : ""} ${cls}" href="#/${n.id}" style="--c:${u.color};--p:${pr.p}%">${isCur ? '<span class="start">START</span>' : ""}<div class="circle" style="${pr.st === "done" ? "" : ""}"><span>${icon}</span></div><div class="label">${label}</div><div class="sub">${sub}</div></a>`;
      });
      units += `</div></section>`;
    });
    const have = store.get("badges", []);
    const badges = BADGES.map(b => `<div class="badge ${have.includes(b.id) ? "on" : ""}" title="${b.d}"><b>${b.e}</b>${b.t}</div>`).join("");
    const s = streakInfo();
    $("#app").innerHTML = topbar() + `<div class="home"><main class="path">
      <div class="hero"><div class="mascot">🤖</div><h1>Lær hvordan robotter lærer! 🎈</h1><p>Sammen med robotten <b>Bobo</b> lærer du alt om kunstig intelligens — med spil, tegninger og sjove ting. <b>Ingen kode i starten!</b></p>
      <a class="btn" href="#/${cur.id}">${done ? "Fortsæt eventyret" : "Start eventyret"} →</a></div>${units}</main>
      <aside class="side">
        <div class="card" style="display:flex;gap:16px;align-items:center"><div class="ring" style="--p:${pct}"><i>${pct}%</i></div><div><h3 style="margin:0 0 4px">Dit fremskridt</h3><div style="color:var(--dim);font-weight:700;font-size:14px">${done} af ${total} trin klaret<br>${s.count ? "🔥 " + s.count + " dage i træk" + (s.active ? "" : " — øv i dag!") : "Start en stime i dag!"}</div></div></div>
        <div class="card"><h3>Præstationer</h3><div class="badges">${badges}</div></div>
        <div class="card sidelinks"><a href="#/playground">🧪 Legeplads (fri kodning)</a><button id="export">⬇️ Eksportér min kode</button><button id="reset">♻️ Nulstil fremskridt</button><a href="https://github.com/H1ghlyDev/deep-learning-from-scratch" target="_blank" rel="noopener">⭐ Kildekode på GitHub</a></div>
      </aside></div>`;
    $("#export").onclick = exportCode;
    $("#reset").onclick = () => { if (confirm("Slet ALT gemt kode og fremskridt på denne enhed?")) { Object.keys(localStorage).filter(k => k.startsWith("dlc:")).forEach(k => localStorage.removeItem(k)); renderHome(); } };
    window.scrollTo(0, 0);
    const c = $(".node.cur"); if (c && location.hash === "#/") setTimeout(() => c.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
  }
  function exportCode() {
    let s = "# Mine løsninger — Dyb Læring fra bunden\n\n";
    RAW.forEach(l => (l.tasks || []).forEach((t, i) => {
      if (taskDone(l, i) && !t.manual) s += `\n# ${"=".repeat(60)}\n# ${l.title} — Opgave ${i + 1}: ${t.title}\n# ${"=".repeat(60)}\n${store.get("code:" + taskKey(l, i), "")}\n`;
    }));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/plain" })); a.download = "mine_deep_learning_loesninger.py"; a.click();
  }

  // ---------- lektionsafspiller ----------
  let P = null;
  function buildSteps(n) {
    const l = n.ref, st = [];
    if (n.type === "test") {
      st.push({ t: "card", html: `<say>Tid til <b>enhedstest</b>! ${Math.min(10, n.qs.length)} spørgsmål fra hele enheden. Svar du forkert, kommer spørgsmålet igen til sidst — præcis som i Duolingo.</say>` });
      shuffle(n.qs).slice(0, 10).forEach(q => st.push(Object.assign({ t: q.type || "mcq" }, q)));
      return st;
    }
    (l.cards || []).forEach(c => st.push(typeof c === "string" ? { t: "card", html: c } : Object.assign({ t: c.type || "mcq" }, c)));
    (l.tasks || []).forEach((t, i) => st.push({ t: t.manual ? "manual" : "code", task: t, i }));
    (l.quiz || []).forEach(q => st.push(Object.assign({ t: "mcq" }, q)));
    return st;
  }
  function openPlayer(id) {
    let n = nodeById(id);
    if (id === "playground") n = { id, type: "lesson", unit: 1, ref: { id: "playground", title: "Legeplads", tasks: [{ title: "Fri kodning", prompt: "<p>Skriv hvad som helst i Python/NumPy. Brug <code>print(...)</code>, <code>plot(liste, 'titel')</code>, <code>show_image(2d_array, 'titel')</code> og <code>show_boundary(X, y, forudsig_funktion, 'titel')</code>.</p>", starter: "import numpy as np\n\nx = np.arange(10)\nprint(x ** 2)\nplot(x ** 2, 'kvadrater')\n", solution: "", test: "" }] } };
    if (!n) return renderHome();
    const steps = id === "playground" ? [{ t: "code", task: n.ref.tasks[0], i: 0 }] : buildSteps(n);
    P = { n, l: n.ref, unit: U.find(u => u.n === n.unit) || U[0], steps, total: steps.length, idx: 0, done: 0, first: 0, asked: 0, xp: 0, replay: nodeDone(n) && id !== "playground", play: id === "playground" };
    $("#app").innerHTML = `<div class="player ${P.unit.n === 0 ? "kid" : ""}" style="--c:${P.unit.color}"><div class="ptop"><button class="x" title="Luk">✕</button><div class="pbar"><i></i></div></div><div class="pscroll"><div class="pcontent"></div></div><div class="pbottom"><div class="in"><div class="msg"></div><div class="btns"></div></div></div></div>`;
    document.body.style.overflow = "hidden";
    $(".x").onclick = () => { if (P.done === 0 || P.play || confirm("Afslut lektionen? Du mister fremskridtet i denne lektion (løste opgaver gemmes).")) location.hash = "#/"; };
    if (steps.some(s => s.t === "code")) ensureWorker();
    show();
  }
  function setBottom(o) {
    const b = $(".pbottom"); b.className = "pbottom " + (o.mode || "");
    $(".msg", b).innerHTML = o.msg || "";
    const bt = $(".btns", b); bt.innerHTML = "";
    (o.btns || []).forEach(x => { const e = document.createElement("button"); e.className = "btn " + (x.cls || ""); e.innerHTML = x.label; e.disabled = !!x.disabled; e.onclick = x.fn; if (x.id) e.id = x.id; bt.appendChild(e); });
    const left = $(".msg", b); left.style.display = o.msg ? "" : "block";
  }
  function progress() { $(".pbar i").style.width = Math.round(100 * P.done / P.total) + "%"; }
  const kick = () => `<div class="kicker">${P.n.type === "test" ? (P.n.unit ? "Enhedstest · Enhed " + P.n.unit : "Mini-quiz") : (P.n.type === "project" ? "Projekt" : P.play ? "Legeplads" : P.n.num ? "Lektion " + P.n.num : "Start her") + " · " + esc(P.l.title)}</div>`;
  function advance() { P.idx++; show(); }
  function requeue(s) { P.steps.push(Object.assign({}, s, { retry: true })); P.total++; }
  function award(n, label) {
    if (P.replay || P.play) return "";
    P.xp += n; return `<span class="xpgain">+${n} XP</span>`;
  }

  function show() {
    progress();
    const s = P.steps[P.idx]; if (!s) return finish();
    const c = $(".pcontent"); c.innerHTML = ""; $(".pscroll").scrollTop = 0;
    if (s.t === "card") {
      c.innerHTML = kick() + sugar(s.html); mountViz(c);
      setBottom({ btns: [{ label: "Fortsæt", cls: "primary", fn: () => { P.done++; advance(); } }] });
    } else if (s.t === "mcq") showMcq(s, c);
    else if (s.t === "order") showOrder(s, c);
    else if (s.t === "manual") showManual(s, c);
    else if (s.t === "code") showCode(s, c);
  }
  function feedback(s, right, extra) {
    const why = s.why ? sugar(s.why) : "";
    if (right) {
      const x = s.retry ? "" : award(10);
      setBottom({ mode: "ok", msg: `<b>${["Rigtigt!", "Flot!", "Præcis!", "Godt klaret!"][Math.floor(Math.random() * 4)]} ${x}</b><div>${why}</div>`, btns: [{ label: "Fortsæt", fn: () => { P.done++; advance(); } }] });
    } else {
      setBottom({ mode: "bad", msg: `<b>Ikke helt…</b><div>${extra || ""} ${why}</div>`, btns: [{ label: "Fortsæt", fn: () => { requeue(s); P.done++; advance(); } }] });
    }
  }
  function showMcq(s, c) {
    const opts = shuffle(s.options.map((o, j) => ({ o, ok: j === s.answer })));
    c.innerHTML = kick() + `<div class="q">${sugar(s.q)}</div><div class="opts">${opts.map((x, j) => `<button class="opt" data-j="${j}"><span class="k">${j + 1}</span><span>${x.o}</span></button>`).join("")}</div>`;
    let sel = null;
    const btns = $$(".opt", c);
    const pick = j => { sel = j; btns.forEach((b, k) => b.classList.toggle("sel", k === j)); $("#chk").disabled = false; };
    btns.forEach((b, j) => b.onclick = () => pick(j));
    P.keyPick = pick; P.nopt = btns.length;
    setBottom({ btns: [{ label: "Tjek", cls: "primary", disabled: true, id: "chk", fn: () => {
      const right = opts[sel].ok;
      btns.forEach((b, k) => { b.disabled = true; b.classList.remove("sel"); if (opts[k].ok) b.classList.add("right"); else if (k === sel) b.classList.add("wrong"); });
      if (!s.retry) { P.asked++; if (right) P.first++; }
      feedback(s, right, right ? "" : "Det rigtige svar er markeret med grønt.");
    } }] });
  }
  function showOrder(s, c) {
    const items = s.items.map((t, i) => ({ t, i }));
    c.innerHTML = kick() + `<div class="q">${sugar(s.q)}</div><div class="answerline"></div><div class="chips"></div>`;
    let chosen = [];
    const al = $(".answerline", c), pool = $(".chips", c);
    const order = shuffle(items);
    const draw = () => {
      al.innerHTML = ""; pool.innerHTML = "";
      chosen.forEach(x => { const b = document.createElement("button"); b.className = "chip"; b.textContent = x.t; b.onclick = () => { chosen = chosen.filter(y => y !== x); draw(); }; al.appendChild(b); });
      order.filter(x => !chosen.includes(x)).forEach(x => { const b = document.createElement("button"); b.className = "chip"; b.textContent = x.t; b.onclick = () => { chosen.push(x); draw(); }; pool.appendChild(b); });
      const chk = $("#chk"); if (chk) chk.disabled = chosen.length !== items.length;
    };
    setBottom({ btns: [{ label: "Tjek", cls: "primary", disabled: true, id: "chk", fn: () => {
      const right = chosen.every((x, k) => x.i === k);
      $$(".chip", c).forEach(b => b.disabled = true);
      if (!s.retry) { P.asked++; if (right) P.first++; }
      feedback(s, right, right ? "" : "Rigtig rækkefølge: " + s.items.join(" → ") + ".");
    } }] });
    draw();
  }
  function showManual(s, c) {
    const { task: t, i } = s;
    c.innerHTML = kick() + `<div class="task"><h2>${esc(t.title)}</h2><div class="prompt">${sugar(t.prompt)}</div>${t.starter ? `<pre><code>${esc(t.starter)}</code></pre>` : ""}</div>`;
    mountViz(c);
    const go = () => { store.set("done:" + taskKey(P.l, i), true); P.done++; const x = award(10); advance(); if (x) toast("+10 XP"); };
    const btns = [];
    if (t.starter) btns.push({ label: "📋 Kopiér kode", cls: "ghost", fn: () => { navigator.clipboard.writeText(t.starter); toast("Koden er kopieret"); } });
    btns.push({ label: t.starter ? "Jeg har kørt den og forstået den" : "Færdig", cls: "primary", fn: go });
    setBottom({ btns });
  }
  function showCode(s, c) {
    const { task: t, i } = s, l = P.l; P.hinted = false;
    const setup = t.setup ? `<details><summary>Hjælpekode til opgaven (er allerede indlæst — du skal ikke skrive den)</summary><pre><code>${esc(t.setup)}</code></pre></details>` : "";
    c.innerHTML = kick() + `<div class="task"><h2>${P.play ? "Legeplads" : "Opgave " + (i + 1) + ": " + esc(t.title)}</h2><div class="prompt">${sugar(t.prompt)}</div>${setup}
      <textarea class="code" spellcheck="false"></textarea>
      <div class="row"><button class="btn small blue hintb">💡 Hint</button>${t.solution ? '<button class="btn small solb">Vis løsning</button>' : ""}<button class="btn small ghost resetb">Nulstil kode</button></div>
      <div class="hint callout idea">${t.hint || "Læs lektionen igen og prøv en mindre version først."}</div>
      <div class="sol"><pre><code>${esc(t.solution || "")}</code></pre></div><div class="plots"></div><div class="out"></div><div class="res"></div></div>`;
    const ta = $("textarea", c), out = $(".out", c), res = $(".res", c), plots = $(".plots", c);
    ta.value = store.get("code:" + taskKey(l, i), t.starter);
    const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(Math.max(170, ta.scrollHeight + 4), 520) + "px"; };
    fit();
    ta.addEventListener("input", () => { store.set("code:" + taskKey(l, i), ta.value); fit(); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") { e.preventDefault(); const p = ta.selectionStart; ta.setRangeText("    ", p, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
    });
    $(".hintb", c).onclick = () => { P.hinted = true; const h = $(".hint", c); h.style.display = h.style.display === "block" ? "none" : "block"; };
    const sb = $(".solb", c); if (sb) sb.onclick = () => { const h = $(".sol", c); h.style.display = h.style.display === "block" ? "none" : "block"; };
    $(".resetb", c).onclick = () => { if (confirm("Nulstil koden til startkoden?")) { ta.value = t.starter; store.set("code:" + taskKey(l, i), t.starter); fit(); } };
    let busy = false, passed = false;
    const label = P.play ? "▶ Kør" : "Tjek";
    const setIdle = () => setBottom({ btns: [{ label: "Spring over", cls: "ghost", fn: () => { P.done++; advance(); } }, { label, cls: "primary", id: "chk", fn: run }] });
    async function run() {
      if (busy || passed) return; busy = true;
      setBottom({ btns: [{ label: "Kører…", cls: "primary", disabled: true }, { label: "■ Stop", cls: "red small", fn: () => stopRun("Stoppet af dig.") }] });
      out.textContent = ""; res.textContent = ""; plots.innerHTML = "";
      const r = await runPython(ta.value, t.test, t.setup);
      busy = false;
      out.textContent = r.out || "";
      if (r.res.err) { const e = document.createElement("div"); e.className = "err"; e.textContent = r.res.err; out.appendChild(e); }
      (r.res.plots || []).forEach(p => { const cv = document.createElement("canvas"); cv.className = "plot" + (p.kind === "line" ? "" : " sq"); plots.appendChild(cv); drawPlot(cv, p); });
      if (r.res.ok) {
        passed = true;
        if (P.play) { res.className = "res ok"; res.textContent = "✓ Kørt"; passed = false; return setIdle(); }
        const first = !taskDone(l, i); store.set("done:" + taskKey(l, i), true);
        if (!s.retry) { P.asked++; if (!P.hinted) P.first++; }
        const x = first ? award(20) : "";
        setBottom({ mode: "ok", msg: `<b>Alle tjek bestået! ${x}</b><div>Flot arbejde — din kode virker.</div>`, btns: [{ label: "Fortsæt", fn: () => { P.done++; advance(); } }] });
      } else { res.className = "res bad"; res.textContent = P.play ? "" : "✗ Ikke endnu — læs beskeden ovenfor og prøv igen."; setIdle(); }
    }
    setIdle();
  }
  function finish() {
    $(".pbar i").style.width = "100%";
    const n = P.n, first = !P.replay && !P.play;
    let bonus = 0;
    if (first) { bonus = n.type === "project" ? 100 : n.type === "test" ? 50 : 30; P.xp += bonus; addXP(P.xp); store.set("lesson:" + n.id, true); }
    const sc = bumpStreak();
    const acc = P.asked ? Math.round(100 * P.first / P.asked) : 100;
    if (acc === 100 && P.asked >= 2 && first) store.set("perfect", true);
    checkBadges();
    const next = PATH[PATH.findIndex(x => x.id === n.id) + 1];
    const title = n.type === "project" ? "Projekt klaret!" : n.type === "test" ? "Enhedstest klaret!" : "Lektion klaret!";
    $(".pcontent").innerHTML = `<div class="finish"><div class="big">${n.type === "project" ? "🏆" : "🎉"}</div><h1>${title}</h1><p style="color:var(--dim);font-weight:700">${esc(P.l.title)}${P.replay ? " — repetition (ingen XP)" : ""}</p>
      <div class="stats"><div class="stat xp"><div class="h">XP i alt</div><div class="v">⚡ ${P.xp}</div></div><div class="stat ac"><div class="h">Nøjagtighed</div><div class="v">🎯 ${acc}%</div></div><div class="stat st"><div class="h">Dage i træk</div><div class="v">🔥 ${sc}</div></div></div>
      ${n.type === "project" ? (n.unit ? `<div class="callout idea">Du har bygget noget rigtigt. Kopiér din kode med <b>Eksportér min kode</b> på forsiden og læg den på GitHub!</div>` : `<div class="callout idea">🌟 Du er nu Bobos træner! Du ved, hvordan robotter lærer. Klar til at lære at <b>skrive kode</b> i næste enhed?</div>`) : ""}</div>`;
    setBottom({ btns: [{ label: "Tilbage til stien", cls: "ghost", fn: () => location.hash = "#/" }, { label: next ? "Næste: " + (next.type === "test" ? "Enhedstest" : next.ref.title) : "Færdig", cls: "primary", fn: () => location.hash = next ? "#/" + next.id : "#/" }] });
    confetti();
  }

  document.addEventListener("keydown", (e) => {
    if (!P || e.target.tagName === "TEXTAREA") return;
    if (/^[1-9]$/.test(e.key) && P.keyPick && +e.key <= P.nopt && !$(".opt:disabled")) P.keyPick(+e.key - 1);
    if (e.key === "Enter") { const b = $(".pbottom .btn.primary:not(:disabled), .pbottom.ok .btn, .pbottom.bad .btn"); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  });

  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    P = null;
    if (!h) return renderHome();
    if (h === "playground" || nodeById(h)) return openPlayer(h);
    renderHome();
  }
  window.addEventListener("hashchange", route);
  route();
})();
