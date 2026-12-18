importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
let py = null, buf = [];
const HARNESS = `
import json, traceback
import numpy as np
_plots = []
def plot(values, title=""):
    _plots.append({"title": title, "values": [float(v) for v in values]})
def run_task(code, test, setup=""):
    global _plots
    _plots = []
    ns = {"__name__": "__main__", "np": np, "plot": plot}
    res = {"ok": False, "err": None}
    try:
        if setup:
            exec(compile(setup, "<helper code>", "exec"), ns)
        exec(compile(code, "<your code>", "exec"), ns)
    except BaseException:
        res["err"] = traceback.format_exc(limit=-3)
        res["plots"] = _plots
        return json.dumps(res)
    if test:
        try:
            exec(compile(test, "<check>", "exec"), ns)
            res["ok"] = True
        except AssertionError as e:
            res["err"] = "Check failed: " + str(e)
        except BaseException:
            res["err"] = "Your code raised an error while being checked:\\n" + traceback.format_exc(limit=-2)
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
