// Python-arbejder: kører brugerens kode i Pyodide og tjekker den med lektionens test.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
let py = null, buf = [];
const HARNESS = `
import json, traceback
import numpy as np
_plots = []
def plot(values, title=""):
    _plots.append({"kind": "line", "title": title, "values": [float(v) for v in values]})
def show_image(a, title=""):
    a = np.asarray(a, dtype=float)
    _plots.append({"kind": "image", "title": title, "data": a.tolist()})
def show_boundary(X, y, predict, title="", n=40):
    X = np.asarray(X, dtype=float)
    lo = X.min(0) - 0.15; hi = X.max(0) + 0.15
    gx = np.linspace(lo[0], hi[0], n); gy = np.linspace(lo[1], hi[1], n)
    G = np.array([[a, b] for b in gy for a in gx])
    lab = np.asarray(predict(G)).astype(int).reshape(n, n)
    _plots.append({"kind": "boundary", "title": title, "grid": lab.tolist(), "lo": lo.tolist(), "hi": hi.tolist(),
                   "pts": X.tolist(), "y": np.asarray(y).astype(int).tolist()})
def run_task(code, test, setup=""):
    global _plots
    _plots = []
    ns = {"__name__": "__main__", "np": np, "plot": plot, "show_image": show_image, "show_boundary": show_boundary}
    res = {"ok": False, "err": None}
    try:
        if setup:
            exec(compile(setup, "<hjælpekode>", "exec"), ns)
        exec(compile(code, "<din kode>", "exec"), ns)
    except BaseException:
        res["err"] = traceback.format_exc(limit=-3)
        res["plots"] = _plots
        return json.dumps(res)
    if test:
        try:
            exec(compile(test, "<tjek>", "exec"), ns)
            res["ok"] = True
        except AssertionError as e:
            res["err"] = "Tjekket fejlede: " + str(e)
        except BaseException:
            res["err"] = "Din kode gav en fejl under tjekket:\\n" + traceback.format_exc(limit=-2)
    else:
        res["ok"] = True
    res["plots"] = _plots
    return json.dumps(res)
`;
async function init() {
  py = await loadPyodide();
  py.setStdout({ batched: s => buf.push(s) });
  py.setStderr({ batched: s => buf.push(s) });
  await py.loadPackage("numpy");
  py.runPython(HARNESS);
  postMessage({ type: "ready" });
}
init().catch(e => postMessage({ type: "fatal", error: String(e) }));
onmessage = async (ev) => {
  const { id, code, test, setup } = ev.data;
  buf = [];
  try {
    const f = py.globals.get("run_task");
    const r = JSON.parse(f(code, test, setup || ""));
    f.destroy();
    postMessage({ type: "result", id, out: buf.join("\n"), res: r });
  } catch (e) {
    postMessage({ type: "result", id, out: buf.join("\n"), res: { ok: false, err: String(e), plots: [] } });
  }
};
