(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const PART = "Part 3 · Neural networks from scratch";

const NUMGRAD = R`import numpy as np
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g
def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
`;
const SOFTMAX = R`def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)
`;
const MLP = NUMGRAD + SOFTMAX + R`def init_params(n_in, n_hid, n_out, seed=0):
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
`;

add({
  id: "mlp-forward", part: PART, title: "A real network: layers and the forward pass", minutes: 35,
  theory: R`
<p>One neuron can only draw a straight line. To learn curves, stack layers. A <b>multi-layer perceptron (MLP)</b> is: linear → <b>non-linearity</b> → linear.</p>
<pre><code>z1     = X @ W1 + b1        # (n, hidden)
h      = relu(z1)           # the non-linearity: max(0, z)
logits = h @ W2 + b2        # (n, classes)
</code></pre>
<p><b>Why the non-linearity is essential:</b> two linear layers in a row collapse into one (<code>(X@W1)@W2 = X@(W1@W2)</code>), so without ReLU depth would add nothing. Bending the signal between layers lets the network build up curved, complicated functions.</p>
<p><b>ReLU</b> is just <code>max(0, z)</code>: pass positives through, zero out negatives. Cheap, and it works shockingly well.</p>
<p><b>Initialisation matters.</b> If weights start too large the signals explode layer after layer; too small and they vanish. <b>He initialisation</b> scales random normal weights by <code>sqrt(2 / fan_in)</code> so activation size stays steady through ReLU layers. Biases start at 0.</p>`,
  tasks: [
    { title: "Initialise the parameters", prompt: R`<p>Write <code>init_params(n_in, n_hid, n_out, seed=0)</code> returning a dict with <code>W1 (n_in, n_hid)</code>, <code>b1 (n_hid,)</code>, <code>W2 (n_hid, n_out)</code>, <code>b2 (n_out,)</code>. Weights: standard normal times <code>sqrt(2/fan_in)</code> (fan_in = number of inputs to that layer). Biases: zeros. Use <code>rng = np.random.default_rng(seed)</code>.</p>`,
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
assert abs(p["W1"].std() - np.sqrt(2 / 1000)) < 0.1 * np.sqrt(2 / 1000), f"W1 std {p['W1'].std():.4f}, expected {np.sqrt(2/1000):.4f}"
assert abs(p["W2"].std() - np.sqrt(2 / 50)) < 0.2 * np.sqrt(2 / 50)
assert np.all(p["b1"] == 0) and np.all(p["b2"] == 0)`,
      hint: "rng.normal(size=(n_in, n_hid)) * np.sqrt(2.0 / n_in)" },
    { title: "The forward pass", prompt: R`<p>Write <code>forward(params, X)</code> returning the <b>logits</b> (shape (n, classes)): linear, ReLU, linear. Use <code>np.maximum(z, 0)</code> for ReLU.</p>`,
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
assert out.shape == (2, 1), f"shape {out.shape}"
# row0: z1=[3,0] -> relu [3,0] -> 3*1+0*3+.5 = 3.5 ; row1: z1=[-1,2] -> [0,2] -> 6.5
assert np.allclose(out, [[3.5], [6.5]]), f"got {out.ravel()}, want [3.5, 6.5]"`,
      hint: "h = np.maximum(X @ W1 + b1, 0); return h @ W2 + b2" },
    { title: "Depth without ReLU is useless", prompt: R`<p>Prove the point in code. Write <code>collapse(W1, b1, W2, b2)</code> returning a single <code>(W, b)</code> so that <code>X @ W + b</code> equals <code>(X @ W1 + b1) @ W2 + b2</code> for all X. (Expand the algebra.)</p>`,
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
assert np.allclose(X @ W + b, (X @ W1 + b1) @ W2 + b2), "not equivalent"`,
      hint: "(X@W1 + b1)@W2 + b2 = X@(W1@W2) + (b1@W2 + b2)" },
  ],
  quiz: [
    { q: "Why do we put a ReLU between two linear layers?", options: ["To make numbers positive", "Without it two layers equal one layer", "To speed up matmul", "To normalise outputs"], answer: 1, why: "Linear∘linear is linear. The bend from ReLU is what lets depth express complicated functions." },
    { q: "He initialisation uses scale sqrt(2/fan_in). The goal is…", options: ["Make all weights equal", "Keep the signal size roughly constant from layer to layer", "Make the loss zero at the start", "Avoid needing biases"], answer: 1, why: "Otherwise the signal grows or shrinks exponentially with depth, making training unstable." },
  ],
});

add({
  id: "softmax", part: PART, title: "Softmax and cross-entropy for many classes", minutes: 30,
  theory: R`
<p>For more than two classes, the network outputs one score (<b>logit</b>) per class. <b>Softmax</b> turns scores into probabilities that sum to 1:</p>
<pre><code>softmax(z)_i = exp(z_i) / sum_j exp(z_j)</code></pre>
<p>The loss is cross-entropy again: take the probability the model gave to the <i>correct</i> class and compute <code>-log(p_correct)</code>.</p>
<div class="callout warn"><b>Numerical trap:</b> <code>exp(1000)</code> is infinity. The fix is a favourite trick: subtracting the maximum score from every score doesn't change softmax (it cancels in the ratio) but keeps numbers small. Always do this.</div>
<p>The log of a softmax can be computed in one stable step — <b>log-softmax</b>: <code>z - max - log(sum(exp(z - max)))</code>. That's what PyTorch's <code>cross_entropy</code> does internally.</p>
<p>Labels come as integers (<code>y = [2, 0, 1, ...]</code>). To pick each row's correct-class value use fancy indexing: <code>p[np.arange(n), y]</code>.</p>`,
  tasks: [
    { title: "Stable softmax", prompt: R`<p>Write <code>softmax(z)</code> for a 2-D array of logits, applied to each row, numerically stable.</p>`,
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
assert not np.any(np.isnan(p)), "NaN: subtract the row max first"
assert np.allclose(p[0], 1 / 3), f"got {p[0]}"
assert np.allclose(p.sum(axis=1), 1)
assert np.allclose(p[1], np.exp([1, 2, 3]) / np.exp([1, 2, 3]).sum())`,
      hint: "keepdims=True keeps the shape (n, 1) so max and sum broadcast back across the row." },
    { title: "Cross-entropy loss", prompt: R`<p>Write <code>cross_entropy(logits, y)</code>: the mean over samples of <code>-log(softmax(logits)[i, y[i]])</code>, with integer labels <code>y</code>. Use log-softmax so huge logits don't produce infinities.</p>`,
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
assert abs(cross_entropy(logits, y) - want) < 1e-9, f"got {cross_entropy(logits, y)}, want {want}"
big = cross_entropy(np.array([[1000., 0.]]), np.array([1]))
assert np.isfinite(big) and abs(big - 1000) < 1e-6, f"huge logits broke it: {big}"
assert abs(cross_entropy(np.zeros((4, 5)), np.array([0, 1, 2, 3])) - np.log(5)) < 1e-9`,
      hint: "logp = z - log(sum(exp(z))) with z shifted by the row max. Then take logp[np.arange(n), y]." },
    { title: "Uniform guess baseline", prompt: R`<p>A model that knows nothing outputs equal probability for all <code>k</code> classes. Write <code>chance_loss(k)</code> returning the cross-entropy that gives. Remember it: at the start of training your loss should be about this number. If not, something is off.</p>`,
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
      hint: "-log(1/k) = log(k)." },
  ],
  quiz: [
    { q: "A fresh network on a 10-class problem should start with a loss near…", options: ["0", "1", "2.3", "10"], answer: 2, why: "ln(10) ≈ 2.3: it is guessing uniformly. This is the best sanity check at step 0." },
    { q: "Why subtract the max logit before exp?", options: ["Changes the answer slightly but is faster", "Doesn't change the result but avoids overflow", "Makes probabilities sum to 1", "Required for integer labels"], answer: 1, why: "exp(z - c)/sum(exp(z - c)) is identical for any c, and c = max keeps every exponent ≤ 0." },
  ],
});

add({
  id: "backprop1", part: PART, title: "Backpropagation, step 1: one layer", minutes: 40,
  theory: R`
<p><b>Backpropagation</b> is how a network finds the gradient for every weight efficiently. It's nothing more than the chain rule applied from the loss backwards. Let's do the simplest case by hand: a softmax classifier (<code>logits = X @ W + b</code>).</p>
<p>The key result (worth deriving once in your life, but here you can simply trust and then <i>verify with your gradient checker</i>):</p>
<pre><code>p = softmax(logits)
dlogits = p.copy()
dlogits[arange(n), y] -= 1      # p minus one-hot(y)
dlogits /= n                    # because the loss is a mean over n samples

dW = X.T @ dlogits              # (d, k)
db = dlogits.sum(axis=0)        # (k,)
</code></pre>
<p>Read it as a story: <code>p - onehot</code> is the "blame" at the output (too much probability on wrong classes, too little on the right one). <code>X.T @ blame</code> assigns each weight blame in proportion to the input that passed through it.</p>
<p><b>Rule of thumb for any layer</b> <code>out = inp @ W + b</code>, given the gradient <code>dout</code> flowing back into it:</p>
<pre><code>dW   = inp.T @ dout
db   = dout.sum(axis=0)
dinp = dout @ W.T          # pass the blame further back
</code></pre>
<p>The shapes give it away: only <code>inp.T @ dout</code> has shape (d, k). Check shapes and you'll rarely mis-derive.</p>`,
  tasks: [
    { title: "Softmax regression gradients", prompt: R`<p>Write <code>loss_and_grads(W, b, X, y)</code> returning <code>(loss, dW, db)</code> for logits <code>X @ W + b</code> and softmax cross-entropy with integer labels. The test checks you against numerical gradients.</p>`,
      setup: NUMGRAD + SOFTMAX,
      starter: R`def loss_and_grads(W, b, X, y):
    n = X.shape[0]
    logits = X @ W + b
    p = softmax(logits)
    loss = -np.mean(np.log(p[np.arange(n), y] + 1e-12))
    # now the gradients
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
assert rel_error(dW, nW) < 1e-6, f"dW wrong (relative error {rel_error(dW, nW):.2e})"
assert rel_error(db, nb) < 1e-6, f"db wrong (relative error {rel_error(db, nb):.2e})"`,
      hint: "dlogits = p; subtract 1 at the correct class of each row; divide by n. Then dW = X.T @ dlogits and db = dlogits.sum(axis=0)." },
    { title: "Train it", prompt: R`<p>Use the provided <code>loss_and_grads</code> to train a softmax classifier on the spiral data. A single linear layer can't separate a spiral — write <code>train_linear(X, y, lr, steps)</code> returning the final accuracy and see for yourself how it does. (The test only asserts it beats chance but stays poor: next lessons fix that.)</p>`,
      setup: NUMGRAD + SOFTMAX + R`def loss_and_grads(W, b, X, y):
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
        pass   # compute loss and grads, update W and b, record loss
    plot(losses, "loss")
    return np.mean((X @ W + b).argmax(axis=1) == y)
`,
      solution: R`def train_linear(X, y, lr, steps):
    W = np.zeros((2, 3)); b = np.zeros(3)
    losses = []
    for _ in range(steps):
        loss, dW, db = loss_and_grads(W, b, X, y)
        W -= lr * dW; b -= lr * db
        losses.append(loss)
    plot(losses, "loss")
    return np.mean((X @ W + b).argmax(axis=1) == y)
`,
      test: R`X, y = make_spiral()
acc = train_linear(X, y, 1.0, 500)
print("linear accuracy on spiral:", acc)
assert acc > 0.34, "should beat random guessing (33%)"
assert acc < 0.75, "a linear model should NOT solve a spiral — suspicious!"`,
      hint: "loss, dW, db = loss_and_grads(W, b, X, y); W -= lr*dW; b -= lr*db." },
  ],
  quiz: [
    { q: "For out = inp @ W + b, what is the gradient with respect to W?", options: ["dout @ W.T", "inp.T @ dout", "inp @ dout", "dout.sum()"], answer: 1, why: "Only inp.T @ dout has the same shape as W. (dout @ W.T is the gradient for inp.)" },
    { q: "For softmax cross-entropy the gradient at the logits is…", options: ["p", "p - onehot(y) (divided by n for a mean loss)", "log(p)", "1 - p"], answer: 1, why: "Probability minus truth. Beautifully simple, and always worth remembering." },
  ],
});

add({
  id: "backprop2", part: PART, title: "Backpropagation, step 2: two layers", minutes: 45,
  theory: R`
<p>With a hidden layer there is one more step: pass the blame back through the ReLU and the first layer. Forward pass (save the values — you need them going backwards!):</p>
<pre><code>z1 = X @ W1 + b1
h  = relu(z1)
logits = h @ W2 + b2
p = softmax(logits)
</code></pre>
<p>Backward pass, in exactly reverse order:</p>
<pre><code>dlogits = (p - onehot(y)) / n
dW2 = h.T @ dlogits        db2 = dlogits.sum(0)
dh  = dlogits @ W2.T       # blame on the hidden activations
dz1 = dh * (z1 > 0)        # ReLU passes blame only where it was active
dW1 = X.T @ dz1            db1 = dz1.sum(0)
</code></pre>
<p>That <code>(z1 > 0)</code> is the ReLU's derivative: 1 where the input was positive, 0 where it was clipped. A unit that is clipped for every input gets no gradient and can never recover: a <b>dead ReLU</b>.</p>
<div class="callout idea">This is the whole of backprop: forward saving intermediates, backward multiplying local derivatives. PyTorch automates exactly this — in Part 4 you'll build that automation yourself.</div>`,
  tasks: [
    { title: "Backprop through a 2-layer MLP", prompt: R`<p>Write <code>loss_and_grads(params, X, y)</code> returning <code>(loss, grads)</code>, where <code>grads</code> is a dict with the same keys as <code>params</code> (<code>W1, b1, W2, b2</code>). Labels <code>y</code> are integers. The test is a numerical gradient check on every parameter.</p>`,
      setup: NUMGRAD + SOFTMAX,
      starter: R`def loss_and_grads(params, X, y):
    n = X.shape[0]
    # forward (save intermediates)
    # ...
    # backward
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
assert set(grads) == set(params), "grads needs the same keys as params"
def ref_loss(q):
    p = softmax(np.maximum(X @ q["W1"] + q["b1"], 0) @ q["W2"] + q["b2"])
    return -np.mean(np.log(p[np.arange(len(y)), y] + 1e-12))
assert abs(loss - ref_loss(params)) < 1e-9, f"loss is {loss}, should be {ref_loss(params):.6f}"
def f_of(key):
    def f(v):
        q = dict(params); q[key] = v
        return ref_loss(q)
    return f
for k in params:
    num = num_grad(f_of(k), params[k])
    err = rel_error(grads[k], num)
    assert grads[k].shape == params[k].shape, f"{k}: shape {grads[k].shape}"
    assert err < 1e-5, f"gradient of {k} is wrong (relative error {err:.2e})"`,
      hint: "Forward: z1, h, logits, p. Backward: dlogits -> dW2, db2 -> dh = dlogits @ W2.T -> dz1 = dh * (z1 > 0) -> dW1, db1." },
    { title: "Hunt dead ReLUs", prompt: R`<p>Write <code>dead_fraction(params, X)</code>: the fraction of hidden units that output exactly 0 for <b>every</b> sample in <code>X</code> (those units contribute nothing and get no gradient).</p>`,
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
assert abs(dead_fraction(params, X) - 2 / 3) < 1e-9, f"got {dead_fraction(params, X)}"`,
      hint: "h has shape (n, hidden). A unit is dead if its whole column is zero: np.all(h == 0, axis=0)." },
  ],
  quiz: [
    { q: "Why must the forward pass keep h and z1 around?", options: ["For printing", "The backward pass needs them (e.g. h.T @ dlogits, z1 > 0)", "To save memory", "ReLU requires it"], answer: 1, why: "Local derivatives depend on the forward values. This is why training uses more memory than inference." },
    { q: "A hidden unit's z1 is negative for every sample. Its weights get…", options: ["Large updates", "Zero gradient — it's dead and stays dead", "Random updates", "Negative updates"], answer: 1, why: "The ReLU derivative is 0 there, so no blame flows back. Lower learning rates and good init avoid it." },
  ],
});

add({
  id: "train-mlp", part: PART, title: "Training your network: XOR and the spiral", minutes: 40,
  theory: R`
<p>You now have every ingredient: forward pass, loss, backward pass (gradients). Training is just the loop from lesson 7 with a network inside it:</p>
<pre><code>params = init_params(...)
for step in range(steps):
    loss, grads = loss_and_grads(params, X, y)
    for k in params:
        params[k] -= lr * grads[k]
</code></pre>
<p>Two classic tests. <b>XOR</b> (output 1 when exactly one input is 1) cannot be solved by any single neuron — it is the problem that once stalled neural network research. A hidden layer solves it. The <b>spiral</b> is a curvy 3-class puzzle, a good stress test.</p>
<p>The reference <code>loss_and_grads</code>, <code>init_params</code>, <code>predict</code> and <code>make_spiral</code> are provided (open "Helper code" in each exercise to read them). Your job: the training loop. Watch the loss curve — a healthy one falls quickly, then slowly.</p>`,
  tasks: [
    { title: "Solve XOR", prompt: R`<p>Write <code>train(X, y, hidden, lr, steps)</code> that initialises with <code>init_params(X.shape[1], hidden, 2)</code>, runs the training loop, plots the loss and returns the params. XOR needs a hidden layer — your test uses 8 hidden units.</p>`,
      setup: MLP,
      starter: R`def train(X, y, hidden, lr, steps):
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    losses = []
    for _ in range(steps):
        pass
    plot(losses, "training loss")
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
    plot(losses, "training loss")
    return params
`,
      test: R`X = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]]); y = np.array([0, 1, 1, 0])
params = train(X, y, 8, 0.5, 1000)
pred = predict(params, X)
assert np.array_equal(pred, y), f"predictions {pred}, want {y}"`,
      hint: "loss, grads = loss_and_grads(params, X, y); then params[k] -= lr * grads[k] for each key." },
    { title: "Learn the spiral", prompt: R`<p>Same <code>train</code> function (provided here in the helper code), but now you choose the settings. Write <code>spiral_accuracy(hidden, lr, steps)</code> that trains on <code>make_spiral()</code> and returns accuracy. Find settings that reach <b>≥ 95%</b>. (Test uses your function with the arguments (100, 1.0, 3000) — then tune if needed and call it with whatever works in the code below.)</p>`,
      setup: MLP + R`def train(X, y, hidden, lr, steps):
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    losses = []
    for _ in range(steps):
        loss, grads = loss_and_grads(params, X, y)
        for k in params:
            params[k] -= lr * grads[k]
        losses.append(loss)
    plot(losses, "training loss")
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
assert acc >= 0.95, f"accuracy {acc:.1%} — try more hidden units, more steps, or a different learning rate"`,
      hint: "Call train(X, y, hidden, lr, steps) and compare predict(params, X) to y." },
    { title: "Watch the learning rate", prompt: R`<p>Write <code>final_loss(lr)</code> that trains the spiral network for 300 steps with 32 hidden units at the given learning rate and returns the final loss. Print it for lr values 0.001, 0.1, 1.0, 10.0 and look: tiny = barely moves, huge = unstable. This is the most common thing to tune in real projects.</p>`,
      setup: MLP,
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
assert a > 1.0, f"lr=0.001 barely trains in 300 steps; loss should stay high, got {a:.3f}"
assert b < a, f"lr=0.5 should end lower than lr=0.001 ({b:.3f} vs {a:.3f})"`,
      hint: "Use the same training loop as before, but return the last loss." },
  ],
  quiz: [
    { q: "Why can't one neuron solve XOR?", options: ["It needs more data", "XOR isn't separable by a single straight line", "Sigmoid is too weak", "The weights are too small"], answer: 1, why: "(0,0) and (1,1) are class 0; (0,1) and (1,0) are class 1. No line splits them. A hidden layer bends space so a line can." },
    { q: "Loss is falling steadily then suddenly shoots up to NaN. Most likely cause?", options: ["Too few steps", "Learning rate too high (or an unstable step)", "Too many hidden units", "Labels are integers"], answer: 1, why: "A step overshoots; the next gradients are huge; it spirals. Lower the learning rate or clip gradients." },
  ],
});

add({
  id: "minibatch", part: PART, title: "Mini-batches and stochastic gradient descent", minutes: 35,
  theory: R`
<p>So far every step used <i>all</i> the data. With a million examples that's far too slow per step. <b>Mini-batch SGD</b> estimates the gradient from a small random slice (e.g. 32–512 examples) instead. The estimate is noisy but cheap — and many noisy steps beat a few perfect ones. The noise even helps escape bad spots.</p>
<p>Vocabulary: one pass through all the data = one <b>epoch</b>. Each epoch you shuffle, then walk through in chunks of <code>batch_size</code>.</p>
<pre><code>for epoch in range(epochs):
    for idx in batches(n, batch_size, rng):
        loss, grads = loss_and_grads(params, X[idx], y[idx])
        update(params, grads)
</code></pre>
<p>Another trick: a <b>learning-rate schedule</b>. Big steps early to make fast progress, tiny steps late to settle precisely. A popular one is <b>cosine decay</b>: <code>lr = lr0 * 0.5 * (1 + cos(pi * t / T))</code>, falling smoothly from lr0 to 0.</p>`,
  tasks: [
    { title: "A batch generator", prompt: R`<p>Write <code>batches(n, batch_size, rng)</code>: a generator that yields arrays of indices. Shuffle <code>np.arange(n)</code> with <code>rng.permutation</code>, then yield consecutive chunks of up to <code>batch_size</code>. Every index must appear exactly once per epoch (the last chunk may be smaller).</p>`,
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
assert [len(c) for c in chunks] == [4, 4, 2], f"sizes {[len(c) for c in chunks]}"
allidx = np.concatenate(chunks)
assert sorted(allidx.tolist()) == list(range(10)), "every index must appear exactly once"
again = np.concatenate(list(batches(10, 4, rng)))
assert not np.array_equal(allidx, again), "should reshuffle every epoch"`,
      hint: "perm = rng.permutation(n); then for i in range(0, n, batch_size): yield perm[i:i+batch_size]" },
    { title: "Cosine learning-rate schedule", prompt: R`<p>Write <code>cosine_lr(step, total, lr0)</code> returning <code>lr0 * 0.5 * (1 + cos(pi * step / total))</code>.</p>`,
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
      hint: "It starts at lr0, is lr0/2 halfway, and ends at 0." },
    { title: "Train with mini-batches", prompt: R`<p>Write <code>train_sgd(X, y, hidden, lr0, epochs, batch_size)</code>: mini-batch training with the cosine schedule (total = number of updates). Use <code>rng = np.random.default_rng(0)</code> for batches. Return the params. Needs ≥ 93% on the spiral.</p>`,
      setup: MLP,
      starter: R`def train_sgd(X, y, hidden, lr0, epochs, batch_size):
    rng = np.random.default_rng(0)
    params = init_params(X.shape[1], hidden, int(y.max()) + 1)
    n = X.shape[0]
    steps_per_epoch = (n + batch_size - 1) // batch_size
    total = epochs * steps_per_epoch
    step = 0
    # loop over epochs and batches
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
    plot(losses, "batch loss (noisy!)")
    return params
`,
      test: R`X, y = make_spiral()
params = train_sgd(X, y, 100, 1.0, 120, 32)
acc = np.mean(predict(params, X) == y)
assert acc >= 0.93, f"accuracy {acc:.1%}"`,
      hint: "Each epoch: perm = rng.permutation(n); for each chunk idx, compute lr from the schedule, take loss_and_grads on X[idx], y[idx], update, step += 1." },
  ],
  quiz: [
    { q: "What is an epoch?", options: ["One parameter update", "One full pass over the training data", "One layer", "One batch"], answer: 1, why: "With 1000 samples and batch size 100, an epoch is 10 updates." },
    { q: "Why decay the learning rate over training?", options: ["Saves memory", "Big steps for speed early, small steps to settle precisely late", "To prevent overfitting only", "PyTorch requires it"], answer: 1, why: "Near a minimum, large steps keep overshooting; shrinking them lets the weights settle." },
  ],
});

add({
  id: "generalize", part: PART, title: "Overfitting, validation and regularization", minutes: 35,
  theory: R`
<p>A network can score 100% on its training data by <i>memorising</i> it, then fail on new data. That is <b>overfitting</b>, the central danger in machine learning. The cure for being fooled is simple: hold some data back that the model never trains on.</p>
<ul>
<li><b>Train set</b> — used to update weights.</li>
<li><b>Validation set</b> — used to measure real performance and choose settings.</li>
<li><b>Test set</b> — touched once at the very end. (If you tune against it, it becomes a validation set and lies to you.)</li>
</ul>
<p>Tools against overfitting: <b>more data</b> (best), <b>smaller networks</b>, <b>weight decay</b> (L2: add <code>lam * W</code> to each weight's gradient, nudging weights toward zero), <b>dropout</b>, and <b>early stopping</b> (stop at the epoch where validation loss was lowest).</p>
<p>The signature of overfitting on a plot: training loss keeps falling while validation loss turns around and rises. Always plot both.</p>
<div class="callout"><b>Honesty rule for research:</b> report numbers on data the model never trained or tuned on. Every impressive-sounding claim that fails this rule is worthless. (Remember this when you talk to investors.)</div>`,
  tasks: [
    { title: "Train/validation split", prompt: R`<p>Write <code>split(X, y, val_frac, seed)</code> returning <code>(Xtr, ytr, Xva, yva)</code>. Shuffle with <code>np.random.default_rng(seed).permutation</code>; the last <code>val_frac</code> of the shuffled order is validation. No sample may be in both sets.</p>`,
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
assert len(Xtr) == 80 and len(Xva) == 20, f"sizes {len(Xtr)}, {len(Xva)}"
assert not set(ytr.tolist()) & set(yva.tolist()), "overlap between train and validation!"
assert np.array_equal(Xtr[:, 0], ytr) and np.array_equal(Xva[:, 0], yva), "X and y rows must stay matched"
assert sorted(np.concatenate([ytr, yva]).tolist()) == list(range(100))`,
      hint: "perm = rng.permutation(n); take the first n_val indices for validation and the rest for training; index both X and y with the same indices." },
    { title: "Weight decay (L2)", prompt: R`<p>Write <code>add_l2(grads, params, lam)</code> that adds <code>lam * W</code> to the gradient of every <b>weight matrix</b> (keys starting with <code>"W"</code>), leaving biases alone. Modify <code>grads</code> in place and return it. (This is the gradient of the penalty <code>0.5 * lam * sum(W²)</code>.)</p>`,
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
assert np.allclose(out["W1"], [[0.6, -0.9]]), f"W1 grad {out['W1']}"
assert np.allclose(out["b1"], [0.2]), "biases must not be decayed"`,
      hint: "for k in params: if k.startswith('W'): grads[k] += lam * params[k]" },
    { title: "Early stopping", prompt: R`<p>Write <code>early_stop(val_losses, patience)</code>. Walk through the validation losses epoch by epoch, tracking the best (lowest) one. Stop as soon as <code>patience</code> epochs have passed since the best. Return the <b>index of the best epoch</b> found before stopping.</p>`,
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
      test: R`assert early_stop([5, 4, 3, 3.5, 3.6, 3.7, 2], 2) == 2, "should stop after 2 bad epochs and return the best so far (index 2)"
assert early_stop([5, 4, 3, 2, 1], 3) == 4
assert early_stop([1, 2, 3, 4], 1) == 0`,
      hint: "Remember the best value and its index; if i - best_i >= patience, break." },
  ],
  quiz: [
    { q: "Training loss falls and validation loss rises. What's happening?", options: ["Underfitting", "Overfitting", "Learning rate too low", "Everything is fine"], answer: 1, why: "The network is memorising training examples rather than learning general patterns." },
    { q: "You tuned your settings by looking at test-set accuracy. Is the number honest?", options: ["Yes", "No: it has leaked into your choices, so it's optimistic", "Only for small networks", "Yes if you tuned only one setting"], answer: 1, why: "Any data used to make decisions stops being a clean test. Keep a final set locked away." },
  ],
});

add({
  id: "optimizers", part: PART, title: "Better optimizers: momentum and Adam", minutes: 35,
  theory: R`
<p>Plain gradient descent has no memory. Better optimizers remember past gradients.</p>
<p><b>Momentum</b>: like a heavy ball rolling downhill, the update accumulates velocity so it builds speed along consistent directions and smooths out noise.</p>
<pre><code>v = beta * v + grad
param -= lr * v          # beta ≈ 0.9
</code></pre>
<p><b>Adam</b> (the default for most of modern deep learning) keeps two running averages per parameter — the mean of the gradient (<code>m</code>) and the mean of its square (<code>v</code>) — and divides one by the square root of the other, so each weight gets its own adaptive step size:</p>
<pre><code>m = b1*m + (1-b1)*g
v = b2*v + (1-b2)*g*g
mhat = m / (1 - b1**t)        # bias correction (m, v start at 0)
vhat = v / (1 - b2**t)
param -= lr * mhat / (sqrt(vhat) + eps)     # b1=.9, b2=.999, eps=1e-8
</code></pre>
<p>A handy fact: on the very first step Adam moves each weight by about <code>lr</code> in the direction of <code>-sign(g)</code>, regardless of how big the gradient was. Adam's lr is typically 1e-3 to 1e-4, much smaller than SGD's.</p>
<p>We'll write them as little classes with a <code>step(params, grads)</code> method that updates the arrays in place — the same shape as <code>torch.optim</code>.</p>`,
  tasks: [
    { title: "SGD with momentum", prompt: R`<p>Complete <code>class Momentum</code>: <code>__init__(self, lr, beta=0.9)</code> and <code>step(self, params, grads)</code>. Keep a velocity per parameter name (start at 0): <code>v = beta*v + grad; param -= lr*v</code>. Update arrays <b>in place</b> (<code>params[k] -= ...</code>).</p>`,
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
assert np.allclose(params["w"], -0.1), f"after step 1: {params['w']}"
opt.step(params, g)
assert np.allclose(params["w"], -0.29), f"after step 2 should be -0.29 (velocity 1.9), got {params['w']}"`,
      hint: "v = beta * old_v + grad (old_v is 0 at first); then params[k] -= lr * v. Store v back." },
    { title: "Adam", prompt: R`<p>Complete <code>class Adam</code> with <code>step(self, params, grads)</code>, using the formulas above (with bias correction; <code>t</code> counts steps starting at 1). In place updates.</p>`,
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
assert np.allclose(params["w"], [0.9, 1.1], atol=1e-6), f"first step should move by ~lr against the sign: {params['w']}"
# minimise sum(p^2)
opt = Adam(lr=0.1)
p = {"p": np.array([3.0, -2.0])}
for _ in range(300):
    opt.step(p, {"p": 2 * p["p"]})
assert np.all(np.abs(p["p"]) < 0.05), f"Adam did not converge: {p['p']}"`,
      hint: "m and v are dictionaries keyed by name (start at 0). Bias-correct with (1 - b**t), then params[k] -= lr * mhat / (sqrt(vhat) + eps)." },
    { title: "Train the spiral with Adam", prompt: R`<p>Use the provided <code>Adam</code> to train the spiral network: write <code>train_adam(X, y, steps)</code> (full batch, 64 hidden, <code>Adam(lr=0.02)</code>) returning the params. Notice how few steps it needs compared with plain gradient descent.</p>`,
      setup: MLP + R`class Adam:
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
    plot(losses, "Adam loss")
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
    plot(losses, "Adam loss")
    return params
`,
      test: R`X, y = make_spiral()
params = train_adam(X, y, 600)
acc = np.mean(predict(params, X) == y)
assert acc >= 0.95, f"accuracy {acc:.1%} after 600 Adam steps"`,
      hint: "loss, grads = loss_and_grads(params, X, y); opt.step(params, grads)." },
  ],
  quiz: [
    { q: "Why does Adam use bias correction?", options: ["To avoid overfitting", "m and v start at zero, so early estimates are too small", "To speed up matmul", "It does not need it"], answer: 1, why: "Early on, the running averages are dragged toward their zero start; dividing by (1 - beta^t) fixes this." },
    { q: "Typical learning rates: Adam vs plain SGD?", options: ["Adam ~1e-3, SGD ~1e-1", "They are identical", "Adam is larger", "Learning rate doesn't matter for Adam"], answer: 0, why: "Adam normalises step sizes by gradient scale, so its lr is much smaller, often 1e-3 or 3e-4." },
  ],
});

add({
  id: "conv", part: PART, title: "Convolutions: seeing images", minutes: 35,
  theory: R`
<p>An image has structure: nearby pixels relate, and a cat is a cat wherever it sits in the picture. A normal layer ignores all that — it treats the 784 pixels of a digit as 784 unrelated numbers. A <b>convolution</b> uses a tiny set of weights (a <b>kernel</b>, say 3×3) and slides it across the image, computing a weighted sum at every position:</p>
<pre><code>out[i, j] = sum over a, b of  img[i+a, j+b] * kernel[a, b]</code></pre>
<p>Same weights everywhere = far fewer parameters, and the ability to detect a pattern anywhere. A kernel like <code>[[1,0,-1],[1,0,-1],[1,0,-1]]</code> lights up on vertical edges. In a real CNN, the kernels are <i>learned</i> rather than designed: early layers find edges, later ones find textures, then parts, then objects.</p>
<p>Output size for input n, kernel k, padding p, stride s: <code>(n + 2p - k) // s + 1</code>.</p>
<p><b>Max pooling</b> shrinks the image by keeping the maximum of each 2×2 block — keeping "was the pattern here?" while discarding precise position.</p>
<p>(Deep learning libraries compute "convolution" without flipping the kernel — technically cross-correlation. Everyone just says convolution. So do we.)</p>`,
  tasks: [
    { title: "Output size", prompt: R`<p>Write <code>conv_out_size(n, k, p, s)</code> using the formula above.</p>`,
      starter: R`def conv_out_size(n, k, p, s):
    pass
`,
      solution: R`def conv_out_size(n, k, p, s):
    return (n + 2 * p - k) // s + 1
`,
      test: R`assert conv_out_size(28, 3, 0, 1) == 26
assert conv_out_size(28, 3, 1, 1) == 28
assert conv_out_size(32, 5, 2, 2) == 16`,
      hint: "(n + 2*p - k) // s + 1" },
    { title: "Convolve by hand", prompt: R`<p>Write <code>conv2d(img, kernel)</code>: 2-D arrays, no padding, stride 1 ("valid" convolution). Output shape <code>(H-kh+1, W-kw+1)</code>. Use loops over output positions, and a NumPy multiply-and-sum for each window.</p>`,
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
assert out.shape == (3, 3), f"shape {out.shape}"
assert np.allclose(out, -5.0), f"each window is a - (a+5) = -5, got {out}"
edge = np.zeros((6, 6)); edge[:, 3:] = 1.0
vk = np.array([[1., 0., -1.]] * 3)
resp = conv2d(edge, vk)
assert np.abs(resp[:, 0]).sum() == 0 and np.abs(resp[:, 1]).sum() > 0, "the vertical-edge kernel should respond only near the edge"`,
      hint: "For each (i, j): out[i, j] = np.sum(img[i:i+kh, j:j+kw] * kernel)." },
    { title: "Max pooling", prompt: R`<p>Write <code>maxpool2(img)</code> halving each dimension by taking the max of every non-overlapping 2×2 block (assume even height and width). Try <code>reshape</code> to (H/2, 2, W/2, 2) and <code>.max(axis=(1, 3))</code>.</p>`,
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
assert np.array_equal(maxpool2(img), [[4, 5], [1, 9]]), f"got {maxpool2(img)}"`,
      hint: "img.reshape(H//2, 2, W//2, 2).max(axis=(1, 3)) groups pixels into 2x2 blocks." },
  ],
  quiz: [
    { q: "Why does a conv layer need far fewer parameters than a fully connected layer on an image?", options: ["It ignores most pixels", "The same small kernel is reused at every position", "It uses sparse images", "It has no bias"], answer: 1, why: "A 3×3 kernel has 9 weights no matter how big the image is, and it detects its pattern anywhere." },
    { q: "28×28 input, 5×5 kernel, no padding, stride 1. Output size?", options: ["28", "24", "23", "5"], answer: 1, why: "28 − 5 + 1 = 24." },
  ],
});
})();
