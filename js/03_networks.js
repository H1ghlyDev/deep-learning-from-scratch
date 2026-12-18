// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "mlp-forward",
  unit: 3,
  title: "Et rigtigt netværk: lag og forward pass",
  minutes: 35,
  cards: [
    R`<say>En enkelt neuron kan kun tegne en lige streg. For at lære <b>kurver</b> stabler vi lag. Et <b>multi-lags perceptron (MLP)</b> er: lineær → <b>ikke-linearitet</b> → lineær.</say>
<flow>X (n, d){g} => @ W₁ + b₁{bl} => ReLU{p} => @ W₂ + b₂{bl} => logits (n, klasser){o}</flow>
<pre><code>z1     = X @ W1 + b1        # (n, skjult)
h      = relu(z1)           # ikke-linearitet: max(0, z)
logits = h @ W2 + b2        # (n, klasser)</code></pre>`,
    R`<h2>Hvorfor skal der en ReLU imellem?</h2>
<p>To lineære lag efter hinanden <b>klapper sammen til ét</b>: <code>(X@W1)@W2 = X@(W1@W2)</code>. Uden ReLU ville dybde ikke tilføje noget. Knækket fra ReLU er det, der lader netværket bygge krumme, komplicerede funktioner.</p>
<p>Se forskellen selv: ét lag kan ikke løse XOR, men med skjulte lag kan det. Tryk Træn:</p>
<viz legeplads-xor/>`,
    {
      q: "Hvorfor sætter vi en ReLU mellem to lineære lag?",
      options: ["For at gøre tal positive", "Uden den er to lag det samme som ét lag", "For at gøre matmul hurtigere", "For at normalisere output"],
      answer: 1,
      why: "Lineær∘lineær er lineær. Knækket fra ReLU er det, der lader dybde udtrykke komplicerede funktioner."
    },
    R`<h2>Initialisering er vigtigt</h2>
<p>Hvis vægtene starter for store, <b>eksploderer</b> signalerne lag efter lag; for små, og de <b>forsvinder</b>. <b>He-initialisering</b> skalerer tilfældige normalfordelte vægte med <code>sqrt(2 / fan_in)</code>, så aktiveringernes størrelse holder sig stabil gennem ReLU-lag. Biaser starter ved 0.</p>
<tip><b>ReLU</b> er bare <code>max(0, z)</code>: lad positive tal passere, sæt negative til nul. Billigt — og det virker forbløffende godt.</tip>`
  ],
  tasks: [
    {
      title: "Initialisér parametrene",
      prompt: "<p>Skriv <code>init_params(n_in, n_hid, n_out, seed=0)</code>, der returnerer en dict med <code>W1 (n_in, n_hid)</code>, <code>b1 (n_hid,)</code>, <code>W2 (n_hid, n_out)</code> og <code>b2 (n_out,)</code>. Vægte: standardnormal gange <code>sqrt(2/fan_in)</code> (fan_in = antal input til det lag). Biaser: nuller. Brug <code>rng = np.random.default_rng(seed)</code>.</p>",
      starter: R`import numpy as np

def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {}
`,
      solution: R`import numpy as np

def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
`,
      test: R`p = init_params(1000, 50, 7)
assert p["W1"].shape == (1000, 50) and p["b1"].shape == (50,)
assert p["W2"].shape == (50, 7) and p["b2"].shape == (7,)
assert abs(p["W1"].std() - np.sqrt(2 / 1000)) < 0.1 * np.sqrt(2 / 1000), f"W1 std {p['W1'].std():.4f}, forventede {np.sqrt(2/1000):.4f}"
assert abs(p["W2"].std() - np.sqrt(2 / 50)) < 0.2 * np.sqrt(2 / 50)
assert np.all(p["b1"] == 0) and np.all(p["b2"] == 0)`,
      hint: "rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in)"
    },
    {
      title: "Forward pass",
      prompt: "<p>Skriv <code>forward(params, X)</code>, der returnerer <b>logits</b> (form (n, klasser)): lineær, ReLU, lineær. Brug <code>np.maximum(z, 0)</code> som ReLU.</p>",
      starter: R`import numpy as np

def forward(params, X):
    pass
`,
      solution: R`import numpy as np

def forward(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return h @ params["W2"] + params["b2"]
`,
      test: R`params = {"W1": np.array([[1., -1.], [2., 0.]]), "b1": np.array([0., 1.]),
          "W2": np.array([[1.], [3.]]), "b2": np.array([0.5])}
X = np.array([[1., 1.], [-1., 0.]])
out = forward(params, X)
assert out.shape == (2, 1), f"form {out.shape}"
# række 0: z1=[3,0] -> relu [3,0] -> 3*1+0*3+.5 = 3.5 ; række 1: z1=[-1,2] -> [0,2] -> 6.5
assert np.allclose(out, [[3.5], [6.5]]), f"fik {out.ravel()}, ville have [3.5, 6.5]"`,
      hint: "h = np.maximum(X @ W1 + b1, 0); return h @ W2 + b2"
    },
    {
      title: "Dybde uden ReLU er nytteløs",
      prompt: "<p>Bevis pointen i kode. Skriv <code>collapse(W1, b1, W2, b2)</code>, der returnerer ét <code>(W, b)</code>, så <code>X @ W + b</code> er lig <code>(X @ W1 + b1) @ W2 + b2</code> for alle X. (Gang regnestykket ud.)</p>",
      starter: R`import numpy as np

def collapse(W1, b1, W2, b2):
    pass
`,
      solution: R`import numpy as np

def collapse(W1, b1, W2, b2):
    return W1 @ W2, b1 @ W2 + b2
`,
      test: R`rng = np.random.default_rng(0)
W1, b1, W2, b2 = rng.normal(size=(3, 4)), rng.normal(size=4), rng.normal(size=(4, 2)), rng.normal(size=2)
X = rng.normal(size=(5, 3))
W, b = collapse(W1, b1, W2, b2)
assert np.allclose(X @ W + b, (X @ W1 + b1) @ W2 + b2), "ikke ækvivalent"`,
      hint: "(X@W1 + b1)@W2 + b2 = X@(W1@W2) + (b1@W2 + b2)"
    }
  ],
  quiz: [
    {
      q: "Hvorfor sætter vi en ReLU mellem to lineære lag?",
      options: ["For at gøre tal positive", "Uden den er to lag lig ét lag", "For at fremskynde matmul", "For at normalisere output"],
      answer: 1,
      why: "Lineær∘lineær er lineær. Knækket fra ReLU er det, der lader dybde udtrykke komplicerede funktioner."
    },
    {
      q: "He-initialisering bruger skalaen sqrt(2/fan_in). Målet er…",
      options: [
        "At gøre alle vægte ens",
        "At holde signalstørrelsen nogenlunde konstant fra lag til lag",
        "At gøre tabet nul fra start",
        "At undgå biaser"
      ],
      answer: 1,
      why: "Ellers vokser eller skrumper signalet eksponentielt med dybden, og træningen bliver ustabil."
    }
  ]
});

add({
  id: "softmax",
  unit: 3,
  title: "Softmax og krydsentropi til mange klasser",
  minutes: 30,
  cards: [
    R`<say>Med flere end to klasser giver netværket én score (<b>logit</b>) pr. klasse. <b>Softmax</b> laver scorerne om til sandsynligheder, der summer til 1. Træk i skyderne og se!</say>
<viz softmax/>
<pre><code>softmax(z)_i = exp(z_i) / sum_j exp(z_j)</code></pre>`,
    {
      q: "Du hæver scoren for «Kat» og lader de andre være. Hvad sker der med sandsynligheden for «Hund»?",
      options: ["Den stiger", "Den falder", "Den er uændret", "Den bliver 0"],
      answer: 1,
      why: "Summen er altid 100 %. Når én klasse får mere, må de andre få mindre."
    },
    R`<h2>Tabet: hvor sandsynlig var det rigtige svar?</h2>
<p>Tabet er krydsentropi igen: tag den sandsynlighed, modellen gav den <i>rigtige</i> klasse, og regn <code>-log(p_rigtig)</code>.</p>
<p>Etiketter kommer som heltal (<code>y = [2, 0, 1, ...]</code>). Til at vælge hver rækkes rigtige klasse bruger du «fancy indexing»: <code>p[np.arange(n), y]</code>.</p>
<warn><b>Numerisk fælde:</b> <code>exp(1000)</code> er uendelig. Løsningen er et yndlingstrick: træk den største score fra alle scorer. Det ændrer ikke softmax (det går ud i brøken), men holder tallene små. Gør det <b>altid</b>.</warn>
<p><b>Log-softmax</b> regnes stabilt i ét trin: <code>z - max - log(sum(exp(z - max)))</code>. Det er præcis det, PyTorchs <code>cross_entropy</code> gør indeni.</p>`,
    {
      q: "Et helt nyt netværk på et problem med 10 klasser skal starte med et tab omkring…",
      options: ["0", "1", "2,3", "10"],
      answer: 2,
      why: "ln(10) ≈ 2,3: det gætter ensartet. Det er det bedste sanity-tjek ved skridt 0."
    }
  ],
  tasks: [
    {
      title: "Stabil softmax",
      prompt: "<p>Skriv <code>softmax(z)</code> for et 2-D-array af logits, anvendt på hver række, numerisk stabilt.</p>",
      starter: R`import numpy as np

def softmax(z):
    pass
`,
      solution: R`import numpy as np

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
`,
      test: R`z = np.array([[1000., 1000., 1000.], [1., 2., 3.]])
p = softmax(z)
assert not np.any(np.isnan(p)), "NaN: træk række-maksimum fra først"
assert np.allclose(p[0], 1 / 3), f"fik {p[0]}"
assert np.allclose(p.sum(axis=1), 1)
assert np.allclose(p[1], np.exp([1, 2, 3]) / np.exp([1, 2, 3]).sum())`,
      hint: "keepdims=True bevarer formen (n, 1), så max og sum broadcaster tilbage over rækken."
    },
    {
      title: "Krydsentropi-tab",
      prompt: "<p>Skriv <code>cross_entropy(logits, y)</code>: gennemsnittet over eksempler af <code>-log(softmax(logits)[i, y[i]])</code> med heltalsetiketter <code>y</code>. Brug log-softmax, så enorme logits ikke giver uendeligheder.</p>",
      starter: R`import numpy as np

def cross_entropy(logits, y):
    pass
`,
      solution: R`import numpy as np

def cross_entropy(logits, y):
    z = logits - logits.max(axis=1, keepdims=True)
    logp = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
    return -np.mean(logp[np.arange(len(y)), y])
`,
      test: R`logits = np.array([[2., 0., 0.], [0., 3., 0.]])
y = np.array([0, 1])
want = -(np.log(np.exp(2) / (np.exp(2) + 2)) + np.log(np.exp(3) / (np.exp(3) + 2))) / 2
assert abs(cross_entropy(logits, y) - want) < 1e-9, f"fik {cross_entropy(logits, y)}, ville have {want}"
big = cross_entropy(np.array([[1000., 0.]]), np.array([1]))
assert np.isfinite(big) and abs(big - 1000) < 1e-6, f"enorme logits ødelagde den: {big}"
assert abs(cross_entropy(np.zeros((4, 5)), np.array([0, 1, 2, 3])) - np.log(5)) < 1e-9`,
      hint: "logp = z - log(sum(exp(z))) med z forskudt med række-maksimum. Tag så logp[np.arange(n), y]."
    },
    {
      title: "Gætte-basislinjen",
      prompt: "<p>En model, der intet ved, giver samme sandsynlighed til alle <code>k</code> klasser. Skriv <code>chance_loss(k)</code>, der returnerer det tilsvarende krydsentropi-tab. Husk det: ved træningens start bør dit tab være omkring dette tal. Hvis ikke, er noget galt.</p>",
      starter: R`import numpy as np

def chance_loss(k):
    pass
`,
      solution: R`import numpy as np

def chance_loss(k):
    return np.log(k)
`,
      test: R`assert abs(chance_loss(10) - 2.302585) < 1e-5
assert abs(chance_loss(2) - 0.693147) < 1e-5`,
      hint: "-log(1/k) = log(k)."
    }
  ],
  quiz: [
    {
      q: "Et nyt netværk på et problem med 10 klasser bør starte med et tab nær…",
      options: ["0", "1", "2.3", "10"],
      answer: 2,
      why: "ln(10) ≈ 2,3: det gætter ensartet. Det er det bedste sanity-tjek ved skridt 0."
    },
    {
      q: "Hvorfor trække det største logit fra før exp?",
      options: [
        "Ændrer svaret lidt, men er hurtigere",
        "Ændrer ikke resultatet, men undgår overflow",
        "Får sandsynlighederne til at summe til 1",
        "Kræves til heltalsetiketter"
      ],
      answer: 1,
      why: "exp(z - c)/sum(exp(z - c)) er identisk for alle c, og c = max holder hver eksponent ≤ 0."
    }
  ]
});

add({
  id: "backprop1",
  unit: 3,
  title: "Backpropagation, del 1: ét lag",
  minutes: 40,
  cards: [
    R`<say><b>Backpropagation</b> er, hvordan et netværk effektivt finder gradienten for <i>hver eneste vægt</i>. Det er intet andet end kædereglen, anvendt fra tabet og baglæns. Vi starter med det simpleste tilfælde: en softmax-klassifikator (<code>logits = X @ W + b</code>).</say>
<flow>X{g} => logits = X@W + b{bl} => softmax{p} => tab{o}</flow>
<flow>dW = Xᵀ @ dlogits{g} <= dlogits = (p − onehot)/n{r} <= tab{o}</flow>`,
    R`<h2>Nøgleresultatet</h2>
<pre><code>p = softmax(logits)
dlogits = p.copy()
dlogits[arange(n), y] -= 1      # p minus one-hot(y)
dlogits /= n                    # fordi tabet er et gennemsnit over n eksempler

dW = X.T @ dlogits              # (d, k)
db = dlogits.sum(axis=0)        # (k,)</code></pre>
<p>Læs det som en historie: <code>p - onehot</code> er «skylden» ved outputtet (for meget sandsynlighed på de forkerte klasser, for lidt på den rigtige). <code>X.T @ skyld</code> fordeler skylden på hver vægt i forhold til det input, der løb gennem den.</p>`,
    R`<h2>Formlen for ethvert lag</h2>
<p>For <code>ud = ind @ W + b</code>, givet gradienten <code>dud</code>, der strømmer tilbage:</p>
<pre><code>dW   = ind.T @ dud
db   = dud.sum(axis=0)
dind = dud @ W.T          # send skylden videre bagud</code></pre>
<tip>Formerne afslører den: kun <code>ind.T @ dud</code> har form (d, k). Tjek formerne, så udleder du næsten aldrig forkert.</tip>`,
    {
      q: "For <code>ud = ind @ W + b</code>, hvad er gradienten mht. W?",
      options: ["dud @ W.T", "ind.T @ dud", "ind @ dud", "dud.sum()"],
      answer: 1,
      why: "Kun ind.T @ dud har samme form som W. (dud @ W.T er gradienten for ind.)"
    },
    {
      q: "For softmax + krydsentropi er gradienten ved logits…",
      options: [
        "p",
        "p − onehot(y) (divideret med n ved gennemsnitstab)",
        "log(p)",
        "1 − p"
      ],
      answer: 1,
      why: "Sandsynlighed minus sandhed. Smukt simpelt og altid værd at huske."
    }
  ],
  tasks: [
    {
      title: "Softmax-regressionens gradienter",
      prompt: "<p>Skriv <code>loss_and_grads(W, b, X, y)</code>, der returnerer <code>(loss, dW, db)</code> for logits <code>X @ W + b</code> og softmax-krydsentropi med heltalsetiketter. Testen tjekker dig mod numeriske gradienter.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
`,
      starter: R`def loss_and_grads(W, b, X, y):
    n = X.shape[0]
    logits = X @ W + b
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    # nu gradienterne
    dW = np.zeros_like(W)
    db = np.zeros_like(b)
    return loss, dW, db
`,
      solution: R`def loss_and_grads(W, b, X, y):
    n = X.shape[0]
    logits = X @ W + b
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy()
    dlogits[np.arange(n), y] -= 1
    dlogits /= n
    dW = X.T @ dlogits
    db = dlogits.sum(axis=0)
    return loss, dW, db
`,
      test: R`rng = np.random.default_rng(0)
X = rng.normal(size=(8, 5)); y = rng.integers(0, 3, 8)
W = rng.normal(size=(5, 3)) * 0.5; b = rng.normal(size=3) * 0.1
loss, dW, db = loss_and_grads(W, b, X, y)
f = lambda W_, b_: -np.mean(np.log(softmax(X @ W_ + b_)[np.arange(8), y] + 1e-12))
nW = num_grad(lambda W_: f(W_, b), W)
nb = num_grad(lambda b_: f(W, b_), b)
assert rel_error(dW, nW) < 1e-6, f"dW er forkert (relativ fejl {rel_error(dW, nW):.2e})"
assert rel_error(db, nb) < 1e-6, f"db er forkert (relativ fejl {rel_error(db, nb):.2e})"`,
      hint: "dlogits = p; træk 1 fra ved den rigtige klasse i hver række; divider med n. Så er dW = X.T @ dlogits og db = dlogits.sum(axis=0)."
    },
    {
      title: "Træn den",
      prompt: "<p>Brug den givne <code>loss_and_grads</code> til at træne en softmax-klassifikator på spiral-data. Ét lineært lag kan ikke adskille en spiral — skriv <code>train_linear(X, y, lr, steps)</code>, der returnerer den endelige nøjagtighed, og se selv, hvordan det går. (Testen kræver kun, at den slår tilfældig gætning, men forbliver dårlig: de næste lektioner løser det.)</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def loss_and_grads(W, b, X, y):
    n = X.shape[0]
    p = softmax(X @ W + b)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    d = p.copy(); d[np.arange(n), y] -= 1; d /= n
    return loss, X.T @ d, d.sum(axis=0)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y`,
      starter: R`def train_linear(X, y, lr, steps):
    W = np.zeros((2, 3)); b = np.zeros(3)
    losses = []
    for _ in range(steps):
        pass   # beregn tab og gradienter, opdatér W og b, gem tabet
    plot(losses, "tab")
    return np.mean((X @ W + b).argmax(axis=1) == y)
`,
      solution: R`def train_linear(X, y, lr, steps):
    W = np.zeros((2, 3)); b = np.zeros(3)
    losses = []
    for _ in range(steps):
        loss, dW, db = loss_and_grads(W, b, X, y)
        W -= lr * dW; b -= lr * db
        losses.append(loss)
    plot(losses, "tab")
    return np.mean((X @ W + b).argmax(axis=1) == y)
`,
      test: R`X, y = make_spiral()
acc = train_linear(X, y, 1.0, 500)
print("lineær nøjagtighed på spiralen:", acc)
assert acc > 0.34, "skal slå tilfældig gætning (33%)"
assert acc < 0.75, "en lineær model bør IKKE kunne løse en spiral — mistænkeligt!"`,
      hint: "loss, dW, db = loss_and_grads(W, b, X, y); W -= lr*dW; b -= lr*db."
    }
  ],
  quiz: [
    {
      q: "For ud = ind @ W + b, hvad er gradienten mht. W?",
      options: ["dud @ W.T", "ind.T @ dud", "ind @ dud", "dud.sum()"],
      answer: 1,
      why: "Kun ind.T @ dud har samme form som W. (dud @ W.T er gradienten for ind.)"
    },
    {
      q: "For softmax-krydsentropi er gradienten ved logits…",
      options: [
        "p",
        "p - onehot(y) (divideret med n ved gennemsnitstab)",
        "log(p)",
        "1 - p"
      ],
      answer: 1,
      why: "Sandsynlighed minus sandhed. Smukt simpelt, og altid værd at huske."
    }
  ]
});

add({
  id: "backprop2",
  unit: 3,
  title: "Backpropagation, del 2: to lag",
  minutes: 45,
  cards: [
    R`<say>Med et skjult lag er der ét trin mere: send skylden baglæns gennem ReLU og det første lag. Forward pass først — og <b>gem mellemregningerne</b>, du skal bruge dem på vejen tilbage!</say>
<pre><code>z1 = X @ W1 + b1
h  = relu(z1)
logits = h @ W2 + b2
p = softmax(logits)</code></pre>
<flow>X{g} => z1{bl} => h = ReLU{p} => logits{bl} => p{p} => tab{o}</flow>
<flow>dW1{g} <= dz1{r} <= dh{r} <= dlogits{r} <= tab{o}</flow>`,
    {
      type: "order",
      q: "Sæt backward pass i den rigtige rækkefølge (præcis omvendt af forward):",
      items: ["dlogits = (p − onehot)/n", "dW2 = hᵀ @ dlogits", "dh = dlogits @ W2ᵀ", "dz1 = dh * (z1 > 0)", "dW1 = Xᵀ @ dz1"],
      why: "Baglæns: først fra tabet til logits, så vægtene i lag 2, så skylden videre til h, så gennem ReLU, og til sidst vægtene i lag 1."
    },
    R`<h2>Baglæns, i præcis omvendt rækkefølge</h2>
<pre><code>dlogits = (p - onehot(y)) / n
dW2 = h.T @ dlogits        db2 = dlogits.sum(0)
dh  = dlogits @ W2.T       # skyld på de skjulte aktiveringer
dz1 = dh * (z1 > 0)        # ReLU lader kun skyld passere, hvor den var aktiv
dW1 = X.T @ dz1            db1 = dz1.sum(0)</code></pre>
<p>Det <code>(z1 > 0)</code> er ReLUs afledte: 1 hvor input var positivt, 0 hvor det blev klippet. En enhed, der bliver klippet for <i>alle</i> input, får ingen gradient og kommer aldrig tilbage: en <b>død ReLU</b>.</p>
<tip>Det er hele backprop: forward gemmer mellemregninger, backward ganger lokale afledte. PyTorch automatiserer præcis dette — i enhed 4 bygger du den automatik selv.</tip>`,
    {
      q: "Hvorfor skal forward pass gemme h og z1?",
      options: [
        "Til udskrivning",
        "Backward pass skal bruge dem (fx h.T @ dlogits, z1 > 0)",
        "For at spare hukommelse",
        "ReLU kræver det"
      ],
      answer: 1,
      why: "Lokale afledte afhænger af forward-værdierne. Derfor bruger træning mere hukommelse end ren brug af modellen."
    }
  ],
  tasks: [
    {
      title: "Backprop gennem et 2-lags MLP",
      prompt: "<p>Skriv <code>loss_and_grads(params, X, y)</code>, der returnerer <code>(loss, grads)</code>, hvor <code>grads</code> er en dict med samme nøgler som <code>params</code> (<code>W1, b1, W2, b2</code>). Etiketterne <code>y</code> er heltal. Testen er et numerisk gradient-tjek på hver parameter.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
`,
      starter: R`def loss_and_grads(params, X, y):
    n = X.shape[0]
    # frem (gem mellemregninger)
    # ...
    # baglæns
    # ...
    grads = {k: np.zeros_like(v) for k, v in params.items()}
    return 0.0, grads
`,
      solution: R`def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dh = dlogits @ params["W2"].T
    dz1 = dh * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
`,
      test: R`rng = np.random.default_rng(5)
X = rng.normal(size=(10, 4)); y = rng.integers(0, 3, 10)
params = {"W1": rng.normal(size=(4, 6)) * 0.7, "b1": rng.normal(size=6) * 0.1, "W2": rng.normal(size=(6, 3)) * 0.7, "b2": rng.normal(size=3) * 0.1}
loss, grads = loss_and_grads(params, X, y)
assert set(grads) == set(params), "grads skal have samme nøgler som params"
def ref_loss(q):
    p = softmax(np.maximum(X @ q["W1"] + q["b1"], 0) @ q["W2"] + q["b2"])
    return -np.mean(np.log(p[np.arange(len(y)), y] + 1e-12))
assert abs(loss - ref_loss(params)) < 1e-9, f"tabet er {loss}, skulle være {ref_loss(params):.6f}"
def f_of(key):
    def f(v):
        q = dict(params); q[key] = v
        return ref_loss(q)
    return f
for k in params:
    num = num_grad(f_of(k), params[k])
    err = rel_error(grads[k], num)
    assert grads[k].shape == params[k].shape, f"{k}: form {grads[k].shape}"
    assert err < 1e-5, f"gradienten for {k} er forkert (relativ fejl {err:.2e})"`,
      hint: "Frem: z1, h, logits, p. Baglæns: dlogits -> dW2, db2 -> dh = dlogits @ W2.T -> dz1 = dh * (z1 > 0) -> dW1, db1."
    },
    {
      title: "Jagt på døde ReLU'er",
      prompt: "<p>Skriv <code>dead_fraction(params, X)</code>: andelen af skjulte enheder, der giver præcis 0 for <b>alle</b> eksempler i <code>X</code> (de bidrager ikke med noget og får ingen gradient).</p>",
      starter: R`import numpy as np

def dead_fraction(params, X):
    pass
`,
      solution: R`import numpy as np

def dead_fraction(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return np.mean(np.all(h == 0, axis=0))
`,
      test: R`params = {"W1": np.array([[1., -1., 0.], [1., -1., 0.]]), "b1": np.array([0., -100., -100.])}
X = np.array([[1., 2.], [0.5, 1.]])
assert abs(dead_fraction(params, X) - 2 / 3) < 1e-9, f"fik {dead_fraction(params, X)}"`,
      hint: "h har form (n, skjult). En enhed er død, hvis hele kolonnen er nul: np.all(h == 0, axis=0)."
    }
  ],
  quiz: [
    {
      q: "Hvorfor skal forward pass beholde h og z1?",
      options: [
        "Til udskrivning",
        "Backward pass skal bruge dem (fx h.T @ dlogits, z1 > 0)",
        "For at spare hukommelse",
        "ReLU kræver det"
      ],
      answer: 1,
      why: "Lokale afledte afhænger af forward-værdierne. Derfor bruger træning mere hukommelse end inferens."
    },
    {
      q: "En skjult enheds z1 er negativ for alle eksempler. Dens vægte får…",
      options: [
        "Store opdateringer",
        "Nul gradient — den er død og forbliver død",
        "Tilfældige opdateringer",
        "Negative opdateringer"
      ],
      answer: 1,
      why: "ReLUs afledte er 0 dér, så ingen skyld flyder tilbage. Lavere læringsrate og god initialisering forebygger det."
    }
  ]
});

add({
  id: "train-mlp",
  unit: 3,
  title: "Træn dit netværk: XOR og spiralen",
  minutes: 40,
  cards: [
    R`<say>Nu har du alle ingredienser: forward pass, tab og backward pass (gradienter). At træne er bare løkken fra gradient descent — med et netværk indeni.</say>
<pre><code>params = init_params(...)
for step in range(steps):
    loss, grads = loss_and_grads(params, X, y)
    for k in params:
        params[k] -= lr * grads[k]</code></pre>
`,
    {
      type: "order",
      q: "Sæt de fire trin i en træningsløkke i rækkefølge:",
      items: [
        "Forward pass: beregn forudsigelser og tab",
        "Backward pass: beregn gradienter",
        "Opdatér hver parameter: p -= lr * grad",
        "Gentag fra start"
      ],
      why: "Forward → backward → opdatér → gentag. Det er hele deep learning i fire linjer."
    },
    R`<h2>To klassiske prøver</h2>
<p><b>XOR</b> (output 1, når præcis ét input er 1) kan <i>ikke</i> løses af en enkelt neuron — det var problemet, der engang bremsede forskningen i neurale netværk. Et skjult lag løser det. <b>Spiralen</b> er et krøllet puslespil, en god stresstest.</p>
<p>Prøv selv med spiralen — hvor mange neuroner skal der til? Hvad sker der, hvis du vælger ReLU?</p>
<viz legeplads-spiral/>`,
    {
      q: "Tabet falder jævnt og skyder så pludselig op til NaN. Mest sandsynlige årsag?",
      options: [
        "For få skridt",
        "Læringsraten er for høj (eller et ustabilt skridt)",
        "For mange skjulte enheder",
        "Etiketterne er heltal"
      ],
      answer: 1,
      why: "Et skridt skyder over; de næste gradienter er enorme; det kører af sporet. Sænk læringsraten eller klip gradienterne."
    },
    "<p>Hjælpefunktionerne <code>loss_and_grads</code>, <code>init_params</code>, <code>predict</code> og <code>make_spiral</code> er givet (åbn «Hjælpekode» i hver opgave og læs dem). Dit job: træningsløkken. Se tabskurven — en sund kurve falder hurtigt og derefter langsomt.</p>"
  ],
  tasks: [
    {
      title: "Løs XOR",
      prompt: "<p>Skriv <code>train(X, y, hidden, lr, steps)</code>, der initialiserer med <code>init_params(X.shape[1], hidden, 2)</code>, kører træningsløkken, plotter tabet og returnerer parametrene. XOR kræver et skjult lag — din test bruger 8 skjulte enheder.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dz1 = (dlogits @ params["W2"].T) * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
def predict(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return (h @ params["W2"] + params["b2"]).argmax(axis=1)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
`,
      starter: R`def train(X, y, hidden, lr, steps):
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    losses = []
    for _ in range(steps):
        pass
    plot(losses, "tab under træning")
    return params
`,
      solution: R`def train(X, y, hidden, lr, steps):
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    losses = []
    for _ in range(steps):
        loss, grads = loss_and_grads(params, X, y)
        for k in params:
            params[k] -= lr * grads[k]
        losses.append(loss)
    plot(losses, "tab under træning")
    return params
`,
      test: R`X = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]]); y = np.array([0, 1, 1, 0])
params = train(X, y, 8, 0.5, 1000)
pred = predict(params, X)
assert np.array_equal(pred, y), f"forudsigelser {pred}, ville have {y}"`,
      hint: "loss, grads = loss_and_grads(params, X, y); og så params[k] -= lr * grads[k] for hver nøgle."
    },
    {
      title: "Lær spiralen",
      prompt: "<p>Samme <code>train</code>-funktion (givet her i hjælpekoden), men nu vælger du indstillingerne. Skriv <code>spiral_accuracy(hidden, lr, steps)</code>, der træner på <code>make_spiral()</code> og returnerer nøjagtigheden. Find indstillinger, der giver <b>≥ 95 %</b>. (Testen bruger din funktion med argumenterne (100, 1.0, 3000) — justér om nødvendigt og kald den med det, der virker i koden nedenfor.)</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dz1 = (dlogits @ params["W2"].T) * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
def predict(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return (h @ params["W2"] + params["b2"]).argmax(axis=1)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
def train(X, y, hidden, lr, steps):
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    losses = []
    for _ in range(steps):
        loss, grads = loss_and_grads(params, X, y)
        for k in params:
            params[k] -= lr * grads[k]
        losses.append(loss)
    plot(losses, "tab under træning")
    return params`,
      starter: R`def spiral_accuracy(hidden, lr, steps):
    X, y = make_spiral()
    pass

print(spiral_accuracy(100, 1.0, 3000))
`,
      solution: R`def spiral_accuracy(hidden, lr, steps):
    X, y = make_spiral()
    params = train(X, y, hidden, lr, steps)
    return float(np.mean(predict(params, X) == y))

print(spiral_accuracy(100, 1.0, 3000))
`,
      test: R`acc = spiral_accuracy(100, 1.0, 3000)
assert acc >= 0.95, f"nøjagtighed {acc:.1%} — prøv flere skjulte enheder, flere skridt eller en anden læringsrate"`,
      hint: "Kald train(X, y, hidden, lr, steps) og sammenlign predict(params, X) med y."
    },
    {
      title: "Hold øje med læringsraten",
      prompt: "<p>Skriv <code>final_loss(lr)</code>, der træner spiral-netværket i 300 skridt med 32 skjulte enheder ved den givne læringsrate og returnerer det endelige tab. Print det for lr = 0.001, 0.1, 1.0, 10.0 og kig: lille = bevæger sig næsten ikke, kæmpestor = ustabil. Det er det mest almindelige, man justerer i virkelige projekter.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dz1 = (dlogits @ params["W2"].T) * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
def predict(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return (h @ params["W2"] + params["b2"]).argmax(axis=1)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
`,
      starter: R`def final_loss(lr):
    X, y = make_spiral()
    params = init_params(2, 32, 3)
    loss = None
    for _ in range(300):
        pass
    return loss

for lr in [0.001, 0.1, 1.0, 10.0]:
    print(lr, final_loss(lr))
`,
      solution: R`def final_loss(lr):
    X, y = make_spiral()
    params = init_params(2, 32, 3)
    loss = None
    for _ in range(300):
        loss, grads = loss_and_grads(params, X, y)
        for k in params:
            params[k] -= lr * grads[k]
    return loss

for lr in [0.001, 0.1, 1.0, 10.0]:
    print(lr, final_loss(lr))
`,
      test: R`a, b = final_loss(0.001), final_loss(0.5)
assert a > 1.0, f"lr=0.001 træner næsten ikke på 300 skridt; tabet skal forblive højt, fik {a:.3f}"
assert b < a, f"lr=0.5 skal ende lavere end lr=0.001 ({b:.3f} mod {a:.3f})"`,
      hint: "Brug samme træningsløkke som før, men returnér det sidste tab."
    }
  ],
  quiz: [
    {
      q: "Hvorfor kan én neuron ikke løse XOR?",
      options: ["Den har brug for mere data", "XOR kan ikke adskilles af én ret linje", "Sigmoid er for svag", "Vægtene er for små"],
      answer: 1,
      why: "(0,0) og (1,1) er klasse 0; (0,1) og (1,0) er klasse 1. Ingen linje deler dem. Et skjult lag bøjer rummet, så en linje kan."
    },
    {
      q: "Tabet falder jævnt og skyder pludselig op til NaN. Mest sandsynlig årsag?",
      options: [
        "For få skridt",
        "Læringsrate for høj (eller et ustabilt skridt)",
        "For mange skjulte enheder",
        "Etiketterne er heltal"
      ],
      answer: 1,
      why: "Et skridt skyder over; de næste gradienter er enorme; det spiraler ud. Sænk læringsraten eller klip gradienter."
    }
  ]
});

add({
  id: "minibatch",
  unit: 3,
  title: "Mini-batches og stokastisk gradient descent",
  minutes: 35,
  cards: [
    R`<say>Indtil nu har hvert skridt brugt <b>alle</b> data. Med en million eksempler er det alt for langsomt pr. skridt. <b>Mini-batch SGD</b> estimerer gradienten ud fra en lille tilfældig skive (fx 32–512 eksempler). Estimatet er støjende, men billigt — og mange støjende skridt slår få perfekte. Støjen hjælper endda med at slippe ud af dårlige steder.</say>
<flow>Alle data (fx 60.000){bl} => bland{p} => små batches (fx 32 stk.){g} => ét skridt pr. batch{o}</flow>
<p><b>Ordforråd:</b> én gennemgang af alle data = én <b>epoke</b>. Hver epoke blander du og går igennem i bidder af <code>batch_size</code>.</p>
<pre><code>for epoch in range(epochs):
    for idx in batches(n, batch_size, rng):
        loss, grads = loss_and_grads(params, X[idx], y[idx])
        update(params, grads)</code></pre>`,
    {
      q: "Du har 1000 eksempler og batchstørrelse 100. Hvor mange opdateringer er én epoke?",
      options: ["1", "10", "100", "1000"],
      answer: 1,
      why: "1000 / 100 = 10 batches, så 10 opdateringer pr. epoke."
    },
    R`<h2>Læringsrate-skema</h2>
<p>Et trick mere: <b>store skridt tidligt</b> for hurtig fremgang, <b>bittesmå skridt sent</b> for at lande præcist. Et populært skema er <b>cosinus-aftagen</b>: <code>lr = lr0 * 0.5 * (1 + cos(pi * t / T))</code> — falder glat fra lr0 til 0.</p>
<tip>Nær et minimum bliver store skridt ved med at skyde over. Mindre skridt lader vægtene falde til ro.</tip>`
  ],
  tasks: [
    {
      title: "En batch-generator",
      prompt: "<p>Skriv <code>batches(n, batch_size, rng)</code>: en generator, der giver arrays af indekser. Bland <code>np.arange(n)</code> med <code>rng.permutation</code>, og giv derefter fortløbende bidder på op til <code>batch_size</code>. Hvert indeks skal forekomme præcis én gang pr. epoke (sidste bid må være mindre).</p>",
      starter: R`import numpy as np

def batches(n, batch_size, rng):
    pass
`,
      solution: R`import numpy as np

def batches(n, batch_size, rng):
    perm = rng.permutation(n)
    for i in range(0, n, batch_size):
        yield perm[i:i + batch_size]
`,
      test: R`rng = np.random.default_rng(0)
chunks = list(batches(10, 4, rng))
assert [len(c) for c in chunks] == [4, 4, 2], f"størrelser {[len(c) for c in chunks]}"
allidx = np.concatenate(chunks)
assert sorted(allidx.tolist()) == list(range(10)), "hvert indeks skal forekomme præcis én gang"
again = np.concatenate(list(batches(10, 4, rng)))
assert not np.array_equal(allidx, again), "skal blande om i hver epoke"`,
      hint: "perm = rng.permutation(n); så for i in range(0, n, batch_size): yield perm[i:i+batch_size]"
    },
    {
      title: "Cosinus-læringsrate",
      prompt: "<p>Skriv <code>cosine_lr(step, total, lr0)</code>, der returnerer <code>lr0 * 0.5 * (1 + cos(pi * step / total))</code>.</p>",
      starter: R`import numpy as np

def cosine_lr(step, total, lr0):
    pass
`,
      solution: R`import numpy as np

def cosine_lr(step, total, lr0):
    return lr0 * 0.5 * (1 + np.cos(np.pi * step / total))
`,
      test: R`assert abs(cosine_lr(0, 100, 1.0) - 1.0) < 1e-12
assert abs(cosine_lr(50, 100, 1.0) - 0.5) < 1e-12
assert abs(cosine_lr(100, 100, 1.0)) < 1e-12
plot([cosine_lr(s, 100, 1.0) for s in range(101)], "learning rate over time")`,
      hint: "Den starter ved lr0, er lr0/2 halvvejs og ender ved 0."
    },
    {
      title: "Træn med mini-batches",
      prompt: "<p>Skriv <code>train_sgd(X, y, hidden, lr0, epochs, batch_size)</code>: mini-batch-træning med cosinus-skemaet (total = antal opdateringer). Brug <code>rng = np.random.default_rng(0)</code> til batches. Returnér parametrene. Kræver ≥ 93 % på spiralen.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dz1 = (dlogits @ params["W2"].T) * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
def predict(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return (h @ params["W2"] + params["b2"]).argmax(axis=1)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
`,
      starter: R`def train_sgd(X, y, hidden, lr0, epochs, batch_size):
    rng = np.random.default_rng(0)
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    n = X.shape[0]
    steps_per_epoch = (n + batch_size - 1) // batch_size
    total = epochs * steps_per_epoch
    step = 0
    # løb gennem epoker og batches
    return params
`,
      solution: R`def train_sgd(X, y, hidden, lr0, epochs, batch_size):
    rng = np.random.default_rng(0)
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    n = X.shape[0]
    steps_per_epoch = (n + batch_size - 1) // batch_size
    total = epochs * steps_per_epoch
    step = 0
    losses = []
    for _ in range(epochs):
        perm = rng.permutation(n)
        for i in range(0, n, batch_size):
            idx = perm[i:i + batch_size]
            lr = lr0 * 0.5 * (1 + np.cos(np.pi * step / total))
            loss, grads = loss_and_grads(params, X[idx], y[idx])
            for k in params:
                params[k] -= lr * grads[k]
            losses.append(loss)
            step += 1
    plot(losses, "tab pr. batch (støjende!)")
    return params
`,
      test: R`X, y = make_spiral()
params = train_sgd(X, y, 100, 1.0, 120, 32)
acc = np.mean(predict(params, X) == y)
assert acc >= 0.93, f"nøjagtighed {acc:.1%}"`,
      hint: "Hver epoke: perm = rng.permutation(n); for hver bid idx: beregn lr fra skemaet, tag loss_and_grads på X[idx], y[idx], opdatér, step += 1."
    }
  ],
  quiz: [
    {
      q: "Hvad er en epoke?",
      options: ["Én parameteropdatering", "Én fuld gennemgang af træningsdata", "Ét lag", "Én batch"],
      answer: 1,
      why: "Med 1000 eksempler og batchstørrelse 100 er en epoke 10 opdateringer."
    },
    {
      q: "Hvorfor lade læringsraten aftage under træningen?",
      options: [
        "Sparer hukommelse",
        "Store skridt for fart tidligt, små skridt for at lande præcist sent",
        "Kun for at undgå overfitting",
        "PyTorch kræver det"
      ],
      answer: 1,
      why: "Nær et minimum skyder store skridt hele tiden over; mindre skridt lader vægtene falde til ro."
    }
  ]
});

add({
  id: "generalize",
  unit: 3,
  title: "Overfitting, validering og regularisering",
  minutes: 35,
  cards: [
    R`<say>Et netværk kan få 100 % på sine træningsdata ved at <b>lære dem udenad</b> — og så fejle på nye data. Det hedder <b>overfitting</b> og er maskinlæringens centrale fare. Det er som at pugge facit til en prøve i stedet for at forstå stoffet.</say>
<p>Træk i epoke-skyderen og se, hvornår træning og validering går fra hinanden:</p>
<viz overfit/>`,
    {
      q: "Træningstabet falder, og valideringstabet stiger. Hvad sker der?",
      options: ["Underfitting", "Overfitting", "Læringsraten er for lav", "Alt er fint"],
      answer: 1,
      why: "Netværket husker træningseksemplerne i stedet for at lære generelle mønstre."
    },
    R`<h2>Tre datasæt</h2>
<ul><li><b>Træningssæt</b> — bruges til at opdatere vægtene.</li>
<li><b>Valideringssæt</b> — bruges til at måle ægte ydeevne og vælge indstillinger.</li>
<li><b>Testsæt</b> — røres <b>én gang</b>, helt til sidst. (Hvis du tuner mod det, bliver det til et valideringssæt og lyver for dig.)</li></ul>
<h2>Værktøjer mod overfitting</h2>
<p><b>Mere data</b> (bedst), <b>mindre netværk</b>, <b>weight decay</b> (L2: læg <code>lam * W</code> til hver vægts gradient, så vægtene trækkes mod nul), <b>dropout</b> og <b>early stopping</b> (stop ved den epoke, hvor valideringstabet var lavest).</p>
<div class="callout"><b>Ærlighedsreglen i forskning:</b> rapportér tal på data, modellen aldrig har trænet på eller er blevet tunet mod. Enhver imponerende påstand, der bryder reglen, er værdiløs. (Husk det, når du taler med investorer.)</div>`,
    {
      q: "Du tunede dine indstillinger ved at kigge på testsættets nøjagtighed. Er tallet ærligt?",
      options: [
        "Ja",
        "Nej: det er sivet ind i dine valg, så det er for optimistisk",
        "Kun for små netværk",
        "Ja, hvis du kun tunede én indstilling"
      ],
      answer: 1,
      why: "Data, du bruger til at tage beslutninger, er ikke længere en ren test. Gem et sidste sæt låst væk."
    }
  ],
  tasks: [
    {
      title: "Opdeling i træning/validering",
      prompt: "<p>Skriv <code>split(X, y, val_frac, seed)</code>, der returnerer <code>(Xtr, ytr, Xva, yva)</code>. Bland med <code>np.random.default_rng(seed).permutation</code>; de sidste <code>val_frac</code> af den blandede rækkefølge er validering. Intet eksempel må være i begge sæt.</p>",
      starter: R`import numpy as np

def split(X, y, val_frac, seed):
    pass
`,
      solution: R`import numpy as np

def split(X, y, val_frac, seed):
    n = len(X)
    perm = np.random.default_rng(seed).permutation(n)
    n_val = int(round(n * val_frac))
    va, tr = perm[:n_val], perm[n_val:]
    return X[tr], y[tr], X[va], y[va]
`,
      test: R`X = np.arange(100).reshape(100, 1).astype(float); y = np.arange(100)
Xtr, ytr, Xva, yva = split(X, y, 0.2, 0)
assert len(Xtr) == 80 and len(Xva) == 20, f"størrelser {len(Xtr)}, {len(Xva)}"
assert not set(ytr.tolist()) & set(yva.tolist()), "overlap mellem træning og validering!"
assert np.array_equal(Xtr[:, 0], ytr) and np.array_equal(Xva[:, 0], yva), "rækkerne i X og y skal passe sammen"
assert sorted(np.concatenate([ytr, yva]).tolist()) == list(range(100))`,
      hint: "perm = rng.permutation(n); tag de første n_val indekser til validering og resten til træning; indeksér både X og y med de samme indekser."
    },
    {
      title: "Weight decay (L2)",
      prompt: "<p>Skriv <code>add_l2(grads, params, lam)</code>, der lægger <code>lam * W</code> til gradienten for hver <b>vægtmatrix</b> (nøgler, der starter med <code>\"W\"</code>) og lader biaser være. Ændr <code>grads</code> direkte og returnér den. (Det er gradienten af straffen <code>0.5 * lam * sum(W²)</code>.)</p>",
      starter: R`import numpy as np

def add_l2(grads, params, lam):
    return grads
`,
      solution: R`import numpy as np

def add_l2(grads, params, lam):
    for k in params:
        if k.startswith("W"):
            grads[k] += lam * params[k]
    return grads
`,
      test: R`params = {"W1": np.array([[1., -2.]]), "b1": np.array([5.])}
grads = {"W1": np.array([[0.1, 0.1]]), "b1": np.array([0.2])}
out = add_l2(grads, params, 0.5)
assert np.allclose(out["W1"], [[0.6, -0.9]]), f"W1-gradient {out['W1']}"
assert np.allclose(out["b1"], [0.2]), "biaser må ikke have weight decay"`,
      hint: "for k in params: if k.startswith('W'): grads[k] += lam * params[k]"
    },
    {
      title: "Early stopping",
      prompt: "<p>Skriv <code>early_stop(val_losses, patience)</code>. Gå gennem valideringstabene epoke for epoke, og hold styr på det bedste (laveste). Stop så snart <code>patience</code> epoker er gået siden det bedste. Returnér <b>indekset på den bedste epoke</b> fundet før stop.</p>",
      starter: R`def early_stop(val_losses, patience):
    pass
`,
      solution: R`def early_stop(val_losses, patience):
    best_i, best = 0, float("inf")
    for i, v in enumerate(val_losses):
        if v < best:
            best, best_i = v, i
        elif i - best_i >= patience:
            break
    return best_i
`,
      test: R`assert early_stop([5, 4, 3, 3.5, 3.6, 3.7, 2], 2) == 2, "skal stoppe efter 2 dårlige epoker og returnere den bedste indtil videre (indeks 2)"
assert early_stop([5, 4, 3, 2, 1], 3) == 4
assert early_stop([1, 2, 3, 4], 1) == 0`,
      hint: "Husk den bedste værdi og dens indeks; hvis i - best_i >= patience, så break."
    }
  ],
  quiz: [
    {
      q: "Træningstabet falder og valideringstabet stiger. Hvad sker der?",
      options: ["Underfitting", "Overfitting", "Læringsraten er for lav", "Alt er fint"],
      answer: 1,
      why: "Netværket husker træningseksemplerne i stedet for at lære generelle mønstre."
    },
    {
      q: "Du tunede dine indstillinger ved at se på testsættets nøjagtighed. Er tallet ærligt?",
      options: [
        "Ja",
        "Nej: det er sivet ind i dine valg, så det er optimistisk",
        "Kun for små netværk",
        "Ja, hvis du kun tunede én indstilling"
      ],
      answer: 1,
      why: "Alle data, der bruges til at træffe beslutninger, holder op med at være en ren test. Gem et sidste sæt låst væk."
    }
  ]
});

add({
  id: "optimizers",
  unit: 3,
  title: "Bedre optimerere: momentum og Adam",
  minutes: 35,
  cards: [
    R`<say>Almindelig gradient descent har <b>ingen hukommelse</b>. Bedre optimerere husker tidligere gradienter. Se tre løbere i samme smalle dal — hvem er først i mål?</say>
<viz optimerer/>`,
    R`<h2>Momentum: en tung kugle ned ad bakke</h2>
<p>Opdateringen samler <b>fart</b>: den bygger hastighed op langs ensartede retninger og udjævner støj.</p>
<pre><code>v = beta * v + grad
param -= lr * v          # beta ≈ 0.9</code></pre>
<h2>Adam: en egen skridtstørrelse til hver vægt</h2>
<p><b>Adam</b> (standard i det meste af moderne deep learning) holder to løbende gennemsnit pr. parameter — gennemsnittet af gradienten (<code>m</code>) og af dens kvadrat (<code>v</code>) — og dividerer det ene med kvadratroden af det andet:</p>
<pre><code>m = b1*m + (1-b1)*g
v = b2*v + (1-b2)*g*g
mhat = m / (1 - b1**t)        # bias-korrektion (m, v starter ved 0)
vhat = v / (1 - b2**t)
param -= lr * mhat / (sqrt(vhat) + eps)     # b1=.9, b2=.999, eps=1e-8</code></pre>`,
    {
      q: "Hvorfor bruger Adam bias-korrektion?",
      options: [
        "For at undgå overfitting",
        "m og v starter ved nul, så tidlige estimater er for små",
        "For at fremskynde matmul",
        "Den har ikke brug for det"
      ],
      answer: 1,
      why: "Tidligt trækkes de løbende gennemsnit mod deres nulstart; at dividere med (1 − beta^t) retter det."
    },
    R`<tip><b>Praktisk fakta:</b> ved allerførste skridt flytter Adam hver vægt omkring <code>lr</code> i retning af <code>-sign(g)</code>, uanset hvor stor gradienten var. Adams lr er typisk 1e-3 til 1e-4 — meget mindre end SGD's.</tip>
<p>Vi skriver dem som små klasser med en <code>step(params, grads)</code>-metode, der opdaterer arrays på stedet — samme form som <code>torch.optim</code>.</p>`
  ],
  tasks: [
    {
      title: "SGD med momentum",
      prompt: "<p>Færdiggør <code>class Momentum</code>: <code>__init__(self, lr, beta=0.9)</code> og <code>step(self, params, grads)</code>. Hold en hastighed pr. parameternavn (start ved 0): <code>v = beta*v + grad; param -= lr*v</code>. Opdatér arrays <b>på stedet</b> (<code>params[k] -= ...</code>).</p>",
      starter: R`import numpy as np

class Momentum:
    def __init__(self, lr, beta=0.9):
        self.lr, self.beta = lr, beta
        self.v = {}

    def step(self, params, grads):
        pass
`,
      solution: R`import numpy as np

class Momentum:
    def __init__(self, lr, beta=0.9):
        self.lr, self.beta = lr, beta
        self.v = {}

    def step(self, params, grads):
        for k in params:
            v = self.beta * self.v.get(k, 0.0) + grads[k]
            self.v[k] = v
            params[k] -= self.lr * v
`,
      test: R`opt = Momentum(0.1, 0.9)
params = {"w": np.array([0.0])}
g = {"w": np.array([1.0])}
opt.step(params, g)
assert np.allclose(params["w"], -0.1), f"efter skridt 1: {params['w']}"
opt.step(params, g)
assert np.allclose(params["w"], -0.29), f"efter skridt 2 skal være -0.29 (hastighed 1.9), fik {params['w']}"`,
      hint: "v = beta * gammel_v + grad (gammel_v er 0 først); så params[k] -= lr * v. Gem v igen."
    },
    {
      title: "Adam",
      prompt: "<p>Færdiggør <code>class Adam</code> med <code>step(self, params, grads)</code> efter formlerne ovenfor (med bias-korrektion; <code>t</code> tæller skridt fra 1). Opdatering på stedet.</p>",
      starter: R`import numpy as np

class Adam:
    def __init__(self, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8):
        self.lr, self.b1, self.b2, self.eps = lr, b1, b2, eps
        self.m, self.v, self.t = {}, {}, 0

    def step(self, params, grads):
        self.t += 1
        pass
`,
      solution: R`import numpy as np

class Adam:
    def __init__(self, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8):
        self.lr, self.b1, self.b2, self.eps = lr, b1, b2, eps
        self.m, self.v, self.t = {}, {}, 0

    def step(self, params, grads):
        self.t += 1
        for k in params:
            g = grads[k]
            m = self.b1 * self.m.get(k, 0.0) + (1 - self.b1) * g
            v = self.b2 * self.v.get(k, 0.0) + (1 - self.b2) * g * g
            self.m[k], self.v[k] = m, v
            mhat = m / (1 - self.b1 ** self.t)
            vhat = v / (1 - self.b2 ** self.t)
            params[k] -= self.lr * mhat / (np.sqrt(vhat) + self.eps)
`,
      test: R`opt = Adam(lr=0.1)
params = {"w": np.array([1.0, 1.0])}
opt.step(params, {"w": np.array([2.0, -4.0])})
assert np.allclose(params["w"], [0.9, 1.1], atol=1e-6), f"første skridt skal flytte ca. lr mod fortegnet: {params['w']}"
# minimér sum(p^2)
opt = Adam(lr=0.1)
p = {"p": np.array([3.0, -2.0])}
for _ in range(300):
    opt.step(p, {"p": 2 * p["p"]})
assert np.all(np.abs(p["p"]) < 0.05), f"Adam konvergerede ikke: {p['p']}"`,
      hint: "m og v er dictionaries efter navn (start ved 0). Bias-korrigér med (1 - b**t), og så params[k] -= lr * mhat / (sqrt(vhat) + eps)."
    },
    {
      title: "Træn spiralen med Adam",
      prompt: "<p>Brug den givne <code>Adam</code> til at træne spiral-netværket: skriv <code>train_adam(X, y, steps)</code> (fuld batch, 64 skjulte, <code>Adam(lr=0.02)</code>), der returnerer parametrene. Læg mærke til, hvor få skridt det kræver sammenlignet med almindelig gradient descent.</p>",
      setup: R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
def init_params(n_in, n_hid, n_out, seed=0):
    rng = np.random.default_rng(seed)
    return {"W1": rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in), "b1": np.zeros(n_hid),
            "W2": rng.normal(size=(n_hid, n_out)) * np.sqrt(2.0 / n_hid), "b2": np.zeros(n_out)}
def loss_and_grads(params, X, y):
    n = X.shape[0]
    z1 = X @ params["W1"] + params["b1"]
    h = np.maximum(z1, 0)
    logits = h @ params["W2"] + params["b2"]
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    dlogits = p.copy(); dlogits[np.arange(n), y] -= 1; dlogits /= n
    dW2 = h.T @ dlogits; db2 = dlogits.sum(axis=0)
    dz1 = (dlogits @ params["W2"].T) * (z1 > 0)
    dW1 = X.T @ dz1; db1 = dz1.sum(axis=0)
    return loss, {"W1": dW1, "b1": db1, "W2": dW2, "b2": db2}
def predict(params, X):
    h = np.maximum(X @ params["W1"] + params["b1"], 0)
    return (h @ params["W2"] + params["b2"]).argmax(axis=1)
def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
class Adam:
    def __init__(self, lr=1e-3, b1=0.9, b2=0.999, eps=1e-8):
        self.lr, self.b1, self.b2, self.eps = lr, b1, b2, eps
        self.m, self.v, self.t = {}, {}, 0
    def step(self, params, grads):
        self.t += 1
        for k in params:
            g = grads[k]
            m = self.b1 * self.m.get(k, 0.0) + (1 - self.b1) * g
            v = self.b2 * self.v.get(k, 0.0) + (1 - self.b2) * g * g
            self.m[k], self.v[k] = m, v
            params[k] -= self.lr * (m / (1 - self.b1 ** self.t)) / (np.sqrt(v / (1 - self.b2 ** self.t)) + self.eps)`,
      starter: R`def train_adam(X, y, steps):
    params = init_params(2, 64, 3)
    opt = Adam(lr=0.02)
    losses = []
    for _ in range(steps):
        pass
    plot(losses, "Adam-tab")
    return params
`,
      solution: R`def train_adam(X, y, steps):
    params = init_params(2, 64, 3)
    opt = Adam(lr=0.02)
    losses = []
    for _ in range(steps):
        loss, grads = loss_and_grads(params, X, y)
        opt.step(params, grads)
        losses.append(loss)
    plot(losses, "Adam-tab")
    return params
`,
      test: R`X, y = make_spiral()
params = train_adam(X, y, 600)
acc = np.mean(predict(params, X) == y)
assert acc >= 0.95, f"nøjagtighed {acc:.1%} efter 600 Adam-skridt"`,
      hint: "loss, grads = loss_and_grads(params, X, y); opt.step(params, grads)."
    }
  ],
  quiz: [
    {
      q: "Hvorfor bruger Adam bias-korrektion?",
      options: [
        "For at undgå overfitting",
        "m og v starter ved nul, så tidlige estimater er for små",
        "For at fremskynde matmul",
        "Den har ikke brug for det"
      ],
      answer: 1,
      why: "Tidligt trækkes de løbende gennemsnit mod deres nulstart; at dividere med (1 − beta^t) retter det."
    },
    {
      q: "Typiske læringsrater: Adam vs. almindelig SGD?",
      options: [
        "Adam ~1e-3, SGD ~1e-1",
        "De er ens",
        "Adam er større",
        "Læringsraten betyder ikke noget for Adam"
      ],
      answer: 0,
      why: "Adam normaliserer skridtstørrelserne efter gradientens størrelse, så dens lr er meget mindre, ofte 1e-3 eller 3e-4."
    }
  ]
});

add({
  id: "conv",
  unit: 3,
  title: "Foldninger: at se billeder",
  minutes: 35,
  cards: [
    R`<say>Et billede har struktur: nabopixels hænger sammen, og en kat er en kat, uanset hvor i billedet den sidder. Et almindeligt lag ignorerer alt det — det behandler en cifferes 784 pixels som 784 urelaterede tal. En <b>foldning</b> bruger en lille mængde vægte (en <b>kerne</b>, fx 3×3) og <b>glider</b> den hen over billedet.</say>
<viz foldning/>`,
    {
      q: "28×28-input, 5×5-kerne, ingen padding, stride 1. Hvor stort er outputtet?",
      options: ["28", "24", "23", "5"],
      answer: 1,
      why: "28 − 5 + 1 = 24."
    },
    R`<h2>Formlen og den store idé</h2>
<pre><code>ud[i, j] = sum over a, b af  billede[i+a, j+b] * kerne[a, b]</code></pre>
<p>Samme vægte overalt = <b>langt færre parametre</b> og evnen til at finde et mønster hvor som helst. En kerne som <code>[[1,0,-1],[1,0,-1],[1,0,-1]]</code> lyser op på lodrette kanter. I et rigtigt CNN <i>lærer</i> man kernerne i stedet for at designe dem: tidlige lag finder kanter, senere teksturer, så dele, så objekter.</p>
<p>Outputstørrelse for input n, kerne k, padding p og stride s: <code>(n + 2p - k) // s + 1</code>.</p>
<flow>kanter{g} => teksturer{bl} => dele{p} => objekter (en kat!){o}</flow>
<p><b>Max pooling</b> formindsker billedet ved at beholde maksimum i hver 2×2-blok — det bevarer «var mønstret her?» og kasserer den præcise position.</p>
<p style="color:var(--dim)">(Biblioteker beregner «foldning» uden at vende kernen — teknisk set krydskorrelation. Alle siger bare foldning. Det gør vi også.)</p>`,
    {
      q: "Hvorfor har et foldningslag langt færre parametre end et fuldt forbundet lag på et billede?",
      options: [
        "Det ignorerer de fleste pixels",
        "Den samme lille kerne genbruges på alle positioner",
        "Det bruger tynde billeder",
        "Det har ingen bias"
      ],
      answer: 1,
      why: "En 3×3-kerne har 9 vægte, uanset hvor stort billedet er, og den finder sit mønster overalt."
    }
  ],
  tasks: [
    {
      title: "Outputstørrelse",
      prompt: "<p>Skriv <code>conv_out_size(n, k, p, s)</code> efter formlen ovenfor.</p>",
      starter: R`def conv_out_size(n, k, p, s):
    pass
`,
      solution: R`def conv_out_size(n, k, p, s):
    return (n + 2 * p - k) // s + 1
`,
      test: R`assert conv_out_size(28, 3, 0, 1) == 26
assert conv_out_size(28, 3, 1, 1) == 28
assert conv_out_size(32, 5, 2, 2) == 16`,
      hint: "(n + 2*p - k) // s + 1"
    },
    {
      title: "Foldning i hånden",
      prompt: "<p>Skriv <code>conv2d(img, kernel)</code>: 2-D-arrays, ingen padding, stride 1 («valid» foldning). Outputform <code>(H-kh+1, W-kw+1)</code>. Brug løkker over outputpositioner og en NumPy-gang-og-sum for hvert vindue.</p>",
      starter: R`import numpy as np

def conv2d(img, kernel):
    H, W = img.shape
    kh, kw = kernel.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    return out
`,
      solution: R`import numpy as np

def conv2d(img, kernel):
    H, W = img.shape
    kh, kw = kernel.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(img[i:i + kh, j:j + kw] * kernel)
    return out
`,
      test: R`img = np.arange(16, dtype=float).reshape(4, 4)
k = np.array([[1., 0.], [0., -1.]])
out = conv2d(img, k)
assert out.shape == (3, 3), f"form {out.shape}"
assert np.allclose(out, -5.0), f"hvert vindue er a - (a+5) = -5, fik {out}"
edge = np.zeros((6, 6)); edge[:, 3:] = 1.0
vk = np.array([[1., 0., -1.]] * 3)
resp = conv2d(edge, vk)
assert np.abs(resp[:, 0]).sum() == 0 and np.abs(resp[:, 1]).sum() > 0, "den lodrette kant-kerne må kun reagere nær kanten"`,
      hint: "For hvert (i, j): out[i, j] = np.sum(img[i:i+kh, j:j+kw] * kernel)."
    },
    {
      title: "Max pooling",
      prompt: "<p>Skriv <code>maxpool2(img)</code>, der halverer hver dimension ved at tage maksimum af hver ikke-overlappende 2×2-blok (antag lige højde og bredde). Prøv <code>reshape</code> til (H/2, 2, W/2, 2) og <code>.max(axis=(1, 3))</code>.</p>",
      starter: R`import numpy as np

def maxpool2(img):
    pass
`,
      solution: R`import numpy as np

def maxpool2(img):
    H, W = img.shape
    return img.reshape(H // 2, 2, W // 2, 2).max(axis=(1, 3))
`,
      test: R`img = np.array([[1, 2, 5, 0], [3, 4, 1, 1], [0, 0, 9, 8], [1, 0, 7, 6]], dtype=float)
assert np.array_equal(maxpool2(img), [[4, 5], [1, 9]]), f"fik {maxpool2(img)}"`,
      hint: "img.reshape(H//2, 2, W//2, 2).max(axis=(1, 3)) samler pixels i 2×2-blokke."
    }
  ],
  quiz: [
    {
      q: "Hvorfor har et foldningslag langt færre parametre end et fuldt forbundet lag på et billede?",
      options: [
        "Det ignorerer de fleste pixels",
        "Den samme lille kerne genbruges på alle positioner",
        "Det bruger tynde billeder",
        "Det har ingen bias"
      ],
      answer: 1,
      why: "En 3×3-kerne har 9 vægte uanset billedets størrelse, og den finder sit mønster overalt."
    },
    {
      q: "28×28-input, 5×5-kerne, ingen padding, stride 1. Outputstørrelse?",
      options: ["28", "24", "23", "5"],
      answer: 1,
      why: "28 − 5 + 1 = 24."
    }
  ]
});
})();
