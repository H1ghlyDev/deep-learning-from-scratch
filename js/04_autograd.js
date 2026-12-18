(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const PART = "Part 4 · Build your own autograd (what PyTorch really does)";

const VALUE = R`import math, random

class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def __pow__(self, k):
        out = Value(self.data ** k, (self,), f"**{k}")
        def _backward():
            self.grad += k * self.data ** (k - 1) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,), "tanh")
        def _backward():
            self.grad += (1 - t ** 2) * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,), "relu")
        def _backward():
            self.grad += (out.data > 0) * out.grad
        out._backward = _backward
        return out

    def exp(self):
        out = Value(math.exp(self.data), (self,), "exp")
        def _backward():
            self.grad += out.data * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, seen = [], set()
        def build(v):
            if v not in seen:
                seen.add(v)
                for c in v._prev:
                    build(c)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()

    def __neg__(self): return self * -1
    def __sub__(self, other): return self + (-other)
    def __rsub__(self, other): return other + (-self)
    def __radd__(self, other): return self + other
    def __rmul__(self, other): return self * other
    def __truediv__(self, other): return self * other ** -1
    def __rtruediv__(self, other): return other * self ** -1
`;

add({
  id: "graph", part: PART, title: "Computation graphs and the chain rule", minutes: 35,
  theory: R`
<p>In Part 3 you wrote backprop by hand for one specific network. That doesn't scale: change the architecture and you must re-derive everything. PyTorch, JAX and TensorFlow solve this with <b>automatic differentiation</b>: record every operation as it happens, then replay the record backwards. You are going to build that machine — it's under 100 lines — which is the best possible way to understand deep learning.</p>
<p>Every calculation is a <b>graph</b>. For <code>L = (a*b + c) * d</code>:</p>
<pre><code>a ─┐
   (*) → e ─┐
b ─┘         (+) → f ─┐
c ────────────┘        (*) → L
d ─────────────────────┘</code></pre>
<p><b>Chain rule on a graph:</b> to find how L depends on a node, multiply the local slopes along each path from that node to L, and <i>add up</i> across paths. Walk from L backwards:</p>
<ul>
<li>for <code>y = x1 + x2</code>: each input gets the output's gradient unchanged (local slope 1);</li>
<li>for <code>y = x1 * x2</code>: x1 gets <code>x2 * dy</code>, x2 gets <code>x1 * dy</code>;</li>
<li>if a node feeds two places, <b>accumulate</b> (<code>+=</code>) — a classic bug is writing <code>=</code>.</li>
</ul>
<p>Each node will be an object called <code>Value</code> holding its number (<code>data</code>), its gradient (<code>grad</code>), which nodes created it, and a tiny function that pushes its gradient to them. This design is Andrej Karpathy's "micrograd" — a teaching classic.</p>`,
  tasks: [
    { title: "By hand: the chain rule", prompt: R`<p>With <code>a=2, b=-3, c=10, d=-2</code> and <code>L = (a*b + c) * d</code>, work out by hand (pen and paper!) the gradient of L with respect to each variable. Write <code>manual_grads()</code> returning a dict <code>{"a": ..., "b": ..., "c": ..., "d": ...}</code>.</p>`,
      starter: R`def manual_grads():
    return {"a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0}
`,
      solution: R`def manual_grads():
    # e = a*b = -6 ; f = e + c = 4 ; L = f*d = -8
    # dL/df = d = -2 ; dL/dd = f = 4
    # f = e + c -> dL/de = dL/dc = -2
    # e = a*b   -> dL/da = b * (-2) = 6 ; dL/db = a * (-2) = -4
    return {"a": 6.0, "b": -4.0, "c": -2.0, "d": 4.0}
`,
      test: R`g = manual_grads()
want = {"a": 6.0, "b": -4.0, "c": -2.0, "d": 4.0}
for k in want:
    assert abs(g[k] - want[k]) < 1e-9, f"d L / d {k}: you said {g[k]}, correct is {want[k]}"`,
      hint: "Forward: e = a*b = -6, f = e + c = 4, L = f*d = -8. Backward: dL/df = d, dL/dd = f; the + passes dL/df to both e and c; the * gives a: b*dL/de, b: a*dL/de." },
    { title: "Value: the forward pass", prompt: R`<p>Complete the <code>Value</code> class's <code>__add__</code> and <code>__mul__</code> so that they compute the right <code>data</code>, and remember <code>children</code> (the two inputs). Wrap plain numbers into <code>Value</code> first. (No gradients yet.)</p>`,
      starter: R`class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value({self.data})"

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        pass

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        pass
`,
      solution: R`class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value({self.data})"

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data + other.data, (self, other), "+")

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        return Value(self.data * other.data, (self, other), "*")
`,
      test: R`a, b, c, d = Value(2.0), Value(-3.0), Value(10.0), Value(-2.0)
e = a * b
f = e + c
L = f * d
assert abs(L.data - (-8.0)) < 1e-12, f"L.data = {L.data}, should be -8"
assert L._prev == {f, d}, "L should remember that it came from f and d"
assert e._prev == {a, b}
assert (a + 1).data == 3.0 and (a * 5).data == 10.0, "plain numbers must work too"`,
      hint: "return Value(self.data * other.data, (self, other), '*')" },
  ],
  quiz: [
    { q: "A value x is used in two places in the graph. What must backward do with its gradient?", options: ["Overwrite it with the last one", "Add (accumulate) the contributions from both uses", "Average them", "Take the maximum"], answer: 1, why: "By the chain rule, effects along separate paths add up. Using = instead of += is the classic autograd bug." },
    { q: "For y = a * b, what gradient does a receive from dy?", options: ["dy", "b * dy", "a * dy", "dy / b"], answer: 1, why: "If y = a*b then a small nudge of a changes y by b times as much." },
  ],
});

add({
  id: "backward", part: PART, title: "The backward pass: your own .backward()", minutes: 50,
  theory: R`
<p>Now give each operation a tiny <code>_backward</code> closure that pushes the output's gradient to its inputs, then write the driver. Order matters: a node's gradient must be complete <i>before</i> it passes anything further back. The right order is the reverse of a <b>topological sort</b> (a list where every node comes after the nodes it depends on).</p>
<pre><code>def backward(self):
    topo, seen = [], set()
    def build(v):                 # depth-first: children first, then v
        if v not in seen:
            seen.add(v)
            for c in v._prev: build(c)
            topo.append(v)
    build(self)
    self.grad = 1.0               # dL/dL = 1
    for v in reversed(topo):      # from the output back to the leaves
        v._backward()
</code></pre>
<p>Each operation's closure (shown for <code>*</code>):</p>
<pre><code>out = Value(self.data * other.data, (self, other), "*")
def _backward():
    self.grad  += other.data * out.grad
    other.grad += self.data  * out.grad
out._backward = _backward</code></pre>
<p>More operations you need, with their local derivatives: <code>x**k → k·x^(k−1)</code>, <code>tanh → 1 − tanh²</code>, <code>relu → 1 if out&gt;0 else 0</code>, <code>exp → exp(x)</code>. With <code>pow</code> you get division for free (<code>a/b = a * b**-1</code>), and subtraction via negation.</p>`,
  tasks: [
    { title: "Add and multiply, with backward()", prompt: R`<p>Finish the engine: fill in the <code>_backward</code> bodies of <code>__add__</code> and <code>__mul__</code> (remember <code>+=</code>), and write the <code>backward()</code> driver with the topological sort. The test reproduces your hand-computed gradients from last lesson — and a case where one value is used twice.</p>`,
      starter: R`class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            pass   # push out.grad to self and other
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            pass   # push gradients to self and other
        out._backward = _backward
        return out

    def backward(self):
        pass   # topological sort, set self.grad = 1, then walk in reverse
`,
      solution: R`class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, seen = [], set()
        def build(v):
            if v not in seen:
                seen.add(v)
                for c in v._prev:
                    build(c)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
`,
      test: R`a, b, c, d = Value(2.0), Value(-3.0), Value(10.0), Value(-2.0)
L = (a * b + c) * d
L.backward()
assert (a.grad, b.grad, c.grad, d.grad) == (6.0, -4.0, -2.0, 4.0), f"grads a,b,c,d = {(a.grad, b.grad, c.grad, d.grad)}; want (6, -4, -2, 4)"
x = Value(3.0)
y = x * x + x          # x is used three times
y.backward()
assert y.data == 12.0 and x.grad == 7.0, f"y = x*x + x: dy/dx = 2x + 1 = 7, got {x.grad} (did you use += ?)"
p, q = Value(2.0), Value(5.0)
r = p * q + p * 3
r.backward()
assert p.grad == 8.0 and q.grad == 2.0, f"p.grad={p.grad} (want 8), q.grad={q.grad} (want 2)"`,
      hint: "add: self.grad += out.grad; other.grad += out.grad. mul: self.grad += other.data*out.grad; other.grad += self.data*out.grad. Always +=." },
    { title: "More operations", prompt: R`<p>The class below already has <code>+</code>, <code>*</code> and <code>backward</code>. Fill in the missing local derivatives for <code>__pow__</code> (for a constant exponent <code>k</code>), <code>tanh</code>, <code>relu</code> and <code>exp</code>. The test compares every gradient with a numerical one. (Subtraction and division are built from these for you.)</p>`,
      starter: R`import math

class Value:
    def __init__(self, data, children=(), op=""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def __pow__(self, k):
        out = Value(self.data ** k, (self,), f"**{k}")
        def _backward():
            pass   # d/dx x^k = k * x^(k-1)
        out._backward = _backward
        return out

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,), "tanh")
        def _backward():
            pass   # 1 - t^2
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,), "relu")
        def _backward():
            pass   # 1 where the output is positive else 0
        out._backward = _backward
        return out

    def exp(self):
        out = Value(math.exp(self.data), (self,), "exp")
        def _backward():
            pass   # exp(x) again
        out._backward = _backward
        return out

    def backward(self):
        topo, seen = [], set()
        def build(v):
            if v not in seen:
                seen.add(v)
                for c in v._prev:
                    build(c)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()

    def __neg__(self): return self * -1
    def __sub__(self, other): return self + (-other)
    def __rsub__(self, other): return other + (-self)
    def __radd__(self, other): return self + other
    def __rmul__(self, other): return self * other
    def __truediv__(self, other): return self * other ** -1
    def __rtruediv__(self, other): return other * self ** -1
`,
      solution: VALUE,
      test: R`def check(fn, x0):
    v = Value(x0); out = fn(v); out.backward()
    h = 1e-6
    f = lambda t: fn(Value(t)).data
    num = (f(x0 + h) - f(x0 - h)) / (2 * h)
    assert abs(v.grad - num) < 1e-5, f"at x={x0}: autograd {v.grad:.6f} vs numerical {num:.6f}"
check(lambda x: x ** 3, 1.7)
check(lambda x: x.tanh(), 0.4)
check(lambda x: x.exp(), -0.8)
check(lambda x: x.relu(), 2.0)
check(lambda x: x.relu(), -2.0)
check(lambda x: (x * 3 + 2).tanh() * x ** 2, 0.3)
check(lambda x: 1 / (1 + (-x).exp()), 0.7)     # sigmoid, built from your pieces!
check(lambda x: (x - 2) / (x * x + 1), 1.1)`,
      hint: "pow: self.grad += k * self.data**(k-1) * out.grad. tanh: (1 - t**2) * out.grad. relu: (out.data > 0) * out.grad. exp: out.data * out.grad." },
  ],
  quiz: [
    { q: "Why do we process nodes in reverse topological order?", options: ["Faster", "A node must receive all its gradient contributions before passing gradient to its inputs", "Python requires it", "To save memory"], answer: 1, why: "Otherwise a node would push a partial gradient back and the rest would arrive too late." },
    { q: "You build sigmoid as 1 / (1 + exp(-x)) from your operations. Do you need to write sigmoid's derivative?", options: ["Yes", "No: autograd gets it from the chain rule over the small pieces", "Only for ReLU", "Only on a GPU"], answer: 1, why: "That's the magic of autodiff: composite functions are differentiated automatically as long as every primitive knows its own derivative." },
  ],
});

add({
  id: "micro-nn", part: PART, title: "A neural network on top of your engine", minutes: 45,
  theory: R`
<p>With <code>Value</code> working, a neural network is just Python objects that hold <code>Value</code>s as weights. No special tensor code, no hand-written backprop:</p>
<pre><code>class Neuron:      # one weighted sum + activation
class Layer:       # a list of neurons looking at the same inputs
class MLP:         # a list of layers; MLP(3, [4, 4, 1]) = 3 inputs, two hidden layers of 4, 1 output
</code></pre>
<p>Training uses the loop you know, with one new detail: gradients <b>accumulate</b> (<code>+=</code>), so you must zero every parameter's grad before each <code>backward()</code>.</p>
<pre><code>for step in range(100):
    preds = [model(x) for x in xs]                      # forward
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys)) # a Value
    for p in model.parameters(): p.grad = 0.0           # zero grads
    loss.backward()                                     # backward
    for p in model.parameters(): p.data -= lr * p.grad  # step
</code></pre>
<p>Congratulations in advance: that loop is what every deep learning framework does, from this toy to GPT-class models. The framework you will use in the last part just runs it on whole arrays on a GPU, much faster.</p>`,
  tasks: [
    { title: "Neuron, Layer, MLP", prompt: R`<p>Build the classes. <code>Neuron(nin)</code>: <code>nin</code> weights drawn with <code>random.uniform(-1, 1)</code> (weights first, in order), bias <code>Value(0)</code>; <code>__call__(x)</code> returns <code>tanh(sum(w*x) + b)</code>. <code>Layer(nin, nout)</code> and <code>MLP(nin, nouts)</code> chain them; every layer's output is a list, but the final layer with one neuron should return a single <code>Value</code>. Add <code>parameters()</code> methods. (<code>Value</code> is provided.)</p>`,
      setup: VALUE,
      starter: R`class Neuron:
    def __init__(self, nin):
        pass
    def __call__(self, x):
        pass
    def parameters(self):
        pass

class Layer:
    def __init__(self, nin, nout):
        pass
    def __call__(self, x):
        pass
    def parameters(self):
        pass

class MLP:
    def __init__(self, nin, nouts):
        pass
    def __call__(self, x):
        pass
    def parameters(self):
        pass
`,
      solution: R`class Neuron:
    def __init__(self, nin):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(nin)]
        self.b = Value(0.0)
    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.w, x)), self.b)
        return act.tanh()
    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, nin, nout):
        self.neurons = [Neuron(nin) for _ in range(nout)]
    def __call__(self, x):
        outs = [n(x) for n in self.neurons]
        return outs[0] if len(outs) == 1 else outs
    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, nin, nouts):
        sizes = [nin] + nouts
        self.layers = [Layer(sizes[i], sizes[i + 1]) for i in range(len(nouts))]
    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x
    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
`,
      test: R`random.seed(0)
m = MLP(3, [4, 4, 1])
assert len(m.parameters()) == 4 * 4 + 4 * 5 + 1 * 5, f"parameter count {len(m.parameters())}, want 41"
out = m([2.0, 3.0, -1.0])
assert isinstance(out, Value), "a single-output MLP should return one Value"
assert -1 <= out.data <= 1
out.backward()
assert any(p.grad != 0 for p in m.parameters()), "no gradients flowed!"`,
      hint: "Neuron: sum of w*x plus b, then .tanh(). Layer: one Neuron per output. MLP: sizes = [nin] + nouts; layer i maps sizes[i] -> sizes[i+1]. sum() accepts a start value: sum(items, self.b)." },
    { title: "Train it", prompt: R`<p>Write <code>train(model, xs, ys, lr, steps)</code> with the loop from the lesson (squared error summed over the data). Return the list of losses (floats). The network must learn 4 tiny examples to loss &lt; 0.05. The test also checks the engine still matches numerical gradients at the end.</p>`,
      setup: VALUE + R`class Neuron:
    def __init__(self, nin):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(nin)]
        self.b = Value(0.0)
    def __call__(self, x):
        return sum((wi * xi for wi, xi in zip(self.w, x)), self.b).tanh()
    def parameters(self):
        return self.w + [self.b]
class Layer:
    def __init__(self, nin, nout):
        self.neurons = [Neuron(nin) for _ in range(nout)]
    def __call__(self, x):
        outs = [n(x) for n in self.neurons]
        return outs[0] if len(outs) == 1 else outs
    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]
class MLP:
    def __init__(self, nin, nouts):
        sizes = [nin] + nouts
        self.layers = [Layer(sizes[i], sizes[i + 1]) for i in range(len(nouts))]
    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x
    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]`,
      starter: R`def train(model, xs, ys, lr, steps):
    losses = []
    for _ in range(steps):
        pass
    plot(losses, "loss")
    return losses
`,
      solution: R`def train(model, xs, ys, lr, steps):
    losses = []
    for _ in range(steps):
        preds = [model(x) for x in xs]
        loss = sum((p - y) ** 2 for p, y in zip(preds, ys))
        for p in model.parameters():
            p.grad = 0.0
        loss.backward()
        for p in model.parameters():
            p.data -= lr * p.grad
        losses.append(loss.data)
    plot(losses, "loss")
    return losses
`,
      test: R`xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
random.seed(1)
model = MLP(3, [4, 4, 1])
losses = train(model, xs, ys, 0.1, 200)
assert losses[-1] < 0.05, f"final loss {losses[-1]:.4f}; it should be below 0.05 (is zeroing grads before backward?)"
assert losses[-1] < losses[0] / 4
preds = [model(x).data for x in xs]
assert all((p > 0) == (y > 0) for p, y in zip(preds, ys)), f"signs wrong: {preds}"`,
      hint: "Each step: forward -> loss (sum of squared errors) -> set every p.grad = 0.0 -> loss.backward() -> p.data -= lr * p.grad." },
  ],
  quiz: [
    { q: "What goes wrong if you forget to zero the gradients before backward()?", options: ["Nothing", "Gradients from previous steps pile up and corrupt the update", "It crashes", "Training becomes faster"], answer: 1, why: "Because backward() uses +=, old gradients stay. PyTorch has optimizer.zero_grad() for exactly this reason." },
    { q: "How does PyTorch's loss.backward() relate to what you wrote?", options: ["Unrelated", "Same idea: record operations, walk the graph in reverse applying local derivatives", "It uses numerical differences", "It symbolically solves the maths"], answer: 1, why: "PyTorch autograd is reverse-mode automatic differentiation. Yours works on single numbers, theirs on whole arrays." },
  ],
});
})();
