(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const PART = "Part 6 · PyTorch: the real thing (run on your PC or Colab)";

const HOWTO = R`<div class="callout warn"><b>These exercises run outside the browser.</b> Two easy ways: (1) <b>Google Colab</b> — open colab.research.google.com, make a new notebook, paste the code into a cell, press Shift+Enter (Runtime → Change runtime type → GPU for a free GPU). (2) Your own PC: <code>pip install torch torchvision</code>, save the code as a <code>.py</code> file and run <code>python file.py</code>. Press "I ran it and understood it" when you have seen the output and can explain every line. Then <b>change something and predict what happens</b> — that is where the learning is.</div>`;

const SPIRAL = R`def make_spiral(n=100, k=3, seed=0):
    rng = np.random.default_rng(seed)
    X = np.zeros((n * k, 2)); y = np.zeros(n * k, dtype=int)
    for c in range(k):
        ix = range(n * c, n * (c + 1))
        r = np.linspace(0.0, 1, n)
        t = np.linspace(c * 4, (c + 1) * 4, n) + rng.normal(size=n) * 0.2
        X[ix] = np.c_[r * np.sin(t), r * np.cos(t)]
        y[ix] = c
    return X, y
`;

add({
  id: "torch-basics", part: PART, title: "PyTorch tensors and autograd", minutes: 40,
  theory: HOWTO + R`
<p>PyTorch is, conceptually, <b>exactly what you built</b>: a <code>Tensor</code> is a <code>Value</code> that holds a whole array instead of one number, <code>.backward()</code> walks the recorded graph in reverse, and <code>.grad</code> holds the result. It adds GPU support, thousands of optimised operations, and ready-made layers.</p>
<ul>
<li><code>torch.tensor(...)</code>, <code>torch.randn(shape)</code>, <code>torch.zeros(shape)</code>: create tensors. Same shape rules as NumPy.</li>
<li><code>requires_grad=True</code>: "record operations on this so I can differentiate".</li>
<li><code>loss.backward()</code>: fills <code>.grad</code> on every such tensor. Gradients <i>accumulate</i>, so zero them each step (<code>opt.zero_grad()</code>).</li>
<li><code>with torch.no_grad():</code>: do arithmetic without recording (parameter updates, evaluation).</li>
<li><code>x.to("cuda")</code>: move to the GPU. The model and data must be on the same device.</li>
</ul>`,
  tasks: [
    { manual: true, title: "Autograd gives your numbers", prompt: R`<p>Run this. The gradients must match your hand-derived values and your own <code>Value</code> engine (6, −4, −2, 4). Then change the numbers and check one by hand.</p>`,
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
` },
    { manual: true, title: "Linear regression with autograd", prompt: R`<p>The same line-fitting you did with hand-written gradients, but PyTorch computes them. Check you get w ≈ 3, b ≈ 2. Try removing the two <code>.zero_()</code> lines and see what breaks, then explain why.</p>`,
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
` },
    { manual: true, title: "Cross-check against your NumPy backprop", prompt: R`<p>Professionals do this all the time: compare your own gradient code with the framework's. This runs the 2-layer MLP gradient from Part 3 in NumPy and in PyTorch. The printed differences should be ~1e-9 or smaller. If you ever write a new layer, this is the test.</p>`,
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
` },
  ],
  quiz: [
    { q: "What is the main difference between your Value class and torch.Tensor?", options: ["They do different maths", "Tensor holds whole arrays and runs on GPUs, with thousands of optimised ops — same autograd idea", "Tensor can't compute gradients", "Value is faster"], answer: 1, why: "Same algorithm (reverse-mode autodiff). PyTorch is the industrial-strength version." },
    { q: "Why wrap parameter updates in torch.no_grad()?", options: ["Speed only", "Updating weights shouldn't itself be recorded as part of the computation graph", "It's required for CPUs", "To avoid NaN"], answer: 1, why: "Otherwise PyTorch would track the update and the graph would grow forever (and in-place updates of leaf tensors raise errors)." },
  ],
});

add({
  id: "torch-train", part: PART, title: "nn.Module and the training loop", minutes: 50,
  theory: HOWTO + R`
<p>PyTorch gives you building blocks so you rarely write backprop or optimizers yourself:</p>
<ul>
<li><code>nn.Linear(in, out)</code>: a layer with weights and bias. <code>nn.ReLU()</code>, <code>nn.Dropout(p)</code>, <code>nn.LayerNorm(d)</code>.</li>
<li><code>nn.Sequential(...)</code> chains layers; a custom <code>class Net(nn.Module)</code> with <code>forward</code> gives full control.</li>
<li><code>nn.CrossEntropyLoss()</code> takes raw logits and integer labels (softmax built in).</li>
<li><code>torch.optim.Adam(model.parameters(), lr=...)</code>.</li>
<li><code>model.train()</code> / <code>model.eval()</code> switch dropout etc. on/off. Use <code>with torch.no_grad():</code> when evaluating.</li>
</ul>
<p>The five-line heartbeat of nearly all deep learning:</p>
<pre><code>opt.zero_grad()
loss = loss_fn(model(x), y)
loss.backward()
opt.step()</code></pre>`,
  tasks: [
    { manual: true, title: "The spiral, in PyTorch", prompt: R`<p>Your Part 3 network, in 12 lines. Compare how much code you saved. Then experiment: change the width, remove a ReLU (what happens?), try <code>lr=0.1</code> and <code>lr=1e-4</code>.</p>`,
      starter: R`import numpy as np, torch, torch.nn as nn
torch.manual_seed(0)

` + SPIRAL + R`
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
` },
    { manual: true, title: "A proper experiment: custom Module, validation, dropout", prompt: R`<p>This is how real experiments look: a <code>Module</code> class, a train/validation split, mini-batches with <code>DataLoader</code>, evaluation in <code>eval()</code> mode. Run it, then answer: with dropout 0.3, does validation accuracy beat dropout 0.0? Run 3 seeds before believing any difference — noise is real.</p>`,
      starter: R`import numpy as np, torch, torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader

` + SPIRAL + R`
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
` },
    { manual: true, title: "Save, load and predict", prompt: R`<p>A trained model is just a dictionary of arrays. Save it, load it into a fresh model, and confirm the predictions are identical. This is how you ship a model.</p>`,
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
` },
  ],
  quiz: [
    { q: "Why call optimizer.zero_grad() every step?", options: ["Saves memory", "backward() accumulates into .grad, so old gradients must be cleared", "It resets the weights", "It is optional"], answer: 1, why: "Same reason your own Value engine needed grad = 0 before each backward()." },
    { q: "What does model.eval() do?", options: ["Evaluates accuracy", "Switches layers like dropout to inference behaviour", "Freezes all weights", "Moves it to the GPU"], answer: 1, why: "Dropout must be off at test time. (eval() doesn't stop gradients; use torch.no_grad() for that.)" },
  ],
});

add({
  id: "torch-vision", part: PART, title: "Reading digits: an MLP and a CNN on MNIST", minutes: 50,
  theory: HOWTO + R`
<p><b>MNIST</b> is 70,000 handwritten digits (28×28 pixels), the "hello world" of image models. You will train two models and compare: a plain MLP on flattened pixels (~97–98%) and a small <b>convolutional network</b> (~99%) — the convolution lesson from Part 3, learned automatically.</p>
<p>Use a GPU if you have one (Colab: Runtime → Change runtime type → T4 GPU). On CPU these still finish in a few minutes.</p>
<p>New pieces: <code>torchvision.datasets.MNIST</code> downloads the data; <code>nn.Conv2d(in_ch, out_ch, kernel)</code>; <code>nn.MaxPool2d(2)</code>; <code>nn.Flatten()</code>. Shape bookkeeping is the main skill — the code prints shapes so you can follow along.</p>`,
  tasks: [
    { manual: true, title: "MNIST with an MLP", prompt: R`<p>Train and report the test accuracy. Then answer: how many parameters does it have? (<code>sum(p.numel() for p in model.parameters())</code>; you wrote the formula in Part 1.)</p>`,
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
` },
    { manual: true, title: "MNIST with a CNN", prompt: R`<p>Same data, now with convolutions. Follow the shapes in the comments. Then try to push past 99.2% by changing one thing at a time (more channels, dropout, more epochs, a learning-rate schedule). Keep notes of what helped: that is real research practice.</p>`,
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
` },
  ],
  quiz: [
    { q: "Why does the CNN usually beat the MLP on images with fewer parameters?", options: ["It trains longer", "Convolutions share weights across positions and exploit local structure", "It uses a better optimizer", "It ignores most pixels"], answer: 1, why: "Weight sharing (translation equivariance) is a strong built-in assumption that happens to be true for images." },
    { q: "You tune dropout by watching test accuracy across 30 trials. What's wrong?", options: ["Nothing", "You're overfitting to the test set; use a separate validation set", "Dropout can't be tuned", "30 trials is too few"], answer: 1, why: "Every look at the test set while choosing settings leaks it into your decisions." },
  ],
});

add({
  id: "torch-gpt", part: PART, title: "Build and train a tiny GPT", minutes: 90,
  theory: HOWTO + R`
<p>This is the finale: a complete <b>GPT-style language model</b> — the same architecture family as ChatGPT, tiny. It is the NumPy transformer block you wrote in Part 5, in PyTorch, plus an embedding layer, a stack of blocks, and a training loop on text. About 70 lines.</p>
<p>It trains on a text file (default: tiny Shakespeare, 1 MB, downloaded automatically; put any <code>input.txt</code> next to the script to use your own text). On a free Colab GPU, 3000 steps takes a few minutes and the output goes from random letters to Shakespeare-shaped nonsense with plausible words and speaker names. It will not be wise — it is ~1.8 million parameters — but it learns real structure, and you will have <i>built the thing</i>.</p>
<p>Things to try afterwards (each is a real experiment): double <code>d</code>; add layers; train 10× longer; lower the temperature when generating; swap in a different text (your own chat history, code, songs); compare validation loss against a bigram model from Part 5. Write down numbers.</p>`,
  tasks: [
    { manual: true, title: "Train the tiny GPT", prompt: R`<p>Run it. Watch the validation loss fall (it starts near ln(65) ≈ 4.2). After training it prints generated text. Compare against what a bigram model (Part 5) produced.</p>`,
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
` },
  ],
  quiz: [
    { q: "The tiny GPT has V = 65 characters. What validation loss would pure guessing give?", options: ["0", "ln(65) ≈ 4.17", "65", "1"], answer: 1, why: "Uniform over 65 options: -log(1/65) = ln 65. Anything meaningfully below that means it has learned something." },
    { q: "What is the difference between this and a frontier chatbot, structurally?", options: ["Completely different design", "Mostly scale (parameters, data, compute) plus fine-tuning on instructions/feedback", "A different programming language", "They use no attention"], answer: 1, why: "The core is the same transformer recipe. Scale and post-training (instruction tuning, RLHF) are what changed." },
  ],
});

add({
  id: "capstone", part: "Part 7 · Show it off", title: "Capstone: your own research, honestly reported", minutes: 120,
  theory: R`
<p>You now know how a neural network works from the lowest level up — counting, gradients, backprop, autograd, attention, a GPT. That is more than most people who say "I do AI". The last step is to <b>show it</b>.</p>
<h3>What impresses technical people (and investors who ask them)</h3>
<ul>
<li><b>A public repo with code you wrote</b> — your exported solutions plus one real experiment.</li>
<li><b>One clean, honest experiment</b> with a baseline, several seeds, and the numbers on data the model never trained on. Reporting a negative result clearly is <i>more</i> credible than hype.</li>
<li><b>A short write-up</b>: question, what you did, results table, what you'd do next, what could be wrong.</li>
<li>The ability to explain it in one minute without jargon — try it on a friend.</li>
</ul>
<h3>Project ideas (pick one; small and finished beats big and vague)</h3>
<ol>
<li><b>Scaling mini-study:</b> train the tiny GPT at 3 sizes (d = 64, 128, 256) for the same steps; plot validation loss vs parameter count. Is it a straight line on a log-log plot?</li>
<li><b>Bigram vs GPT:</b> measure perplexity of the Part 5 bigram, a small MLP language model, and the GPT on the same held-out text. Where does each win?</li>
<li><b>Learning-rate lab:</b> sweep lr over 6 values × 3 seeds on MNIST; plot the mean and the spread. Show why one seed can mislead.</li>
<li><b>Memory vs weights:</b> give a small model a lookup table of counted n-grams and measure whether it helps on text it has never seen. (Careful: the honest control is the same model without the table.)</li>
<li><b>Your own data:</b> train a classifier on something you care about (game screenshots, your own writing vs. text from the internet, ...).</li>
</ol>`,
  tasks: [
    { manual: true, title: "Export and publish your solutions", prompt: R`<p>Click <b>Export my code</b> in the left sidebar: it downloads every exercise you solved as one Python file. Put it in a new GitHub repository (github.com → New repository), with a README line per Part describing what you built. A repo where every commit is something you wrote is proof of work.</p>`, starter: "" },
    { manual: true, title: "Run one honest experiment", prompt: R`<p>Pick a project idea above. Rules: (1) decide the question <i>before</i> running; (2) always have a baseline; (3) run at least 3 seeds and report mean and spread; (4) measure on data the model did not train on; (5) write down what you expected, what happened, and one reason you might be wrong.</p>`, starter: "" },
    { manual: true, title: "Write a one-page report", prompt: R`<p>Use this skeleton in your repo's README: <b>Question</b> (one sentence) · <b>Setup</b> (data, model, settings) · <b>Results</b> (a small table with mean ± spread) · <b>What I learned</b> · <b>Limitations</b> (what could make this wrong) · <b>Next step</b>. Keep it under one page. Then explain it out loud in one minute to someone who has never heard of AI.</p>`, starter: "" },
  ],
  quiz: [
    { q: "Your new idea beats the baseline in one run. What do you do before claiming it works?", options: ["Publish immediately", "Repeat with several seeds and check the gap is larger than the seed-to-seed noise", "Increase the learning rate", "Delete the baseline"], answer: 1, why: "A single run can win by luck. If the seeds differ by 1% and your gain is 0.5%, you have learned nothing." },
  ],
});
})();
