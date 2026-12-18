// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "graph",
  unit: 4,
  title: "Beregningsgrafer og kædereglen",
  minutes: 35,
  cards: [
    R`<say>I enhed 3 skrev du backprop i hånden til ét bestemt netværk. Det skalerer ikke: ændrer du arkitekturen, må du udlede alt forfra. PyTorch, JAX og TensorFlow løser det med <b>automatisk differentiering</b>: optag hver regneoperation, mens den sker, og afspil optagelsen baglæns. Den maskine bygger du nu — den fylder under 100 linjer, og det er den bedste måde at forstå deep learning på.</say>
<p>Enhver udregning er en <b>graf</b>. For <code>L = (a*b + c) * d</code>:</p>
<flow>a, b{g} => e = a·b{bl} => f = e + c{bl} => L = f·d{o}</flow>
<p style="color:var(--dim);margin-top:-6px"><i>(c kommer ind ved f, og d kommer ind ved L.)</i> Gå igennem grafen — først fremad, så baglæns:</p>
<viz graf/>`,
    {
      q: "Hvad får a i grafen ovenfor, når gradienten løber baglæns gennem <code>e = a·b</code> (hvor dL/de = −2 og b = −3)?",
      options: ["−2", "6", "−3", "4"],
      answer: 1,
      why: "a får b · dL/de = (−3) · (−2) = 6."
    },
    R`<h2>Kædereglen på en graf</h2>
<p>For at finde, hvordan L afhænger af en knude: gang de lokale hældninger langs hver sti fra knuden til L, og <i>læg sammen</i> over stierne. Gå baglæns fra L:</p>
<ul><li>for <code>y = x1 + x2</code>: hver input får outputtets gradient <b>uændret</b> (lokal hældning 1);</li>
<li>for <code>y = x1 * x2</code>: x1 får <code>x2 * dy</code>, og x2 får <code>x1 * dy</code>;</li>
<li>hvis en knude føder to steder, skal du <b>akkumulere</b> (<code>+=</code>) — en klassisk fejl er at skrive <code>=</code>.</li></ul>
<p>Hver knude bliver et objekt kaldet <code>Value</code> med sit tal (<code>data</code>), sin gradient (<code>grad</code>), hvilke knuder der skabte den, og en lille funktion, der sender dens gradient videre. Designet kommer fra Andrej Karpathys «micrograd» — en klassiker i undervisning.</p>`,
    {
      q: "En værdi x bruges to steder i grafen. Hvad skal backward gøre med dens gradient?",
      options: [
        "Overskrive den med den sidste",
        "Lægge bidragene fra begge steder sammen (akkumulere)",
        "Tage gennemsnittet",
        "Tage maksimum"
      ],
      answer: 1,
      why: "Ifølge kædereglen lægges effekter langs forskellige stier sammen. At bruge = i stedet for += er den klassiske autograd-fejl."
    }
  ],
  tasks: [
    {
      title: "I hånden: kædereglen",
      prompt: "<p>Med <code>a=2, b=-3, c=10, d=-2</code> og <code>L = (a*b + c) * d</code> skal du regne ud i hånden (med papir og blyant!) gradienten af L mht. hver variabel. Skriv <code>manual_grads()</code>, der returnerer en dict <code>{\"a\": ..., \"b\": ..., \"c\": ..., \"d\": ...}</code>.</p>",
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
    assert abs(g[k] - want[k]) < 1e-9, f"d L / d {k}: du sagde {g[k]}, rigtigt er {want[k]}"`,
      hint: "Frem: e = a*b = -6, f = e + c = 4, L = f*d = -8. Baglæns: dL/df = d, dL/dd = f; plus sender dL/df til både e og c; gange giver a: b*dL/de, b: a*dL/de."
    },
    {
      title: "Value: forward pass",
      prompt: "<p>Færdiggør klassen <code>Value</code>s <code>__add__</code> og <code>__mul__</code>, så de beregner den rigtige <code>data</code> og husker <code>children</code> (de to input). Pak almindelige tal ind i <code>Value</code> først. (Ingen gradienter endnu.)</p>",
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
assert abs(L.data - (-8.0)) < 1e-12, f"L.data = {L.data}, skal være -8"
assert L._prev == {f, d}, "L skal huske, at den kom fra f og d"
assert e._prev == {a, b}
assert (a + 1).data == 3.0 and (a * 5).data == 10.0, "almindelige tal skal også virke"`,
      hint: "return Value(self.data * other.data, (self, other), '*')"
    }
  ],
  quiz: [
    {
      q: "En værdi x bruges to steder i grafen. Hvad skal backward gøre med dens gradient?",
      options: [
        "Overskrive den med den sidste",
        "Lægge bidragene fra begge brug sammen (akkumulere)",
        "Tage gennemsnittet",
        "Tage maksimum"
      ],
      answer: 1,
      why: "Ifølge kædereglen lægges effekter langs separate stier sammen. At bruge = i stedet for += er den klassiske autograd-fejl."
    },
    {
      q: "For y = a * b, hvilken gradient får a fra dy?",
      options: ["dy", "b * dy", "a * dy", "dy / b"],
      answer: 1,
      why: "Hvis y = a*b, ændrer et lille skub til a y med b gange så meget."
    }
  ]
});

add({
  id: "backward",
  unit: 4,
  title: "Baglæns: din egen .backward()",
  minutes: 50,
  cards: [
    R`<say>Nu giver du hver operation en lille <code>_backward</code>-funktion, der sender outputtets gradient videre til sine input, og skriver så driveren. Rækkefølgen er afgørende: en knudes gradient skal være <i>komplet</i>, før den sender noget videre. Den rigtige rækkefølge er omvendt <b>topologisk sortering</b> (en liste, hvor hver knude kommer efter dem, den afhænger af).</say>
<pre><code>def backward(self):
    topo, seen = [], set()
    def build(v):                 # dybde først: børn først, så v
        if v not in seen:
            seen.add(v)
            for c in v._prev: build(c)
            topo.append(v)
    build(self)
    self.grad = 1.0               # dL/dL = 1
    for v in reversed(topo):      # fra output og tilbage til bladene
        v._backward()</code></pre>`,
    {
      type: "order",
      q: "Sæt kæden i den rigtige rækkefølge, når du kalder <code>L.backward()</code>:",
      items: ["Byg en topologisk liste fra L", "Sæt L.grad = 1", "Gå listen baglæns", "Kald hver knudes _backward()"],
      why: "Først listen, så startværdien 1 for L selv, og så fra output mod input, hvor hver knude sender sin gradient videre."
    },
    R`<h2>Hver operations lukning</h2>
<p>Vist for <code>*</code>:</p>
<pre><code>out = Value(self.data * other.data, (self, other), "*")
def _backward():
    self.grad  += other.data * out.grad
    other.grad += self.data  * out.grad
out._backward = _backward</code></pre>
<p>Flere operationer, du får brug for, med lokale afledte: <code>x**k → k·x^(k−1)</code>, <code>tanh → 1 − tanh²</code>, <code>relu → 1 hvis ud&gt;0 ellers 0</code>, <code>exp → exp(x)</code>. Med <code>pow</code> får du division gratis (<code>a/b = a * b**-1</code>), og subtraktion via negation.</p>`,
    {
      q: "Du bygger sigmoid som <code>1 / (1 + exp(-x))</code> af dine operationer. Skal du skrive sigmoids afledte?",
      options: [
        "Ja",
        "Nej: autograd får den fra kædereglen over de små dele",
        "Kun for ReLU",
        "Kun på en GPU"
      ],
      answer: 1,
      why: "Det er autodiffs magi: sammensatte funktioner differentieres automatisk, så længe hver primitiv kender sin egen afledte."
    }
  ],
  tasks: [
    {
      title: "Plus og gange med backward()",
      prompt: "<p>Færdiggør motoren: udfyld <code>_backward</code>-kroppene i <code>__add__</code> og <code>__mul__</code> (husk <code>+=</code>), og skriv <code>backward()</code>-driveren med topologisk sortering. Testen genskaber dine håndregnede gradienter fra sidste lektion — og et tilfælde, hvor én værdi bruges to gange.</p>",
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
            pass   # send out.grad videre til self og other
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def _backward():
            pass   # send gradienter videre til self og other
        out._backward = _backward
        return out

    def backward(self):
        pass   # topologisk sortering, sæt self.grad = 1, og gå så baglæns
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
assert (a.grad, b.grad, c.grad, d.grad) == (6.0, -4.0, -2.0, 4.0), f"gradienter a,b,c,d = {(a.grad, b.grad, c.grad, d.grad)}; ville have (6, -4, -2, 4)"
x = Value(3.0)
y = x * x + x          # x bruges tre gange
y.backward()
assert y.data == 12.0 and x.grad == 7.0, f"y = x*x + x: dy/dx = 2x + 1 = 7, fik {x.grad} (brugte du += ?)"
p, q = Value(2.0), Value(5.0)
r = p * q + p * 3
r.backward()
assert p.grad == 8.0 and q.grad == 2.0, f"p.grad={p.grad} (skal være 8), q.grad={q.grad} (skal være 2)"`,
      hint: "add: self.grad += out.grad; other.grad += out.grad. mul: self.grad += other.data*out.grad; other.grad += self.data*out.grad. Altid +=."
    },
    {
      title: "Flere operationer",
      prompt: "<p>Klassen nedenfor har allerede <code>+</code>, <code>*</code> og <code>backward</code>. Udfyld de manglende lokale afledte for <code>__pow__</code> (for en konstant eksponent <code>k</code>), <code>tanh</code>, <code>relu</code> og <code>exp</code>. Testen sammenligner hver gradient med en numerisk. (Subtraktion og division er bygget af disse for dig.)</p>",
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
            pass   # 1 hvor outputtet er positivt, ellers 0
        out._backward = _backward
        return out

    def exp(self):
        out = Value(math.exp(self.data), (self,), "exp")
        def _backward():
            pass   # exp(x) igen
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
      solution: R`import math, random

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
`,
      test: R`def check(fn, x0):
    v = Value(x0); out = fn(v); out.backward()
    h = 1e-6
    f = lambda t: fn(Value(t)).data
    num = (f(x0 + h) - f(x0 - h)) / (2 * h)
    assert abs(v.grad - num) < 1e-5, f"ved x={x0}: autograd {v.grad:.6f} mod numerisk {num:.6f}"
check(lambda x: x ** 3, 1.7)
check(lambda x: x.tanh(), 0.4)
check(lambda x: x.exp(), -0.8)
check(lambda x: x.relu(), 2.0)
check(lambda x: x.relu(), -2.0)
check(lambda x: (x * 3 + 2).tanh() * x ** 2, 0.3)
check(lambda x: 1 / (1 + (-x).exp()), 0.7)     # sigmoid, bygget af dine egne dele!
check(lambda x: (x - 2) / (x * x + 1), 1.1)`,
      hint: "pow: self.grad += k * self.data**(k-1) * out.grad. tanh: (1 - t**2) * out.grad. relu: (out.data > 0) * out.grad. exp: out.data * out.grad."
    }
  ],
  quiz: [
    {
      q: "Hvorfor behandler vi knuder i omvendt topologisk rækkefølge?",
      options: [
        "Hurtigere",
        "En knude skal have alle sine gradientbidrag, før den sender gradient videre til sine input",
        "Python kræver det",
        "For at spare hukommelse"
      ],
      answer: 1,
      why: "Ellers ville en knude sende en delvis gradient videre, og resten ankom for sent."
    },
    {
      q: "Du bygger sigmoid som 1 / (1 + exp(-x)) af dine operationer. Skal du skrive sigmoids afledte?",
      options: [
        "Ja",
        "Nej: autograd får den fra kædereglen over de små dele",
        "Kun for ReLU",
        "Kun på en GPU"
      ],
      answer: 1,
      why: "Det er autodiffs magi: sammensatte funktioner differentieres automatisk, så længe hver primitiv kender sin egen afledte."
    }
  ]
});

add({
  id: "micro-nn",
  unit: 4,
  title: "Et neuralt netværk oven på din motor",
  minutes: 45,
  cards: [
    R`<say>Når <code>Value</code> virker, er et neuralt netværk bare Python-objekter, der holder <code>Value</code>s som vægte. Ingen særlig tensorkode, ingen håndskrevet backprop.</say>
<pre><code>class Neuron:      # én vægtet sum + aktivering
class Layer:       # en liste af neuroner, der ser de samme input
class MLP:         # en liste af lag; MLP(3, [4, 4, 1]) = 3 input, to skjulte lag à 4, 1 output</code></pre>
<flow>Neuron{g} => Layer{bl} => MLP{p}</flow>`,
    R`<h2>Træningsløkken</h2>
<p>Træningen bruger løkken, du kender, med én ny detalje: gradienter <b>akkumulerer</b> (<code>+=</code>), så du skal nulstille hver parameters grad før hvert <code>backward()</code>.</p>
<pre><code>for step in range(100):
    preds = [model(x) for x in xs]                      # frem
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys)) # en Value
    for p in model.parameters(): p.grad = 0.0           # nulstil grads
    loss.backward()                                     # baglæns
    for p in model.parameters(): p.data -= lr * p.grad  # skridt</code></pre>`,
    {
      q: "Hvad går galt, hvis du glemmer at nulstille gradienterne før backward()?",
      options: [
        "Ingenting",
        "Gradienter fra tidligere skridt hober sig op og ødelægger opdateringen",
        "Det crasher",
        "Træningen bliver hurtigere"
      ],
      answer: 1,
      why: "Fordi backward() bruger +=, bliver gamle gradienter stående. PyTorch har optimizer.zero_grad() af netop den grund."
    },
    "<tip>Tillykke på forhånd: den løkke er det, ethvert deep learning-framework gør, fra dette legetøj til GPT-lignende modeller. Frameworket, du bruger i sidste enhed, kører den bare på hele arrays på en GPU, meget hurtigere.</tip>"
  ],
  tasks: [
    {
      title: "Neuron, Layer, MLP",
      prompt: "<p>Byg klasserne. <code>Neuron(nin)</code>: <code>nin</code> vægte trukket med <code>random.uniform(-1, 1)</code> (vægtene først, i rækkefølge), bias <code>Value(0)</code>; <code>__call__(x)</code> returnerer <code>tanh(sum(w*x) + b)</code>. <code>Layer(nin, nout)</code> og <code>MLP(nin, nouts)</code> kæder dem sammen; hvert lags output er en liste, men det sidste lag med én neuron skal returnere en enkelt <code>Value</code>. Tilføj <code>parameters()</code>-metoder. (<code>Value</code> er givet.)</p>",
      setup: R`import math, random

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
`,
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
assert len(m.parameters()) == 4 * 4 + 4 * 5 + 1 * 5, f"antal parametre {len(m.parameters())}, skal være 41"
out = m([2.0, 3.0, -1.0])
assert isinstance(out, Value), "en MLP med ét output skal returnere én Value"
assert -1 <= out.data <= 1
out.backward()
assert any(p.grad != 0 for p in m.parameters()), "ingen gradienter flød!"`,
      hint: "Neuron: sum af w*x plus b, så .tanh(). Layer: én Neuron pr. output. MLP: sizes = [nin] + nouts; lag i går fra sizes[i] til sizes[i+1]. sum() accepterer en startværdi: sum(items, self.b)."
    },
    {
      title: "Træn den",
      prompt: "<p>Skriv <code>train(model, xs, ys, lr, steps)</code> med løkken fra lektionen (kvadreret fejl summeret over data). Returnér listen af tab (floats). Netværket skal lære 4 små eksempler til et tab &lt; 0,05. Testen tjekker også, at motoren stadig matcher numeriske gradienter til sidst.</p>",
      setup: R`import math, random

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
class Neuron:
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
    plot(losses, "tab")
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
    plot(losses, "tab")
    return losses
`,
      test: R`xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]
random.seed(1)
model = MLP(3, [4, 4, 1])
losses = train(model, xs, ys, 0.1, 200)
assert losses[-1] < 0.05, f"sluttab {losses[-1]:.4f}; det skal være under 0.05 (nulstiller du gradienterne før backward?)"
assert losses[-1] < losses[0] / 4
preds = [model(x).data for x in xs]
assert all((p > 0) == (y > 0) for p, y in zip(preds, ys)), f"fortegn forkerte: {preds}"`,
      hint: "Hvert skridt: frem -> tab (sum af kvadrerede fejl) -> sæt hver p.grad = 0.0 -> loss.backward() -> p.data -= lr * p.grad."
    }
  ],
  quiz: [
    {
      q: "Hvad går galt, hvis du glemmer at nulstille gradienterne før backward()?",
      options: [
        "Ingenting",
        "Gradienter fra tidligere skridt hober sig op og ødelægger opdateringen",
        "Det crasher",
        "Træningen bliver hurtigere"
      ],
      answer: 1,
      why: "Fordi backward() bruger +=, bliver gamle gradienter stående. PyTorch har optimizer.zero_grad() af præcis den grund."
    },
    {
      q: "Hvordan hænger PyTorchs loss.backward() sammen med det, du skrev?",
      options: [
        "Uden relation",
        "Samme idé: optag operationer, gå baglæns gennem grafen og anvend lokale afledte",
        "Den bruger numeriske forskelle",
        "Den løser matematikken symbolsk"
      ],
      answer: 1,
      why: "PyTorchs autograd er reverse-mode automatisk differentiering. Din virker på enkelte tal, deres på hele arrays."
    }
  ]
});
})();
