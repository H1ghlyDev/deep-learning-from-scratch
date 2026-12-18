// Deep Learning from scratch — app logic. No build step, no dependencies.
(function () {
  const L = window.LESSONS || [];
  L.forEach((l, i) => { l.num = i + 1; });
  const $ = (s, r = document) => r.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem("dlc:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("dlc:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  // ---------- Python worker ----------
  let worker = null, ready = false, pending = null, nextId = 1, readyWaiters = [];
  function setStatus(t) { $("#status").textContent = t; $("#status").style.display = t ? "block" : "none"; }
  function startWorker() {
    ready = false;
    setStatus("Loading Python… (first time ~10 s)");
    worker = new Worker("worker.js");
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === "ready") { ready = true; setStatus(""); readyWaiters.splice(0).forEach(f => f()); }
      else if (m.type === "fatal") setStatus("Could not load Python: " + m.error + " (internet needed for first load)");
      else if (m.type === "result" && pending && pending.id === m.id) { clearTimeout(pending.timer); const p = pending; pending = null; p.resolve(m); }
    };
  }
  function whenReady() { return ready ? Promise.resolve() : new Promise(r => readyWaiters.push(r)); }
  async function runPython(code, test, setup, timeoutMs = 90000) {
    await whenReady();
    if (pending) return { res: { ok: false, err: "Another run is in progress.", plots: [] }, out: "" };
    return new Promise((resolve) => {
      const id = nextId++;
      const timer = setTimeout(() => { stopRun("Stopped: it ran longer than " + timeoutMs / 1000 + " s (infinite loop?)."); }, timeoutMs);
      pending = { id, resolve, timer };
      worker.postMessage({ id, code, test, setup });
    });
  }
  function stopRun(msg) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const p = pending; pending = null;
    worker.terminate();
    startWorker();
    p.resolve({ out: "", res: { ok: false, err: msg || "Stopped.", plots: [] } });
  }

  // ---------- progress ----------
  const taskKey = (l, i) => l.id + ":" + i;
  const taskDone = (l, i) => store.get("done:" + taskKey(l, i), false);
  const quizDone = (l, i) => store.get("quiz:" + l.id + ":" + i, null);
  function lessonProgress(l) {
    const n = l.tasks.length, d = l.tasks.filter((_, i) => taskDone(l, i)).length;
    return { n, d };
  }
  function renderNav(curId) {
    let html = "", lastPart = null, total = 0, done = 0;
    L.forEach((l) => {
      if (l.part !== lastPart) { html += `<div class="part">${l.part}</div>`; lastPart = l.part; }
      const { n, d } = lessonProgress(l); total += n; done += d;
      const cls = (d === n && n > 0) ? "done" : d > 0 ? "half" : "";
      html += `<a href="#/${l.id}" class="${cls} ${l.id === curId ? "cur" : ""}"><span class="dot"></span>${l.num}. ${l.title}</a>`;
    });
    $("#nav").className = "nav"; $("#nav").innerHTML = html;
    const pct = total ? Math.round(100 * done / total) : 0;
    $("#bar i").style.width = pct + "%";
    $("#pct").textContent = `${done} of ${total} exercises done (${pct}%)`;
  }

  // ---------- plot ----------
  function drawPlot(cv, p) {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const v = p.values, mn = Math.min(...v), mx = Math.max(...v), pad = 30;
    g.fillStyle = "#0b0d11"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#2a2f3b"; g.strokeRect(pad, 10, w - pad - 10, h - pad - 10);
    g.fillStyle = "#9aa3b5"; g.font = "11px sans-serif";
    g.fillText(p.title || "", pad + 6, 22);
    g.fillText(mx.toPrecision(3), 2, 20); g.fillText(mn.toPrecision(3), 2, h - pad);
    g.fillText("0", pad, h - 8); g.fillText(String(v.length - 1), w - 30, h - 8);
    g.strokeStyle = "#6ea8ff"; g.lineWidth = 2; g.beginPath();
    v.forEach((y, i) => {
      const X = pad + (w - pad - 10) * (v.length === 1 ? 0 : i / (v.length - 1));
      const Y = 10 + (h - pad - 10) * (1 - (mx === mn ? 0.5 : (y - mn) / (mx - mn)));
      i ? g.lineTo(X, Y) : g.moveTo(X, Y);
    });
    g.stroke();
  }

  // ---------- task UI ----------
  function taskHTML(l, t, i) {
    if (t.manual) return `<div class="task" id="t${i}" data-i="${i}">
      <h3>Exercise ${i + 1}: ${t.title}<span class="tag">${taskDone(l, i) ? "done ✓" : "to do"}</span></h3>
      <div class="prompt">${t.prompt}</div>${t.starter ? `<pre><code>${esc(t.starter)}</code></pre>` : ""}
      <div class="row"><button class="primary manual">${t.starter ? "✓ I ran it and understood it" : "✓ Done"}</button>${t.starter ? `<button class="copyb">Copy code</button>` : ""}</div></div>`;
    const setup = t.setup ? `<details><summary>Helper code provided for this exercise (already loaded — you don't paste it)</summary><pre><code>${esc(t.setup)}</code></pre></details>` : "";
    return `<div class="task" id="t${i}" data-i="${i}">
      <h3>Exercise ${i + 1}: ${t.title}<span class="tag">${taskDone(l, i) ? "done ✓" : "to do"}</span></h3>
      <div class="prompt">${t.prompt}</div>${setup}
      <textarea class="code" spellcheck="false"></textarea>
      <div class="row">
        <button class="primary run">▶ Run &amp; check <small>(Ctrl+Enter)</small></button>
        <button class="stop" style="display:none">■ Stop</button>
        <button class="hintb">Hint</button>
        <button class="solb">Show solution</button>
        <button class="resetb">Reset code</button>
      </div>
      <div class="hint callout idea">${t.hint || "Re-read the lesson above, then try a smaller version first."}</div>
      <div class="sol"><pre><code>${esc(t.solution)}</code></pre></div>
      <div class="plots"></div>
      <div class="out"></div>
      <div class="res"></div>
    </div>`;
  }
  function wireTask(root, l, t, i) {
    if (t.manual) {
      const b = $("#t" + i, root);
      if (taskDone(l, i)) b.classList.add("done");
      $(".manual", b).onclick = () => { store.set("done:" + taskKey(l, i), true); b.classList.add("done"); $(".tag", b).textContent = "done ✓"; renderNav(l.id); };
      const cb = $(".copyb", b); if (cb) cb.onclick = () => navigator.clipboard.writeText(t.starter);
      return;
    }
    const box = $("#t" + i, root), ta = $("textarea", box), out = $(".out", box), res = $(".res", box), plots = $(".plots", box);
    ta.value = store.get("code:" + taskKey(l, i), t.starter);
    const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(Math.max(150, ta.scrollHeight + 4), 520) + "px"; };
    fit();
    ta.addEventListener("input", () => { store.set("code:" + taskKey(l, i), ta.value); fit(); });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("    ", s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
    });
    const runB = $(".run", box), stopB = $(".stop", box);
    async function run() {
      if (pending) return;
      runB.disabled = true; stopB.style.display = ""; out.textContent = ""; res.textContent = "Running…"; res.className = "res"; plots.innerHTML = "";
      const r = await runPython(ta.value, t.test, t.setup);
      runB.disabled = false; stopB.style.display = "none";
      out.textContent = r.out || "";
      if (r.res.err) { const e = document.createElement("div"); e.className = "err"; e.textContent = r.res.err; out.appendChild(e); }
      (r.res.plots || []).forEach(p => { const cv = document.createElement("canvas"); cv.className = "plot"; plots.appendChild(cv); drawPlot(cv, p); });
      if (r.res.ok) {
        res.textContent = "✓ All checks passed!"; res.className = "res ok"; box.classList.add("done");
        $(".tag", box).textContent = "done ✓";
        if (!taskDone(l, i)) { store.set("done:" + taskKey(l, i), true); renderNav(l.id); }
      } else { res.textContent = "✗ Not yet — read the message above and try again."; res.className = "res bad"; }
    }
    runB.onclick = run; stopB.onclick = () => stopRun("Stopped by you.");
    $(".hintb", box).onclick = () => { const h = $(".hint", box); h.style.display = h.style.display === "block" ? "none" : "block"; };
    $(".solb", box).onclick = () => { const s = $(".sol", box); s.style.display = s.style.display === "block" ? "none" : "block"; };
    $(".resetb", box).onclick = () => { if (confirm("Reset this exercise's code to the starter?")) { ta.value = t.starter; store.set("code:" + taskKey(l, i), t.starter); fit(); } };
    if (taskDone(l, i)) box.classList.add("done");
  }
  function quizHTML(l) {
    if (!l.quiz || !l.quiz.length) return "";
    return "<h2>Quick check</h2>" + l.quiz.map((q, i) => `<div class="quiz" data-q="${i}"><b>${q.q}</b>` +
      q.options.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${o}</label>`).join("") +
      `<div class="why"></div></div>`).join("");
  }
  function wireQuiz(root, l) {
    (l.quiz || []).forEach((q, i) => {
      const box = $(`.quiz[data-q="${i}"]`, root), why = $(".why", box);
      const show = (j) => {
        const right = j === q.answer; box.classList.remove("right", "wrong"); box.classList.add(right ? "right" : "wrong");
        why.style.display = "block"; why.innerHTML = (right ? "✓ Correct. " : "✗ Not quite. ") + q.why;
      };
      box.querySelectorAll("input").forEach(inp => inp.onchange = () => { const j = +inp.value; store.set("quiz:" + l.id + ":" + i, j); show(j); });
      const prev = quizDone(l, i); if (prev !== null) { box.querySelectorAll("input")[prev].checked = true; show(prev); }
    });
  }

  // ---------- pages ----------
  function renderLesson(id) {
    const idx = L.findIndex(x => x.id === id);
    if (idx < 0) return renderHome();
    const l = L[idx], main = $("#main");
    main.innerHTML = `<h1>${l.num}. ${l.title}</h1><div class="meta">${l.part} · about ${l.minutes} min · ${l.tasks.length} exercise${l.tasks.length > 1 ? "s" : ""}</div>
      <div class="theory">${l.theory}</div>
      <h2>Your turn</h2>${l.tasks.map((t, i) => taskHTML(l, t, i)).join("")}${quizHTML(l)}
      <div class="nav2"><span>${idx > 0 ? `<a href="#/${L[idx - 1].id}">← ${L[idx - 1].title}</a>` : ""}</span><span>${idx < L.length - 1 ? `<a href="#/${L[idx + 1].id}">${L[idx + 1].title} →</a>` : ""}</span></div>`;
    l.tasks.forEach((t, i) => wireTask(main, l, t, i));
    wireQuiz(main, l);
    renderNav(l.id); window.scrollTo(0, 0);
  }
  function renderHome() {
    const first = L.find(l => lessonProgress(l).d < lessonProgress(l).n) || L[0];
    const mins = L.reduce((a, l) => a + l.minutes, 0);
    $("#main").innerHTML = `<h1>Deep Learning from scratch</h1>
      <div class="meta">${L.length} lessons · ${L.reduce((a, l) => a + l.tasks.length, 0)} coding exercises · about ${Math.round(mins / 60)} hours</div>
      <p>You will write real neural networks yourself — first with plain NumPy so nothing is magic, then your own tiny autograd engine, attention and a language model, and finally PyTorch. Every exercise runs <b>in your browser</b> (Python is loaded for you) and is checked automatically. Your code and progress are saved on this device.</p>
      <div class="callout idea"><b>How to learn from this:</b> Read a lesson, then type the exercises <i>yourself</i> instead of showing the solution. If you get stuck for 10 minutes, open the hint; after that the solution. Then close it and write it again from memory.</div>
      <p><a href="#/${first.id}"><button class="primary">Continue: ${first.title} →</button></a></p>
      <div class="callout warn">The exercises use NumPy, which is exactly how the ideas are explained in the lessons. The PyTorch lessons at the end are run on your own computer or Google Colab (free), because PyTorch is too big to run in a web page.</div>`;
    renderNav(null);
  }
  function renderPlayground() {
    const l = { id: "playground" }, t = { title: "Free coding", prompt: "<p>Write any Python/NumPy here. Use <code>print(...)</code> and <code>plot(list_of_numbers, 'title')</code>.</p>", starter: "import numpy as np\n\nx = np.arange(10)\nprint(x ** 2)\nplot(x ** 2, 'squares')\n", solution: "", test: "" };
    $("#main").innerHTML = `<h1>Playground</h1>` + taskHTML(l, t, 0);
    wireTask($("#main"), l, t, 0); renderNav(null);
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    if (!h) return renderHome();
    if (h === "playground") return renderPlayground();
    renderLesson(h);
  }

  // ---------- footer actions ----------
  $("#export").onclick = (e) => {
    e.preventDefault();
    let s = "# My solutions — Deep Learning from scratch\n\n";
    L.forEach(l => l.tasks.forEach((t, i) => {
      if (taskDone(l, i)) s += `\n# ${"=".repeat(60)}\n# Lesson ${l.num}: ${l.title} — Exercise ${i + 1}: ${t.title}\n# ${"=".repeat(60)}\n${store.get("code:" + taskKey(l, i), "")}\n`;
    }));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/plain" })); a.download = "my_deep_learning_solutions.py"; a.click();
  };
  $("#reset").onclick = (e) => {
    e.preventDefault();
    if (confirm("Erase ALL saved code and progress on this device?")) { Object.keys(localStorage).filter(k => k.startsWith("dlc:")).forEach(k => localStorage.removeItem(k)); route(); }
  };

  startWorker();
  window.addEventListener("hashchange", route);
  route();
})();
