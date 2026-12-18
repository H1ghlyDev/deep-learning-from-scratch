# Checks every exercise: runs the reference solution through the same harness as the browser.
import json, subprocess, sys, traceback, numpy as np, re
node = r"""
const vm=require('vm'),fs=require('fs');
const ctx={window:{},String:String};ctx.window=ctx;vm.createContext(ctx);
const files=fs.readdirSync('js').filter(f=>f.endsWith('.js')).sort();
for(const f of files) vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx,{filename:f});
console.log(JSON.stringify(ctx.LESSONS));
"""
L = json.loads(subprocess.check_output(["node","-e",node]).decode("utf8"))
def run(code,test,setup=""):
    ns={"__name__":"__main__","np":np,"plot":lambda *a,**k:None}
    try:
        if setup: exec(compile(setup,"<setup>","exec"),ns)
        exec(compile(code,"<code>","exec"),ns)
        if test: exec(compile(test,"<test>","exec"),ns)
        return None
    except BaseException: return traceback.format_exc(limit=-3)
bad=0; n=0
only=sys.argv[1] if len(sys.argv)>1 else None
for l in L:
    if only and only not in l["id"]: continue
    for i,t in enumerate(l["tasks"]):
        if t.get("manual"): continue
        n+=1
        e=run(t["solution"],t.get("test",""),t.get("setup",""))
        s=run(t["starter"],t.get("test",""),t.get("setup",""))
        if e: bad+=1; print("SOLUTION FAILS",l["id"],i,t["title"]);print(e)
        if s is None and t.get("test"): bad+=1; print("STARTER ALREADY PASSES (should fail)",l["id"],i,t["title"])
print(f"{len(L)} lessons, {n} graded exercises, problems: {bad}")
sys.exit(1 if bad else 0)
