(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const PART = "Part 2 · How machines learn";

add({
  id: "neuron", part: PART, title: "A single neuron", minutes: 25,
  theory: R`
<p>A <b>neuron</b> does three things: (1) multiply each input by a <i>weight</i>, (2) add them up with a <i>bias</i>, (3) squash the result through an <i>activation function</i>.</p>
<pre><code>z = w1*x1 + w2*x2 + ... + b      # = w @ x + b
out = activation(z)
</code></pre>
<p>The classic squasher is the <b>sigmoid</b>: <code>sigmoid(z) = 1 / (1 + exp(-z))</code>. It turns any number into something between 0 and 1: big positive → near 1, big negative → near 0, zero → 0.5. You can read the output as a probability: "how sure am I that this is a yes?"</p>
<p>The weights are the "knowledge". Training = finding good weights. First, though, let's pick them by hand to feel what they do. A neuron with weights (1, 1) and bias −1.5 fires only when <i>both</i> inputs are 1 — that is a logical AND gate, built from numbers.</p>
<div class="callout idea"><b>Big idea:</b> a weight says how much an input matters (and in which direction); the bias says how easily the neuron fires. Everything that follows is just many of these, wired together, with the numbers found automatically.</div>`,
  tasks: [
    { title: "Sigmoid", prompt: R`<p>Write <code>sigmoid(z)</code> that works on numbers and arrays: <code>1 / (1 + exp(-z))</code>.</p>`,
      starter: R`import numpy as np

def sigmoid(z):
    pass
`,
      solution: R`import numpy as np

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))
`,
      test: R`s = sigmoid(np.array([-1000., 0., 1000.]))
assert np.allclose(s, [0, 0.5, 1]), f"got {s}"
assert not np.any(np.isnan(s)), "NaN appeared"
assert abs(sigmoid(1.0) - 0.7310585786) < 1e-6`,
      hint: "np.exp works on arrays. Very negative z makes exp(-z) huge (inf), and 1/inf is 0 — that's fine." },
    { title: "The neuron", prompt: R`<p>Write <code>neuron(x, w, b)</code> returning <code>sigmoid(w @ x + b)</code> for a single input vector <code>x</code>.</p>`,
      setup: R`import numpy as np
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))`,
      starter: R`def neuron(x, w, b):
    pass
`,
      solution: R`def neuron(x, w, b):
    return sigmoid(np.dot(w, x) + b)
`,
      test: R`out = neuron(np.array([1., 2.]), np.array([0.5, -0.25]), 0.0)
assert abs(out - 0.5) < 1e-9, f"w@x = 0 so the output should be 0.5, got {out}"
out = neuron(np.array([2., 2.]), np.array([1., 1.]), 0.0)
assert abs(out - sigmoid(4.0)) < 1e-9, f"got {out}"`,
      hint: "z = np.dot(w, x) + b, then sigmoid(z). sigmoid is already defined for you." },
    { title: "Build an AND gate", prompt: R`<p>Return weights and bias so that the neuron outputs <b>above 0.9</b> for input (1, 1) and <b>below 0.1</b> for (0,0), (0,1), (1,0). Write <code>and_params()</code> returning <code>(w, b)</code> where <code>w</code> is a length-2 array. Pick numbers by hand!</p>`,
      setup: R`import numpy as np
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))
def neuron(x, w, b):
    return sigmoid(np.dot(w, x) + b)`,
      starter: R`def and_params():
    w = np.array([0.0, 0.0])
    b = 0.0
    return w, b
`,
      solution: R`def and_params():
    w = np.array([10.0, 10.0])
    b = -15.0
    return w, b
`,
      test: R`w, b = and_params()
w = np.asarray(w, dtype=float)
for (a, c), want_high in [((0, 0), False), ((0, 1), False), ((1, 0), False), ((1, 1), True)]:
    out = neuron(np.array([a, c], dtype=float), w, b)
    if want_high: assert out > 0.9, f"input ({a},{c}) should give > 0.9, got {out:.3f}"
    else: assert out < 0.1, f"input ({a},{c}) should give < 0.1, got {out:.3f}"`,
      hint: "You want w1*x1 + w2*x2 + b to be strongly positive only when both are 1. Try large equal weights and a negative bias between 'one input on' and 'both on'." },
  ],
  quiz: [
    { q: "What does sigmoid(0) equal?", options: ["0", "0.5", "1", "-1"], answer: 1, why: "exp(0) = 1, so 1 / (1 + 1) = 0.5: the 'undecided' point." },
    { q: "In a neuron, what does the bias do?", options: ["Scales the input", "Shifts how easily it fires, independent of the input", "Chooses the activation", "Nothing, it can be removed"], answer: 1, why: "It is added to the weighted sum. A big negative bias means the neuron needs a lot of input evidence to fire." },
  ],
});

add({
  id: "loss", part: PART, title: "Loss: measuring how wrong you are", minutes: 25,
  theory: R`
<p>To learn, a network needs a single number that says <b>how wrong it is</b>: the <b>loss</b>. Training means making this number small. Different problems use different losses.</p>
<p><b>Mean squared error</b> (regression — predicting a number): <code>mean((pred - target)**2)</code>. Squaring makes errors positive and punishes big mistakes extra.</p>
<p><b>Binary cross-entropy</b> (yes/no questions, with prediction p = probability of "yes"):</p>
<pre><code>loss = -mean( y*log(p) + (1-y)*log(1-p) )</code></pre>
<p>If the truth is y=1, only <code>-log(p)</code> counts: p=0.99 costs 0.01, p=0.01 costs 4.6. Being confidently wrong is punished brutally. Because <code>log(0)</code> is minus infinity, clip p into <code>[1e-12, 1-1e-12]</code>.</p>
<p><b>Accuracy</b> (fraction correct) is what humans care about, but it is flat and jumpy, so we can't train on it. The loss is smooth, so we can follow it downhill. Hold that thought — it is the next lesson.</p>`,
  tasks: [
    { title: "Mean squared error", prompt: R`<p>Write <code>mse(pred, target)</code>.</p>`,
      starter: R`import numpy as np

def mse(pred, target):
    pass
`,
      solution: R`import numpy as np

def mse(pred, target):
    return np.mean((pred - target) ** 2)
`,
      test: R`assert abs(mse(np.array([1., 2., 3.]), np.array([1., 2., 5.])) - 4/3) < 1e-9
assert mse(np.array([2.]), np.array([2.])) == 0`,
      hint: "Subtract, square, take the mean." },
    { title: "Binary cross-entropy", prompt: R`<p>Write <code>bce(p, y)</code>: clip <code>p</code> to [1e-12, 1-1e-12] first, then average <code>-(y*log(p) + (1-y)*log(1-p))</code>.</p>`,
      starter: R`import numpy as np

def bce(p, y):
    pass
`,
      solution: R`import numpy as np

def bce(p, y):
    p = np.clip(p, 1e-12, 1 - 1e-12)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
`,
      test: R`p = np.array([0.9, 0.2]); y = np.array([1., 0.])
want = -(np.log(0.9) + np.log(0.8)) / 2
assert abs(bce(p, y) - want) < 1e-9, f"got {bce(p, y)}, want {want}"
v = bce(np.array([0.0, 1.0]), np.array([1., 0.]))
assert np.isfinite(v), "confidently wrong should be a big number, not inf/nan: did you clip?"
assert v > 20`,
      hint: "np.clip(p, 1e-12, 1-1e-12) keeps log() finite." },
    { title: "Accuracy", prompt: R`<p>Write <code>accuracy(p, y)</code>: predict 1 when <code>p &gt;= 0.5</code> else 0, and return the fraction that match <code>y</code>.</p>`,
      starter: R`import numpy as np

def accuracy(p, y):
    pass
`,
      solution: R`import numpy as np

def accuracy(p, y):
    return np.mean((p >= 0.5) == (y == 1))
`,
      test: R`assert accuracy(np.array([0.9, 0.2, 0.6, 0.4]), np.array([1, 0, 0, 0])) == 0.75`,
      hint: "(p >= 0.5) is a boolean array. Compare it with y and take the mean." },
  ],
  quiz: [
    { q: "Truth is y = 1 and the model says p = 0.01. Which describes the cross-entropy cost?", options: ["Tiny", "About 0.01", "Large (about 4.6)", "Zero"], answer: 2, why: "-log(0.01) = 4.6. Confident and wrong is expensive, which is exactly the pressure we want." },
    { q: "Why can't we train directly on accuracy?", options: ["It's too slow to compute", "It changes in jumps, so small weight changes give no useful direction", "It is always 50%", "It needs labels"], answer: 1, why: "A tiny weight change usually flips no predictions, so there is no slope to follow. A smooth loss always tells us which way is downhill." },
  ],
});

add({
  id: "derivatives", part: PART, title: "Derivatives and the gradient", minutes: 30,
  theory: R`
<p>Learning needs one question answered over and over: <b>"if I nudge this weight up a tiny bit, does the loss go up or down, and by how much?"</b> That number is the <b>derivative</b> (the slope). With many weights, the list of slopes — one per weight — is the <b>gradient</b>. It points <i>uphill</i>, so we step the opposite way.</p>
<p>You don't need to be a calculus expert. You can always measure the slope numerically by nudging:</p>
<pre><code>slope ≈ ( f(x + h) - f(x - h) ) / (2h)       # h tiny, like 1e-5</code></pre>
<p>That's the "central difference". It's slow (one extra evaluation per weight) but dead simple and almost always correct, so we use it as a <b>gradient check</b> to catch bugs in the fast formulas (backpropagation) that real networks use. Professionals do exactly this.</p>
<p>A few derivatives worth remembering: <code>d/dx x² = 2x</code>, <code>d/dx (a·x) = a</code>, <code>d/dx sigmoid(x) = s(1−s)</code>, and the chain rule: if <code>y = f(g(x))</code> then <code>dy/dx = f'(g(x))·g'(x)</code> — slopes multiply along a chain. Backprop is the chain rule, applied carefully.</p>`,
  tasks: [
    { title: "Numerical slope", prompt: R`<p>Write <code>slope(f, x, h=1e-5)</code> using the central difference for a function of one number.</p>`,
      starter: R`def slope(f, x, h=1e-5):
    pass
`,
      solution: R`def slope(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)
`,
      test: R`assert abs(slope(lambda x: x ** 2, 3.0) - 6.0) < 1e-6
assert abs(slope(lambda x: 5 * x + 1, 10.0) - 5.0) < 1e-6
import math
assert abs(slope(math.sin, 0.0) - 1.0) < 1e-6`,
      hint: "(f(x+h) - f(x-h)) / (2*h)" },
    { title: "Numerical gradient", prompt: R`<p>Write <code>num_grad(f, x, h=1e-5)</code> where <code>x</code> is a NumPy array of any shape and <code>f(x)</code> returns a single number. Return an array the same shape as <code>x</code> holding the slope along each entry. Nudge one entry at a time (loop over <code>x.size</code> using <code>x.flat</code> or <code>np.nditer</code>). Don't modify the caller's <code>x</code> permanently.</p>`,
      starter: R`import numpy as np

def num_grad(f, x, h=1e-5):
    g = np.zeros_like(x, dtype=float)
    # for each entry: nudge up, evaluate, nudge down, evaluate, restore
    return g
`,
      solution: R`import numpy as np

def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy()
    g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]
        x.flat[i] = old + h
        up = f(x)
        x.flat[i] = old - h
        down = f(x)
        x.flat[i] = old
        g.flat[i] = (up - down) / (2 * h)
    return g
`,
      test: R`f = lambda x: np.sum(x ** 2)
x = np.array([[1., -2.], [3., 0.5]])
g = num_grad(f, x)
assert g.shape == x.shape
assert np.allclose(g, 2 * x, atol=1e-5), f"got {g}"
w = np.array([1., 2., 3.])
assert np.allclose(num_grad(lambda w: w @ np.array([4., 5., 6.]), w), [4, 5, 6], atol=1e-5)
assert np.array_equal(x, [[1., -2.], [3., 0.5]]), "you changed the caller's x!"`,
      hint: "x.flat[i] lets you index any-shaped array with one number. Put the original value back after each nudge." },
    { title: "Gradient check", prompt: R`<p>Write <code>rel_error(a, b)</code> returning <code>max |a−b| / max(1e-8, |a|+|b|)</code> elementwise-max across the arrays. This is the standard number professionals use to say "my analytic gradient matches the numerical one" (below about 1e-6 is great).</p>`,
      starter: R`import numpy as np

def rel_error(a, b):
    pass
`,
      solution: R`import numpy as np

def rel_error(a, b):
    return np.max(np.abs(a - b) / np.maximum(1e-8, np.abs(a) + np.abs(b)))
`,
      test: R`a = np.array([1., 2., 3.])
assert rel_error(a, a) == 0
assert abs(rel_error(np.array([1.0]), np.array([1.1])) - 0.1 / 2.1) < 1e-9
assert rel_error(np.array([0.0]), np.array([0.0])) == 0`,
      hint: "Compute |a-b| / (|a|+|b|) per element, using np.maximum(1e-8, ...) in the denominator, then np.max." },
  ],
  quiz: [
    { q: "The gradient of the loss points…", options: ["Toward lower loss", "Toward higher loss (uphill)", "Sideways", "At the minimum"], answer: 1, why: "It points where loss rises fastest. So we subtract it: step the opposite way to go downhill." },
    { q: "Why keep a slow numerical gradient if backprop is faster?", options: ["It is more accurate", "To verify the fast formula has no bugs", "Backprop can't do matrices", "It is required by PyTorch"], answer: 1, why: "A gradient check is how you catch subtle backprop bugs; the network would still 'train' but badly." },
  ],
});

add({
  id: "gd", part: PART, title: "Gradient descent", minutes: 30,
  theory: R`
<p>You are blindfolded on a hilly field and want the lowest point. You can feel the slope under your feet. Strategy: <b>take a small step downhill, repeat</b>. That is gradient descent — and it is how essentially all neural networks are trained, from this toy to GPT.</p>
<pre><code>for step in range(steps):
    g = gradient(x)        # slope at the current spot
    x = x - lr * g         # step against it
</code></pre>
<p><code>lr</code> is the <b>learning rate</b>, the step size. Too small: it crawls. Too big: it overshoots the valley and bounces away — the loss explodes. Finding a good learning rate is one of the most important practical skills in deep learning.</p>
<p>For <code>f(x) = (x-3)²</code> the gradient is <code>2(x-3)</code>. Starting at 0 with lr=0.1 you move 0 → 0.6 → 1.08 → … → 3. Each step multiplies the remaining distance by <code>1 - 2·lr = 0.8</code>. If lr &gt; 1 the factor's size exceeds 1 and you diverge.</p>
<p>Use <code>plot(values, 'title')</code> in the exercises to draw a curve — watching the loss fall (or explode) is half the fun.</p>`,
  tasks: [
    { title: "Gradient descent loop", prompt: R`<p>Write <code>gd(grad, x0, lr, steps)</code>. Start at <code>x0</code>, repeat <code>steps</code> times: <code>x = x - lr * grad(x)</code>. Return the list of every x visited, including the start (length <code>steps + 1</code>). It should work for numbers and NumPy arrays.</p>`,
      starter: R`def gd(grad, x0, lr, steps):
    path = [x0]
    return path
`,
      solution: R`def gd(grad, x0, lr, steps):
    x = x0
    path = [x0]
    for _ in range(steps):
        x = x - lr * grad(x)
        path.append(x)
    return path
`,
      test: R`path = gd(lambda x: 2 * (x - 3), 0.0, 0.1, 60)
assert len(path) == 61, f"path should have steps+1 = 61 entries, has {len(path)}"
assert abs(path[-1] - 3.0) < 1e-4, f"should end near 3, ended at {path[-1]}"
plot([(p - 3) ** 2 for p in path], "loss (x-3)^2")`,
      hint: "Keep a variable x, update it each iteration, and append it to the list." },
    { title: "A narrow valley", prompt: R`<p>Minimise <code>f(x, y) = x² + 10y²</code> (a long thin valley). Its gradient is <code>[2x, 20y]</code>. Write <code>minimize_bowl(lr, steps)</code> that starts at <code>[5, 5]</code>, uses <code>gd</code> (provided), and returns the final value of <code>f</code>. Then choose a learning rate in the test by trial: <b>a small lr is slow, a large one explodes</b> — try calling your function with a few values and printing.</p>`,
      setup: R`def gd(grad, x0, lr, steps):
    x = x0
    path = [x0]
    for _ in range(steps):
        x = x - lr * grad(x)
        path.append(x)
    return path`,
      starter: R`import numpy as np

def minimize_bowl(lr, steps):
    pass

for lr in [0.001, 0.05, 0.09, 0.11]:
    print(lr, minimize_bowl(lr, 100))
`,
      solution: R`import numpy as np

def minimize_bowl(lr, steps):
    grad = lambda p: np.array([2 * p[0], 20 * p[1]])
    path = gd(grad, np.array([5.0, 5.0]), lr, steps)
    x, y = path[-1]
    return x ** 2 + 10 * y ** 2

for lr in [0.001, 0.05, 0.09, 0.11]:
    print(lr, minimize_bowl(lr, 100))
`,
      test: R`assert minimize_bowl(0.09, 200) < 1e-6, "with lr=0.09 it should converge"
assert minimize_bowl(0.11, 100) > 1e6, "with lr=0.11 the steep direction should diverge — check your gradient is [2x, 20y]"`,
      hint: "The steep direction y has slope 20y, so each step multiplies y by (1 - 20*lr). Past lr=0.1 that factor's size exceeds 1 and y blows up." },
    { title: "Make it diverge", prompt: R`<p>For <code>f(x) = x²</code> (gradient <code>2x</code>) starting at x = 1, write <code>diverging_lr()</code> that returns a learning rate for which 20 steps of gradient descent make |x| <b>bigger than it started</b>. (Why does this happen? Work out the multiplier per step.)</p>`,
      setup: R`def gd(grad, x0, lr, steps):
    x = x0
    path = [x0]
    for _ in range(steps):
        x = x - lr * grad(x)
        path.append(x)
    return path`,
      starter: R`def diverging_lr():
    return 0.1
`,
      solution: R`def diverging_lr():
    return 1.5
`,
      test: R`lr = diverging_lr()
path = gd(lambda x: 2 * x, 1.0, lr, 20)
assert abs(path[-1]) > 1.0, f"with lr={lr}, |x| ended at {abs(path[-1]):.3g}: that is not diverging"
plot([abs(p) for p in path], "|x| grows")`,
      hint: "Each step does x -> x - lr*2x = x*(1 - 2*lr). You need |1 - 2*lr| > 1, i.e. lr > 1." },
  ],
  quiz: [
    { q: "You set the learning rate far too high. What do you typically see?", options: ["Loss decreases very slowly", "Loss bounces around or explodes to huge numbers/NaN", "Nothing changes", "Accuracy is perfect"], answer: 1, why: "Steps overshoot the valley, landing higher up the other side each time." },
    { q: "In x = x - lr * grad(x), why the minus sign?", options: ["Convention only", "The gradient points uphill and we want to go down", "To keep x positive", "To make it faster"], answer: 1, why: "The gradient is the direction of steepest increase." },
  ],
});

add({
  id: "linreg", part: PART, title: "Learning a line: linear regression", minutes: 35,
  theory: R`
<p>Time for your first real learning program. We have data points <code>(x, y)</code> that lie roughly on a line, and we want the machine to find the slope <code>w</code> and intercept <code>b</code> itself.</p>
<ol>
<li>Guess: <code>pred = w*x + b</code> (start with w=0, b=0).</li>
<li>Measure the loss: <code>L = mean((pred - y)²)</code>.</li>
<li>Compute the gradient. With <code>err = pred - y</code> the calculus gives:<br><code>dL/dw = 2 * mean(err * x)</code> and <code>dL/db = 2 * mean(err)</code></li>
<li>Step: <code>w -= lr*dw</code>, <code>b -= lr*db</code>. Repeat.</li>
</ol>
<p>With many features, <code>X</code> is (n, d) and <code>w</code> is a vector of length d: <code>pred = X @ w + b</code> and <code>dL/dw = (2/n) * X.T @ err</code> (note the transpose — shapes tell you it must be so: (d, n) @ (n,) = (d,)).</p>
<p>This is a neural network with one neuron and no activation. Everything later is the same recipe with more parts: <b>predict, measure loss, get gradients, step</b>.</p>`,
  tasks: [
    { title: "Fit a line", prompt: R`<p>Write <code>fit_line(x, y, lr, steps)</code> that learns <code>w</code> and <code>b</code> by gradient descent (start at 0) and returns <code>(w, b)</code>. Plot the loss to watch it learn.</p>`,
      starter: R`import numpy as np

def fit_line(x, y, lr, steps):
    w, b = 0.0, 0.0
    losses = []
    for _ in range(steps):
        pass   # predict, compute error, gradients, update
    plot(losses, "loss")
    return w, b
`,
      solution: R`import numpy as np

def fit_line(x, y, lr, steps):
    w, b = 0.0, 0.0
    losses = []
    for _ in range(steps):
        pred = w * x + b
        err = pred - y
        losses.append(np.mean(err ** 2))
        dw = 2 * np.mean(err * x)
        db = 2 * np.mean(err)
        w -= lr * dw
        b -= lr * db
    plot(losses, "loss")
    return w, b
`,
      test: R`rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 200)
y = 3 * x + 2 + rng.normal(0, 0.1, 200)
w, b = fit_line(x, y, 0.1, 1500)
assert abs(w - 3) < 0.1, f"w should be near 3, got {w:.3f}"
assert abs(b - 2) < 0.1, f"b should be near 2, got {b:.3f}"`,
      hint: "pred = w*x + b; err = pred - y; dw = 2*mean(err*x); db = 2*mean(err)." },
    { title: "Many features", prompt: R`<p>Write <code>fit_linear(X, y, lr, steps)</code> for <code>X</code> of shape (n, d). Learn a weight vector <code>w</code> (length d) and bias <code>b</code>. Return <code>(w, b)</code>.</p>`,
      starter: R`import numpy as np

def fit_linear(X, y, lr, steps):
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        pass
    return w, b
`,
      solution: R`import numpy as np

def fit_linear(X, y, lr, steps):
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        err = X @ w + b - y
        w -= lr * (2 / n) * (X.T @ err)
        b -= lr * 2 * err.mean()
    return w, b
`,
      test: R`rng = np.random.default_rng(1)
X = rng.normal(size=(300, 3))
true_w = np.array([1.5, -2.0, 0.5])
y = X @ true_w + 4 + rng.normal(0, 0.05, 300)
w, b = fit_linear(X, y, 0.1, 500)
assert np.allclose(w, true_w, atol=0.05), f"w = {w}, want about {true_w}"
assert abs(b - 4) < 0.05, f"b = {b}"`,
      hint: "err = X @ w + b - y has shape (n,). The weight gradient is (2/n) * X.T @ err — shape (d,)." },
    { title: "R² score", prompt: R`<p>How good is a fit? Write <code>r2(pred, y)</code> = <code>1 - SS_res / SS_tot</code> where <code>SS_res = sum((y-pred)²)</code> and <code>SS_tot = sum((y-mean(y))²)</code>. 1.0 is perfect, 0.0 is "no better than predicting the average".</p>`,
      starter: R`import numpy as np

def r2(pred, y):
    pass
`,
      solution: R`import numpy as np

def r2(pred, y):
    return 1 - np.sum((y - pred) ** 2) / np.sum((y - y.mean()) ** 2)
`,
      test: R`y = np.array([1., 2., 3., 4.])
assert abs(r2(y, y) - 1.0) < 1e-12
assert abs(r2(np.full(4, y.mean()), y)) < 1e-12
assert abs(r2(np.array([1., 2., 3., 5.]), y) - (1 - 1 / 5)) < 1e-9`,
      hint: "Two sums of squares, then 1 - ratio." },
  ],
  quiz: [
    { q: "In the multi-feature gradient (2/n) * X.T @ err, what is the shape of the result for X of shape (n, d)?", options: ["(n,)", "(d,)", "(n, d)", "(1,)"], answer: 1, why: "(d, n) @ (n,) collapses n, leaving (d,): one gradient entry per weight." },
    { q: "Your loss curve goes down smoothly then flattens. What does that mean?", options: ["It is broken", "Learning has converged (or slowed): extra steps barely help", "The learning rate is too high", "You must restart"], answer: 1, why: "Near the minimum the slope vanishes, so steps shrink. That is healthy." },
  ],
});

add({
  id: "logreg", part: PART, title: "Learning to classify: logistic regression", minutes: 35,
  theory: R`
<p>Now the answer is a category (yes/no) instead of a number. A neuron with a sigmoid does exactly this: <code>p = sigmoid(X @ w + b)</code> is the probability of "yes". Train with binary cross-entropy.</p>
<p>The beautiful fact: for sigmoid + cross-entropy the gradient is almost identical to linear regression's:</p>
<pre><code>err = p - y                # (n,)   prediction minus truth
dw = X.T @ err / n         # (d,)
db = err.mean()
</code></pre>
<p>(Derivation sketch: the sigmoid's slope <code>p(1-p)</code> cancels with the log's slope in the cross-entropy. You will <i>verify</i> this with your own gradient checker rather than taking it on faith.)</p>
<p>The decision boundary of this model is a straight line (or plane): the points where <code>w@x + b = 0</code>. Real problems are rarely separable by a line — which is exactly why we will add hidden layers in Part 3.</p>`,
  tasks: [
    { title: "Logistic gradients", prompt: R`<p>Write <code>logistic_grads(X, y, w, b)</code> returning <code>(dw, db)</code> for the mean binary cross-entropy of <code>p = sigmoid(X @ w + b)</code>. The test compares you against a numerical gradient.</p>`,
      setup: R`import numpy as np
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))
def bce(p, y):
    p = np.clip(p, 1e-12, 1 - 1e-12)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
def num_grad(f, x, h=1e-5):
    x = x.astype(float).copy(); g = np.zeros_like(x)
    for i in range(x.size):
        old = x.flat[i]; x.flat[i] = old + h; up = f(x); x.flat[i] = old - h; dn = f(x); x.flat[i] = old
        g.flat[i] = (up - dn) / (2 * h)
    return g`,
      starter: R`def logistic_grads(X, y, w, b):
    pass
`,
      solution: R`def logistic_grads(X, y, w, b):
    p = sigmoid(X @ w + b)
    err = p - y
    return X.T @ err / len(y), err.mean()
`,
      test: R`rng = np.random.default_rng(3)
X = rng.normal(size=(20, 4)); y = (rng.random(20) > 0.5).astype(float)
w = rng.normal(size=4); b = 0.3
dw, db = logistic_grads(X, y, w, b)
nw = num_grad(lambda w_: bce(sigmoid(X @ w_ + b), y), w)
nb = num_grad(lambda b_: bce(sigmoid(X @ w + b_[0]), y), np.array([b]))[0]
assert np.allclose(dw, nw, atol=1e-6), f"dw wrong.\nyours:    {dw}\nnumerical: {nw}"
assert abs(db - nb) < 1e-6, f"db wrong: {db} vs numerical {nb}"`,
      hint: "p = sigmoid(X @ w + b); err = p - y; dw = X.T @ err / n; db = err.mean()." },
    { title: "Train a classifier", prompt: R`<p>Two clouds of points: class 0 around (−2, −2), class 1 around (2, 2). Write <code>train_logistic(X, y, lr, steps)</code> that learns <code>w, b</code> using the provided <code>logistic_grads</code>, and returns them.</p>`,
      setup: R`import numpy as np
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))
def logistic_grads(X, y, w, b):
    p = sigmoid(X @ w + b)
    err = p - y
    return X.T @ err / len(y), err.mean()`,
      starter: R`def train_logistic(X, y, lr, steps):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(steps):
        pass
    return w, b
`,
      solution: R`def train_logistic(X, y, lr, steps):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(steps):
        dw, db = logistic_grads(X, y, w, b)
        w -= lr * dw
        b -= lr * db
    return w, b
`,
      test: R`rng = np.random.default_rng(4)
X = np.vstack([rng.normal(-2, 1, (100, 2)), rng.normal(2, 1, (100, 2))])
y = np.array([0.] * 100 + [1.] * 100)
w, b = train_logistic(X, y, 0.1, 500)
acc = np.mean((sigmoid(X @ w + b) >= 0.5) == (y == 1))
assert acc > 0.97, f"accuracy only {acc:.2%}"
assert np.all(w > 0), f"both weights should be positive, got {w}"`,
      hint: "Each step: dw, db = logistic_grads(X, y, w, b); w -= lr*dw; b -= lr*db." },
    { title: "The decision boundary", prompt: R`<p>The boundary is where <code>w1*x + w2*y + b = 0</code>. Write <code>boundary_y(w, b, x)</code> returning the y-value on that line for a given x (assume <code>w[1] != 0</code>).</p>`,
      starter: R`def boundary_y(w, b, x):
    pass
`,
      solution: R`def boundary_y(w, b, x):
    return -(w[0] * x + b) / w[1]
`,
      test: R`w = np.array([1.0, 2.0]); b = -4.0
assert abs(boundary_y(w, b, 0.0) - 2.0) < 1e-9
assert abs(boundary_y(w, b, 4.0) - 0.0) < 1e-9`,
      hint: "Solve w[0]*x + w[1]*y + b = 0 for y." },
  ],
  quiz: [
    { q: "A single neuron with sigmoid can separate classes only if…", options: ["There are exactly two classes", "A straight line (plane) can split them", "The data is normalised", "n is large"], answer: 1, why: "Its boundary is w@x + b = 0 — flat. Curved boundaries need hidden layers." },
    { q: "p = 0.9 and y = 1, so err = p - y is…", options: ["0.9", "-0.1", "0.1", "1.9"], answer: 1, why: "0.9 − 1 = −0.1. Negative err means 'prediction too low', so the update raises the weights on those inputs." },
  ],
});
})();
