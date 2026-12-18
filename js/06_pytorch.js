// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "torch-basics",
  unit: 6,
  title: "PyTorch-tensorer og autograd",
  minutes: 40,
  cards: [
    "<warn><b>Disse opgaver kører uden for browseren.</b> To nemme veje: (1) <b>Google Colab</b> — åbn colab.research.google.com, lav en ny notebook, indsæt koden i en celle og tryk Shift+Enter (Runtime → Change runtime type → GPU giver en gratis GPU). (2) Din egen pc: <code>pip install torch torchvision</code>, gem koden som en <code>.py</code>-fil og kør <code>python fil.py</code>. Tryk «Jeg har kørt den og forstået den», når du har set outputtet og kan forklare hver linje. <b>Ændr så noget og forudsig, hvad der sker</b> — det er dér, læringen sker.</warn>",
    R`<say>PyTorch er, rent begrebsmæssigt, <b>præcis det, du selv har bygget</b>: en <code>Tensor</code> er en <code>Value</code>, der rummer et helt array i stedet for ét tal; <code>.backward()</code> går baglæns gennem den optagne graf; og <code>.grad</code> rummer resultatet. Oven i det får du GPU-understøttelse, tusindvis af optimerede operationer og færdige lag.</say>
<table class="t"><tr><th>Din motor</th><th>PyTorch</th></tr><tr><td><code>Value(2.0)</code></td><td><code>torch.tensor(2.0, requires_grad=True)</code></td></tr><tr><td><code>L.backward()</code></td><td><code>L.backward()</code></td></tr><tr><td><code>a.grad</code></td><td><code>a.grad</code></td></tr><tr><td>enkelte tal</td><td>hele arrays, på CPU eller GPU</td></tr></table>`,
    R`<h2>De vigtigste byggesten</h2>
<ul><li><code>torch.tensor(...)</code>, <code>torch.randn(form)</code>, <code>torch.zeros(form)</code>: lav tensorer. Samme formregler som NumPy.</li>
<li><code>requires_grad=True</code>: «optag operationer på denne, så jeg kan differentiere».</li>
<li><code>loss.backward()</code>: fylder <code>.grad</code> på hver sådan tensor. Gradienter <i>akkumulerer</i>, så nulstil dem hvert skridt (<code>opt.zero_grad()</code>).</li>
<li><code>with torch.no_grad():</code>: regn uden at optage (parameteropdateringer, evaluering).</li>
<li><code>x.to("cuda")</code>: flyt til GPU'en. Model og data skal være på samme enhed.</li></ul>`,
    {
      q: "Hvorfor pakker vi parameteropdateringer ind i <code>torch.no_grad()</code>?",
      options: [
        "Kun for hastighed",
        "Selve opdateringen skal ikke optages som en del af beregningsgrafen",
        "Kræves på CPU'er",
        "For at undgå NaN"
      ],
      answer: 1,
      why: "Ellers ville PyTorch spore opdateringen, og grafen ville vokse for evigt (og in-place-opdateringer af blade giver fejl)."
    }
  ],
  tasks: [
    {
      title: "Autograd giver dine tal",
      prompt: "<p>Kør dette. Gradienterne skal matche dine håndregnede værdier og din egen <code>Value</code>-motor (6, −4, −2, 4). Ændr derefter tallene og tjek én i hånden.</p>",
      manual: true,
      starter: R`import torch

a = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(-3.0, requires_grad=True)
c = torch.tensor(10.0, requires_grad=True)
d = torch.tensor(-2.0, requires_grad=True)
L = (a * b + c) * d
L.backward()
print("L =", L.item())
print("grads:", a.grad.item(), b.grad.item(), c.grad.item(), d.grad.item())

x = torch.randn(3, 4)
w = torch.randn(4, 2, requires_grad=True)
y = (x @ w).relu().sum()
y.backward()
print(w.grad.shape, x.dtype, x.device)
`,
      hint: ""
    },
    {
      title: "Lineær regression med autograd",
      prompt: "<p>Samme stregtilpasning som du lavede med håndskrevne gradienter, men nu regner PyTorch dem. Tjek, at du får w ≈ 3, b ≈ 2. Prøv at fjerne de to <code>.zero_()</code>-linjer og se, hvad der går i stykker — og forklar hvorfor.</p>",
      manual: true,
      starter: R`import torch
torch.manual_seed(0)
x = torch.rand(200, 1) * 2 - 1
y = 3 * x + 2 + 0.1 * torch.randn(200, 1)

w = torch.zeros(1, 1, requires_grad=True)
b = torch.zeros(1, requires_grad=True)
lr = 0.1
for step in range(500):
    pred = x @ w + b
    loss = ((pred - y) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        w -= lr * w.grad
        b -= lr * b.grad
        w.grad.zero_()
        b.grad.zero_()
print(w.item(), b.item(), loss.item())
`,
      hint: ""
    },
    {
      title: "Kryds-tjek mod din NumPy-backprop",
      prompt: "<p>Professionelle gør det hele tiden: sammenlign din egen gradientkode med frameworkets. Dette kører 2-lags MLP-gradienten fra enhed 3 både i NumPy og i PyTorch. De udskrevne forskelle skal være ~1e-9 eller mindre. Skriver du nogensinde et nyt lag, er det her testen.</p>",
      manual: true,
      starter: R`import numpy as np, torch
import torch.nn.functional as F

rng = np.random.default_rng(0)
X = rng.normal(size=(10, 4)); y = rng.integers(0, 3, 10)
P = {"W1": rng.normal(size=(4, 6)) * 0.7, "b1": rng.normal(size=6) * 0.1,
     "W2": rng.normal(size=(6, 3)) * 0.7, "b2": rng.normal(size=3) * 0.1}

# ---- your NumPy version (Part 3) ----
n = len(y)
z1 = X @ P["W1"] + P["b1"]; h = np.maximum(z1, 0)
logits = h @ P["W2"] + P["b2"]
e = np.exp(logits - logits.max(1, keepdims=True)); p = e / e.sum(1, keepdims=True)
dl = p.copy(); dl[np.arange(n), y] -= 1; dl /= n
g = {"W2": h.T @ dl, "b2": dl.sum(0)}
dz1 = (dl @ P["W2"].T) * (z1 > 0)
g["W1"] = X.T @ dz1; g["b1"] = dz1.sum(0)

# ---- PyTorch does it for you ----
T = {k: torch.tensor(v, requires_grad=True) for k, v in P.items()}
tx = torch.tensor(X)
out = torch.relu(tx @ T["W1"] + T["b1"]) @ T["W2"] + T["b2"]
loss = F.cross_entropy(out, torch.tensor(y))
loss.backward()
for k in P:
    print(k, "max difference:", np.abs(T[k].grad.numpy() - g[k]).max())
`,
      hint: ""
    }
  ],
  quiz: [
    {
      q: "Hvad er hovedforskellen på din Value-klasse og torch.Tensor?",
      options: [
        "De regner forskellig matematik",
        "Tensor rummer hele arrays og kører på GPU'er med tusindvis af optimerede operationer — samme autograd-idé",
        "Tensor kan ikke beregne gradienter",
        "Value er hurtigere"
      ],
      answer: 1,
      why: "Samme algoritme (reverse-mode autodiff). PyTorch er den industrielle version."
    },
    {
      q: "Hvorfor pakke parameteropdateringer ind i torch.no_grad()?",
      options: [
        "Kun hastighed",
        "Opdatering af vægte må ikke selv optages som del af beregningsgrafen",
        "Kræves på CPU'er",
        "For at undgå NaN"
      ],
      answer: 1,
      why: "Ellers ville PyTorch spore opdateringen, og grafen ville vokse uendeligt (og in-place-opdateringer af blad-tensorer giver fejl)."
    }
  ]
});

add({
  id: "torch-train",
  unit: 6,
  title: "nn.Module og træningsløkken",
  minutes: 50,
  cards: [
    "<warn><b>Disse opgaver kører uden for browseren.</b> To nemme veje: (1) <b>Google Colab</b> — åbn colab.research.google.com, lav en ny notebook, indsæt koden i en celle og tryk Shift+Enter (Runtime → Change runtime type → GPU giver en gratis GPU). (2) Din egen pc: <code>pip install torch torchvision</code>, gem koden som en <code>.py</code>-fil og kør <code>python fil.py</code>. Tryk «Jeg har kørt den og forstået den», når du har set outputtet og kan forklare hver linje. <b>Ændr så noget og forudsig, hvad der sker</b> — det er dér, læringen sker.</warn>",
    R`<say>PyTorch giver dig byggeklodser, så du sjældent selv skriver backprop eller optimerere. Træning i PyTorch er altid det samme <b>fem-liners hjerteslag</b>:</say>
<pre><code>opt.zero_grad()                      # 1. nulstil gamle gradienter
loss = loss_fn(model(x), y)          # 2. frem + tab
loss.backward()                      # 3. baglæns
opt.step()                           # 4. opdatér vægtene</code></pre>
<flow>zero_grad{r} => forward + tab{g} => backward{p} => step{bl}</flow>`,
    {
      type: "order",
      q: "Sæt PyTorch-træningsskridtet i rækkefølge:",
      items: ["opt.zero_grad()", "loss = loss_fn(model(x), y)", "loss.backward()", "opt.step()"],
      why: "Nulstil → frem og tab → baglæns → opdatér. Glemmer du zero_grad(), hober gradienterne sig op."
    },
    R`<h2>Værktøjskassen</h2>
<ul><li><code>nn.Linear(ind, ud)</code>: et lag med vægte og bias. <code>nn.ReLU()</code>, <code>nn.Dropout(p)</code>, <code>nn.LayerNorm(d)</code>.</li>
<li><code>nn.Sequential(...)</code> kæder lag; en egen <code>class Net(nn.Module)</code> med <code>forward</code> giver fuld kontrol.</li>
<li><code>nn.CrossEntropyLoss()</code> tager rå logits og heltalsetiketter (softmax er bygget ind).</li>
<li><code>torch.optim.Adam(model.parameters(), lr=...)</code>.</li>
<li><code>model.train()</code> / <code>model.eval()</code> tænder/slukker dropout osv. Brug <code>with torch.no_grad():</code> ved evaluering.</li></ul>`,
    {
      q: "Hvad gør <code>model.eval()</code>?",
      options: [
        "Evaluerer nøjagtigheden",
        "Skifter lag som dropout til inferens-opførsel",
        "Fryser alle vægte",
        "Flytter den til GPU'en"
      ],
      answer: 1,
      why: "Dropout skal være slukket ved test. (eval() stopper ikke gradienter; brug torch.no_grad() til det.)"
    }
  ],
  tasks: [
    {
      title: "Spiralen, i PyTorch",
      prompt: "<p>Dit netværk fra enhed 3 i 12 linjer. Sammenlign, hvor meget kode du sparede. Eksperimentér derefter: ændr bredden, fjern en ReLU (hvad sker der?), prøv <code>lr=0.1</code> og <code>lr=1e-4</code>.</p>",
      manual: true,
      starter: R`import numpy as np, torch, torch.nn as nn
torch.manual_seed(0)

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

X, y = make_spiral()
X = torch.tensor(X, dtype=torch.float32); y = torch.tensor(y)

model = nn.Sequential(nn.Linear(2, 64), nn.ReLU(), nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 3))
opt = torch.optim.Adam(model.parameters(), lr=0.01)
loss_fn = nn.CrossEntropyLoss()

for step in range(1001):
    opt.zero_grad()
    loss = loss_fn(model(X), y)
    loss.backward()
    opt.step()
    if step % 200 == 0:
        acc = (model(X).argmax(1) == y).float().mean().item()
        print(f"step {step:4d}  loss {loss.item():.4f}  accuracy {acc:.1%}")
`,
      hint: ""
    },
    {
      title: "Et rigtigt eksperiment: eget Module, validering, dropout",
      prompt: "<p>Sådan ser rigtige eksperimenter ud: en <code>Module</code>-klasse, en træning/validering-opdeling, mini-batches med <code>DataLoader</code> og evaluering i <code>eval()</code>-tilstand. Kør den og svar så: slår validerings-nøjagtigheden med dropout 0,3 den med dropout 0,0? Kør 3 seeds, før du tror på nogen forskel — støj er virkelig.</p>",
      manual: true,
      starter: R`import numpy as np, torch, torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader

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

class Net(nn.Module):
    def __init__(self, hidden=128, p_drop=0.0):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(2, hidden), nn.ReLU(), nn.Dropout(p_drop),
                                 nn.Linear(hidden, hidden), nn.ReLU(), nn.Dropout(p_drop),
                                 nn.Linear(hidden, 3))
    def forward(self, x):
        return self.net(x)

def run(p_drop, seed, epochs=60):
    torch.manual_seed(seed)
    X, y = make_spiral(n=200, seed=seed)
    X = torch.tensor(X, dtype=torch.float32); y = torch.tensor(y)
    perm = torch.randperm(len(X)); cut = int(0.8 * len(X))
    tr, va = perm[:cut], perm[cut:]
    loader = DataLoader(TensorDataset(X[tr], y[tr]), batch_size=32, shuffle=True)
    model = Net(p_drop=p_drop)
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)
    loss_fn = nn.CrossEntropyLoss()
    for _ in range(epochs):
        model.train()
        for xb, yb in loader:
            opt.zero_grad(); loss_fn(model(xb), yb).backward(); opt.step()
    model.eval()
    with torch.no_grad():
        return (model(X[va]).argmax(1) == y[va]).float().mean().item()

for p in [0.0, 0.3]:
    accs = [run(p, s) for s in range(3)]
    print(f"dropout {p}: validation accuracy per seed {[round(a, 3) for a in accs]}  mean {np.mean(accs):.3f}")
`,
      hint: ""
    },
    {
      title: "Gem, indlæs og forudsig",
      prompt: "<p>En trænet model er bare en dictionary af arrays. Gem den, indlæs den i en ny model, og bekræft, at forudsigelserne er identiske. Sådan sender man en model afsted.</p>",
      manual: true,
      starter: R`import torch, torch.nn as nn
torch.manual_seed(0)

def make():
    return nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))

a = make()
torch.save(a.state_dict(), "model.pt")

b = make()                      # a fresh model with different random weights
x = torch.randn(5, 2)
print("before loading, same output?", torch.allclose(a(x), b(x)))
b.load_state_dict(torch.load("model.pt", weights_only=True))
print("after loading,  same output?", torch.allclose(a(x), b(x)))
print({k: tuple(v.shape) for k, v in b.state_dict().items()})
`,
      hint: ""
    }
  ],
  quiz: [
    {
      q: "Hvorfor kalde optimizer.zero_grad() hvert skridt?",
      options: [
        "Sparer hukommelse",
        "backward() akkumulerer i .grad, så gamle gradienter skal ryddes",
        "Det nulstiller vægtene",
        "Det er valgfrit"
      ],
      answer: 1,
      why: "Samme grund til, at din egen Value-motor skulle have grad = 0 før hvert backward."
    },
    {
      q: "Hvad gør model.eval()?",
      options: [
        "Evaluerer nøjagtighed",
        "Skifter lag som dropout til inferens-opførsel",
        "Fryser alle vægte",
        "Flytter den til GPU'en"
      ],
      answer: 1,
      why: "Dropout skal være slået fra ved test. (eval() stopper ikke gradienter; brug torch.no_grad() til det.)"
    }
  ]
});

add({
  id: "torch-vision",
  unit: 6,
  title: "Læs cifre: en MLP og en CNN på MNIST",
  minutes: 50,
  cards: [
    "<warn><b>Disse opgaver kører uden for browseren.</b> To nemme veje: (1) <b>Google Colab</b> — åbn colab.research.google.com, lav en ny notebook, indsæt koden i en celle og tryk Shift+Enter (Runtime → Change runtime type → GPU giver en gratis GPU). (2) Din egen pc: <code>pip install torch torchvision</code>, gem koden som en <code>.py</code>-fil og kør <code>python fil.py</code>. Tryk «Jeg har kørt den og forstået den», når du har set outputtet og kan forklare hver linje. <b>Ændr så noget og forudsig, hvad der sker</b> — det er dér, læringen sker.</warn>",
    R`<say><b>MNIST</b> er 70.000 håndskrevne cifre (28×28 pixels) — «hello world» for billedmodeller. Du træner to modeller og sammenligner: en almindelig MLP på fladgjorte pixels (~97–98 %) og et lille <b>foldningsnetværk</b> (~99 %) — foldningslektionen fra enhed 3, nu lært automatisk.</say>
<flow>Billede (1, 28, 28){g} => Conv + ReLU + Pool{bl} => Conv + ReLU + Pool{bl} => Flatten{p} => Linear + ReLU{p} => 10 klasser{o}</flow>`,
    R`<p>Brug en GPU, hvis du har en (Colab: Runtime → Change runtime type → T4 GPU). På CPU går det stadig på et par minutter.</p>
<p>Nye brikker: <code>torchvision.datasets.MNIST</code> henter data; <code>nn.Conv2d(ind_kanaler, ud_kanaler, kerne)</code>; <code>nn.MaxPool2d(2)</code>; <code>nn.Flatten()</code>. Formregnskab er hovedfærdigheden — koden printer former, så du kan følge med.</p>`,
    {
      q: "Hvorfor slår en CNN normalt en MLP på billeder med færre parametre?",
      options: [
        "Den træner længere",
        "Foldninger deler vægte på tværs af positioner og udnytter lokal struktur",
        "Den bruger en bedre optimerer",
        "Den ignorerer de fleste pixels"
      ],
      answer: 1,
      why: "Vægtdeling (translationsækvivarians) er et stærkt indbygget gæt, som tilfældigvis passer på billeder."
    }
  ],
  tasks: [
    {
      title: "MNIST med en MLP",
      prompt: "<p>Træn og rapportér testnøjagtigheden. Svar så: hvor mange parametre har den? (<code>sum(p.numel() for p in model.parameters())</code>; du skrev formlen i enhed 1.)</p>",
      manual: true,
      starter: R`import torch, torch.nn as nn
from torchvision import datasets, transforms
from torch.utils.data import DataLoader

dev = "cuda" if torch.cuda.is_available() else "cpu"
tf = transforms.ToTensor()
train = datasets.MNIST("data", train=True, download=True, transform=tf)
test = datasets.MNIST("data", train=False, download=True, transform=tf)
train_dl = DataLoader(train, batch_size=128, shuffle=True)
test_dl = DataLoader(test, batch_size=1000)

model = nn.Sequential(nn.Flatten(), nn.Linear(784, 256), nn.ReLU(), nn.Linear(256, 10)).to(dev)
opt = torch.optim.Adam(model.parameters(), lr=1e-3)
loss_fn = nn.CrossEntropyLoss()
print("parameters:", sum(p.numel() for p in model.parameters()))

def evaluate():
    model.eval(); correct = 0
    with torch.no_grad():
        for x, y in test_dl:
            correct += (model(x.to(dev)).argmax(1).cpu() == y).sum().item()
    return correct / len(test)

for epoch in range(3):
    model.train()
    for x, y in train_dl:
        x, y = x.to(dev), y.to(dev)
        opt.zero_grad(); loss_fn(model(x), y).backward(); opt.step()
    print(f"epoch {epoch + 1}: test accuracy {evaluate():.2%}")
`,
      hint: ""
    },
    {
      title: "MNIST med en CNN",
      prompt: "<p>Samme data, nu med foldninger. Følg formerne i kommentarerne. Prøv så at komme over 99,2 % ved at ændre én ting ad gangen (flere kanaler, dropout, flere epoker, et læringsrate-skema). Før notater over, hvad der hjalp: det er rigtig forskningspraksis.</p>",
      manual: true,
      starter: R`import torch, torch.nn as nn
from torchvision import datasets, transforms
from torch.utils.data import DataLoader

dev = "cuda" if torch.cuda.is_available() else "cpu"
tf = transforms.ToTensor()
train = datasets.MNIST("data", train=True, download=True, transform=tf)
test = datasets.MNIST("data", train=False, download=True, transform=tf)
train_dl = DataLoader(train, batch_size=128, shuffle=True)
test_dl = DataLoader(test, batch_size=1000)

model = nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),    # (B,16,14,14)
    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # (B,32,7,7)
    nn.Flatten(), nn.Linear(32 * 7 * 7, 128), nn.ReLU(), nn.Dropout(0.2),
    nn.Linear(128, 10),
).to(dev)
opt = torch.optim.Adam(model.parameters(), lr=1e-3)
loss_fn = nn.CrossEntropyLoss()
print("parameters:", sum(p.numel() for p in model.parameters()))

def evaluate():
    model.eval(); correct = 0
    with torch.no_grad():
        for x, y in test_dl:
            correct += (model(x.to(dev)).argmax(1).cpu() == y).sum().item()
    return correct / len(test)

for epoch in range(3):
    model.train()
    for x, y in train_dl:
        x, y = x.to(dev), y.to(dev)
        opt.zero_grad(); loss_fn(model(x), y).backward(); opt.step()
    print(f"epoch {epoch + 1}: test accuracy {evaluate():.2%}")
`,
      hint: ""
    }
  ],
  quiz: [
    {
      q: "Hvorfor slår CNN'en normalt MLP'en på billeder med færre parametre?",
      options: [
        "Den træner længere",
        "Foldninger deler vægte på tværs af positioner og udnytter lokal struktur",
        "Den bruger en bedre optimerer",
        "Den ignorerer de fleste pixels"
      ],
      answer: 1,
      why: "Vægtdeling (translationsækvivarians) er en stærk indbygget antagelse, der tilfældigvis passer på billeder."
    },
    {
      q: "Du tuner dropout ved at se på testnøjagtighed over 30 forsøg. Hvad er galt?",
      options: [
        "Intet",
        "Du overfitter til testsættet; brug et separat valideringssæt",
        "Dropout kan ikke tunes",
        "30 forsøg er for få"
      ],
      answer: 1,
      why: "Hvert kig på testsættet, mens du vælger indstillinger, lader det sive ind i dine beslutninger."
    }
  ]
});

add({
  id: "torch-gpt",
  unit: 6,
  title: "Byg og træn en lille GPT",
  minutes: 90,
  cards: [
    "<warn><b>Disse opgaver kører uden for browseren.</b> To nemme veje: (1) <b>Google Colab</b> — åbn colab.research.google.com, lav en ny notebook, indsæt koden i en celle og tryk Shift+Enter (Runtime → Change runtime type → GPU giver en gratis GPU). (2) Din egen pc: <code>pip install torch torchvision</code>, gem koden som en <code>.py</code>-fil og kør <code>python fil.py</code>. Tryk «Jeg har kørt den og forstået den», når du har set outputtet og kan forklare hver linje. <b>Ændr så noget og forudsig, hvad der sker</b> — det er dér, læringen sker.</warn>",
    R`<say>Det store finale: en komplet <b>GPT-lignende sprogmodel</b> — samme arkitekturfamilie som ChatGPT, bare lille. Det er den NumPy-transformer-blok, du skrev i enhed 5, i PyTorch, plus et embedding-lag, en stak blokke og en træningsløkke på tekst. Cirka 70 linjer.</say>
<flow>tegn{g} => embedding + position{bl} => 4 × transformer-blok{p} => LayerNorm{bl} => logits for næste tegn{o}</flow>`,
    R`<p>Den træner på en tekstfil (standard: lille Shakespeare, 1 MB, hentes automatisk; læg en egen <code>input.txt</code> ved siden af scriptet for at bruge din egen tekst). På en gratis Colab-GPU tager 3000 skridt nogle minutter, og outputtet går fra tilfældige bogstaver til Shakespeare-agtig volapyk med troværdige ord og talernavne. Den bliver ikke klog — den har ~1,8 millioner parametre — men den lærer ægte struktur, og du har <i>bygget tingen</i>.</p>
<tip><b>Ting at prøve bagefter</b> (hver er et rigtigt eksperiment): fordobl <code>d</code>; tilføj lag; træn 10× længere; sænk temperaturen ved generering; brug en anden tekst (din egen chathistorik, kode, sange); sammenlign valideringstabet med bigram-modellen fra enhed 5. Skriv tallene ned.</tip>`,
    {
      q: "Den lille GPT har V = 65 tegn. Hvilket valideringstab ville ren gætning give?",
      options: ["0", "ln(65) ≈ 4,17", "65", "1"],
      answer: 1,
      why: "Ensartet over 65 muligheder: −log(1/65) = ln 65. Alt markant under det betyder, at den har lært noget."
    }
  ],
  tasks: [
    {
      title: "Træn den lille GPT",
      prompt: "<p>Kør den. Se valideringstabet falde (det starter nær ln(65) ≈ 4,2). Efter træningen udskriver den genereret tekst. Sammenlign med, hvad en bigram-model (enhed 5) producerede.</p>",
      manual: true,
      starter: R`import os, urllib.request
import torch, torch.nn as nn, torch.nn.functional as F
torch.manual_seed(0)
dev = "cuda" if torch.cuda.is_available() else "cpu"

# ---------- data ----------
if not os.path.exists("input.txt"):
    urllib.request.urlretrieve("https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt", "input.txt")
text = open("input.txt", encoding="utf8").read()
chars = sorted(set(text)); V = len(chars)
stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text])
cut = int(0.9 * len(data)); train_data, val_data = data[:cut], data[cut:]

ctx, d, heads, layers, batch, steps, lr = 128, 192, 6, 4, 64, 3000, 3e-4

def get_batch(split):
    src = train_data if split == "train" else val_data
    ix = torch.randint(len(src) - ctx - 1, (batch,))
    x = torch.stack([src[i:i + ctx] for i in ix])
    y = torch.stack([src[i + 1:i + ctx + 1] for i in ix])
    return x.to(dev), y.to(dev)

# ---------- model ----------
class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.proj = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))
    def forward(self, x):
        B, T, D = x.shape
        q, k, v = self.qkv(self.ln1(x)).split(D, dim=2)
        q, k, v = [t.view(B, T, heads, D // heads).transpose(1, 2) for t in (q, k, v)]
        a = F.scaled_dot_product_attention(q, k, v, is_causal=True)   # your attention() from Part 5
        x = x + self.proj(a.transpose(1, 2).reshape(B, T, D))
        return x + self.mlp(self.ln2(x))

class GPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok, self.pos = nn.Embedding(V, d), nn.Embedding(ctx, d)
        self.blocks = nn.Sequential(*[Block() for _ in range(layers)])
        self.ln, self.head = nn.LayerNorm(d), nn.Linear(d, V, bias=False)
    def forward(self, idx, targets=None):
        B, T = idx.shape
        x = self.tok(idx) + self.pos(torch.arange(T, device=idx.device))
        logits = self.head(self.ln(self.blocks(x)))
        loss = None if targets is None else F.cross_entropy(logits.view(-1, V), targets.view(-1))
        return logits, loss
    @torch.no_grad()
    def generate(self, idx, n, temperature=0.8):
        for _ in range(n):
            logits, _ = self(idx[:, -ctx:])
            probs = F.softmax(logits[:, -1] / temperature, dim=-1)
            idx = torch.cat([idx, torch.multinomial(probs, 1)], dim=1)
        return idx

model = GPT().to(dev)
print(f"{sum(p.numel() for p in model.parameters()) / 1e6:.2f}M parameters, device {dev}")
opt = torch.optim.AdamW(model.parameters(), lr=lr)

@torch.no_grad()
def val_loss():
    model.eval(); l = sum(model(*get_batch("val"))[1].item() for _ in range(10)) / 10; model.train(); return l

# ---------- train ----------
for step in range(steps + 1):
    if step % 250 == 0:
        print(f"step {step:5d}  val loss {val_loss():.3f}")
    xb, yb = get_batch("train")
    _, loss = model(xb, yb)
    opt.zero_grad(set_to_none=True); loss.backward(); opt.step()

# ---------- generate ----------
out = model.generate(torch.zeros((1, 1), dtype=torch.long, device=dev), 500)[0].tolist()
print("".join(chars[i] for i in out))
`,
      hint: ""
    }
  ],
  quiz: [
    {
      q: "Den lille GPT har V = 65 tegn. Hvilket valideringstab ville ren gætning give?",
      options: ["0", "ln(65) ≈ 4,17", "65", "1"],
      answer: 1,
      why: "Ensartet over 65 muligheder: -log(1/65) = ln 65. Alt markant under det betyder, at den har lært noget."
    },
    {
      q: "Hvad er forskellen mellem dette og en frontier-chatbot, strukturelt?",
      options: [
        "Helt anderledes design",
        "Mest skala (parametre, data, regnekraft) plus finjustering på instruktioner/feedback",
        "Et andet programmeringssprog",
        "De bruger ikke attention"
      ],
      answer: 1,
      why: "Kernen er den samme transformer-opskrift. Skala og efter-træning (instruktions-tuning, RLHF) er det, der er ændret."
    }
  ]
});

add({
  id: "capstone",
  unit: 7,
  title: "Afslutning: din egen forskning, ærligt rapporteret",
  minutes: 120,
  cards: [
    R`<say>Du ved nu, hvordan et neuralt netværk virker fra det laveste niveau og op — optælling, gradienter, backprop, autograd, attention, en GPT. Det er mere end de fleste, der siger «jeg arbejder med AI». Sidste skridt er at <b>vise det frem</b>.</say>
<h2>Hvad imponerer fagfolk (og investorer, der spørger dem)</h2>
<ul><li><b>Et offentligt repo med kode, du selv har skrevet</b> — dine eksporterede løsninger plus ét rigtigt eksperiment.</li>
<li><b>Ét rent, ærligt eksperiment</b> med en basislinje, flere seeds og tal på data, modellen aldrig har trænet på. At rapportere et negativt resultat klart er <i>mere</i> troværdigt end hype.</li>
<li><b>En kort rapport</b>: spørgsmål, hvad du gjorde, resultattabel, hvad du ville gøre næste gang, hvad der kunne være forkert.</li>
<li>Evnen til at forklare det på ét minut uden fagsprog — prøv på en ven.</li></ul>`,
    R`<h2>Projektidéer (vælg én; lille og færdig slår stor og vag)</h2>
<ol><li><b>Skalerings-mini-studie:</b> træn den lille GPT i 3 størrelser (d = 64, 128, 256) med samme antal skridt; plot valideringstab mod parameterantal. Er det en ret linje på et log-log-plot?</li>
<li><b>Bigram mod GPT:</b> mål perplexiteten for bigram-modellen fra enhed 5, en lille MLP-sprogmodel og GPT'en på den samme tilbageholdte tekst. Hvor vinder hver?</li>
<li><b>Læringsrate-laboratorium:</b> kør lr over 6 værdier × 3 seeds på MNIST; plot gennemsnit og spredning. Vis, hvorfor ét seed kan føre dig vild.</li>
<li><b>Hukommelse mod vægte:</b> giv en lille model en opslagstabel af optalte n-grammer, og mål om den hjælper på tekst, den aldrig har set. (Pas på: den ærlige kontrol er den samme model uden tabellen.)</li>
<li><b>Dine egne data:</b> træn en klassifikator på noget, du interesserer dig for (spilskærmbilleder, din egen skrivning mod tekst fra nettet, …).</li></ol>`,
    {
      q: "Din nye idé slår basislinjen i én kørsel. Hvad gør du, før du påstår, at den virker?",
      options: [
        "Udgiver med det samme",
        "Gentager med flere seeds og tjekker, at forskellen er større end seed-til-seed-støjen",
        "Hæver læringsraten",
        "Sletter basislinjen"
      ],
      answer: 1,
      why: "Én kørsel kan vinde ved held. Hvis seedsene varierer med 1 %, og din gevinst er 0,5 %, har du ikke lært noget."
    }
  ],
  tasks: [
    {
      title: "Eksportér og udgiv dine løsninger",
      prompt: "<p>Klik på <b>Eksportér min kode</b> på forsiden: den downloader hver opgave, du har løst, som én Python-fil. Læg den i et nyt GitHub-repository (github.com → New repository) med en README-linje for hver enhed, der beskriver, hvad du byggede. Et repo, hvor hver commit er noget, du selv skrev, er bevis på arbejde.</p>",
      manual: true,
      starter: "",
      hint: ""
    },
    {
      title: "Kør ét ærligt eksperiment",
      prompt: "<p>Vælg en projektidé ovenfor. Regler: (1) beslut spørgsmålet <i>før</i> du kører; (2) hav altid en basislinje; (3) kør mindst 3 seeds og rapportér gennemsnit og spredning; (4) mål på data, modellen ikke har trænet på; (5) skriv ned, hvad du forventede, hvad der skete, og én grund til, at du kan tage fejl.</p>",
      manual: true,
      starter: "",
      hint: ""
    },
    {
      title: "Skriv en rapport på én side",
      prompt: "<p>Brug dette skelet i dit repos README: <b>Spørgsmål</b> (én sætning) · <b>Opsætning</b> (data, model, indstillinger) · <b>Resultater</b> (en lille tabel med gennemsnit ± spredning) · <b>Hvad jeg lærte</b> · <b>Begrænsninger</b> (hvad kunne gøre det forkert) · <b>Næste skridt</b>. Hold den under én side. Forklar den derefter højt på ét minut til en, der aldrig har hørt om AI.</p>",
      manual: true,
      starter: "",
      hint: ""
    }
  ],
  quiz: [
    {
      q: "Din nye idé slår basislinjen i én kørsel. Hvad gør du, før du påstår, at den virker?",
      options: [
        "Udgiver straks",
        "Gentager med flere seeds og tjekker, at forskellen er større end seed-til-seed-støjen",
        "Hæver læringsraten",
        "Sletter basislinjen"
      ],
      answer: 1,
      why: "Én kørsel kan vinde ved held. Hvis seedsene varierer med 1 %, og din gevinst er 0,5 %, har du ikke lært noget."
    }
  ]
});
})();
