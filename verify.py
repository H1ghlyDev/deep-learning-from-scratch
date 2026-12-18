# Tjekker alle opgaver: kører referenceløsningen gennem samme værktøj som i browseren,
# og tjekker at startkoden IKKE allerede består (ellers er opgaven for let).
#   python verify.py            # alle opgaver
#   python verify.py backprop   # kun lektioner, hvis id indeholder teksten
import json, subprocess, sys, traceback, numpy as np
node = r"""
const vm=require('vm'),fs=require('fs');
const ctx={window:{},String:String};ctx.window=ctx;vm.createContext(ctx);
const files=fs.readdirSync('js').filter(f=>/^\d\d_.*\.js$/.test(f)).sort();
for(const f of files) vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
console.log(JSON.stringify(ctx.LESSONS));
"""
L = json.loads(subprocess.check_output(["node", "-e", node]).decode("utf8"))
NOOP = lambda *a, **k: None
def run(code, test, setup=""):
    ns = {"__name__": "__main__", "np": np, "plot": NOOP, "show_image": NOOP, "show_boundary": NOOP}
    try:
        if setup: exec(compile(setup, "<setup>", "exec"), ns)
        exec(compile(code, "<code>", "exec"), ns)
        if test: exec(compile(test, "<test>", "exec"), ns)
        return None
    except BaseException: return traceback.format_exc(limit=-3)
bad = 0; n = 0
only = sys.argv[1] if len(sys.argv) > 1 else None
for l in L:
    if only and only not in l["id"]: continue
    for i, t in enumerate(l["tasks"]):
        if t.get("manual"): continue
        n += 1
        e = run(t["solution"], t.get("test", ""), t.get("setup", ""))
        s = run(t["starter"], t.get("test", ""), t.get("setup", ""))
        if e: bad += 1; print("LØSNINGEN FEJLER", l["id"], i, t["title"]); print(e)
        if s is None and t.get("test"): bad += 1; print("STARTKODEN BESTÅR ALLEREDE (skal fejle)", l["id"], i, t["title"])
    # struktur: hver lektion skal have kort, opgaver og quiz med gyldige svar
    for q in (l.get("quiz") or []):
        if not (0 <= q["answer"] < len(q["options"])): bad += 1; print("FORKERT QUIZ-SVAR", l["id"], q["q"])
    for c in l.get("cards", []):
        if isinstance(c, dict) and c.get("type", "mcq") == "mcq" and not (0 <= c["answer"] < len(c["options"])): bad += 1; print("FORKERT KORT-SVAR", l["id"], c["q"])
print(f"{len(L)} lektioner/projekter, {n} bedømte opgaver, problemer: {bad}")
sys.exit(1 if bad else 0)
