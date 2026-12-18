// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "neuron",
  unit: 2,
  title: "En enkelt neuron",
  minutes: 25,
  cards: [
    R`<say>Din hjerne har ~86 milliarder neuroner. En <b>kunstig neuron</b> er meget enklere: den vejer sine input, lægger dem sammen og beslutter, hvor «tændt» den er.</say>
<flow>x₁, x₂ … {g} => gange vægte w{bl} => + bias b{bl} => aktivering (sigmoid){p} => output 0…1{o}</flow>
<pre><code>z = w1*x1 + w2*x2 + ... + b      # = w @ x + b
ud = aktivering(z)</code></pre>
<p>Tre trin: <b>(1)</b> gang hvert input med en <i>vægt</i>, <b>(2)</b> læg dem sammen med en <i>bias</i>, <b>(3)</b> pres resultatet gennem en <i>aktiveringsfunktion</i>.</p>`,
    R`<h2>Sigmoid: fra vilkårligt tal til sandsynlighed</h2>
<p>Den klassiske «presser» er <b>sigmoid</b>: <code>sigmoid(z) = 1 / (1 + exp(-z))</code>. Den laver ethvert tal om til noget mellem 0 og 1: stort positivt → tæt på 1, stort negativt → tæt på 0, nul → 0,5. Du kan læse output som en sandsynlighed: «hvor sikker er jeg på, at svaret er ja?»</p>
<viz aktivering/>`,
    {
      q: "Hvad er <code>sigmoid(0)</code>?",
      options: ["0", "0,5", "1", "−1"],
      answer: 1,
      why: "exp(0) = 1, så 1 / (1 + 1) = 0,5 — «jeg ved det ikke»-punktet."
    },
    R`<h2>Leg med en neuron</h2>
<p>Vægtene er neuronens «viden». At træne = at finde gode vægte. Men først skal du <b>føle</b>, hvad de gør. Prøv at få neuronen til at opføre sig som en <b>OG-port</b> (tændt kun når <i>begge</i> input er 1) — eller tryk på knappen:</p>
<viz neuron/>
<tip><b>Stor idé:</b> en vægt siger, hvor meget et input betyder (og i hvilken retning). Biasen siger, hvor let neuronen tænder. Alt det følgende er bare mange af disse, koblet sammen — med tal, der bliver fundet automatisk.</tip>`,
    {
      q: "Du har en neuron med vægtene (10, 10). Hvilken bias gør den til en <b>ELLER</b>-port (tændt hvis mindst ét input er 1)?",
      options: ["−15", "−5", "+15", "0"],
      answer: 1,
      why: "Med ét input tændt er z = 10 + b. Med b = −5 giver det z = 5 (tændt), og med ingen input er z = −5 (slukket). Med b = −15 skulle begge være tændt (OG)."
    }
  ],
  tasks: [
    {
      title: "Sigmoid",
      prompt: "<p>Skriv <code>sigmoid(z)</code>, der virker på tal og arrays: <code>1 / (1 + exp(-z))</code>.</p>",
      starter: R`import numpy as np

def sigmoid(z):
    pass
`,
      solution: R`import numpy as np

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))
`,
      test: R`s = sigmoid(np.array([-1000., 0., 1000.]))
assert np.allclose(s, [0, 0.5, 1]), f"fik {s}"
assert not np.any(np.isnan(s)), "NaN opstod"
assert abs(sigmoid(1.0) - 0.7310585786) < 1e-6`,
      hint: "np.exp virker på arrays. Meget negativ z gør exp(-z) kæmpestor (inf), og 1/inf er 0 — det er helt fint."
    },
    {
      title: "Neuronen",
      prompt: "<p>Skriv <code>neuron(x, w, b)</code>, der returnerer <code>sigmoid(w @ x + b)</code> for en enkelt inputvektor <code>x</code>.</p>",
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
assert abs(out - 0.5) < 1e-9, f"w@x = 0, så outputtet skal være 0.5, fik {out}"
out = neuron(np.array([2., 2.]), np.array([1., 1.]), 0.0)
assert abs(out - sigmoid(4.0)) < 1e-9, f"fik {out}"`,
      hint: "z = np.dot(w, x) + b, og så sigmoid(z). sigmoid er allerede defineret for dig."
    },
    {
      title: "Byg en OG-port",
      prompt: "<p>Returnér vægte og bias, så neuronen giver <b>over 0,9</b> for input (1, 1) og <b>under 0,1</b> for (0,0), (0,1) og (1,0). Skriv <code>and_params()</code>, der returnerer <code>(w, b)</code>, hvor <code>w</code> er et array med længde 2. Vælg tallene i hånden!</p>",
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
    if want_high: assert out > 0.9, f"input ({a},{c}) skal give > 0.9, fik {out:.3f}"
    else: assert out < 0.1, f"input ({a},{c}) skal give < 0.1, fik {out:.3f}"`,
      hint: "Du vil have w1*x1 + w2*x2 + b kraftigt positiv kun når begge er 1. Prøv store ens vægte og en negativ bias mellem «ét input tændt» og «begge tændt»."
    }
  ],
  quiz: [
    {
      q: "Hvad er sigmoid(0)?",
      options: ["0", "0.5", "1", "-1"],
      answer: 1,
      why: "exp(0) = 1, så 1 / (1 + 1) = 0,5: det «uafklarede» punkt."
    },
    {
      q: "Hvad gør bias i en neuron?",
      options: [
        "Skalerer input",
        "Flytter hvor let den tænder, uafhængigt af input",
        "Vælger aktiveringsfunktionen",
        "Ingenting, den kan fjernes"
      ],
      answer: 1,
      why: "Den lægges til den vægtede sum. En stor negativ bias betyder, at neuronen skal bruge mange beviser for at tænde."
    }
  ]
});

add({
  id: "loss",
  unit: 2,
  title: "Tab: mål hvor forkert du har ret",
  minutes: 25,
  cards: [
    R`<say>For at lære har et netværk brug for <b>ét tal</b>, der siger, hvor forkert det er. Det kaldes <b>tabet</b> (<i>loss</i>). At træne = at gøre det tal lille. Tænk på det som en golfscore: lavere er bedre.</say>
<h2>Middel-kvadreret fejl (MSE)</h2>
<p>Bruges til <b>regression</b> (at forudsige et tal): <code>mean((pred - target)**2)</code>. Kvadreringen gør alle fejl positive og straffer store fejl ekstra hårdt.</p>`,
    R`<h2>Krydsentropi: «ja/nej»-spørgsmål</h2>
<p>Når modellen svarer med en sandsynlighed p for «ja»:</p>
<pre><code>tab = -mean( y*log(p) + (1-y)*log(1-p) )</code></pre>
<p>Er sandheden y=1, tæller kun <code>-log(p)</code>. Træk i p-skyderen og se, hvor hurtigt straffen vokser, når modellen er sikker, men forkert:</p>
<viz tab/>`,
    {
      q: "Sandheden er y = 1, og modellen siger p = 0,01. Hvad er straffen (krydsentropi)?",
      options: ["Meget lille", "Cirka 0,01", "Stor (omkring 4,6)", "Nul"],
      answer: 2,
      why: "−log(0,01) = 4,6. Selvsikkert forkert er dyrt — og det er præcis det pres, vi ønsker."
    },
    R`<warn><b>Pas på log(0):</b> <code>log(0)</code> er minus uendelig. Derfor klipper vi p ind i <code>[1e-12, 1-1e-12]</code> med <code>np.clip</code>.</warn>
<h2>Nøjagtighed vs. tab</h2>
<p><b>Nøjagtighed</b> (andel rigtige) er det, mennesker interesserer sig for, men den hopper i trin — en lille ændring i en vægt vender sjældent en forudsigelse. Tabet er <b>glat</b>, så vi kan følge det nedad. Husk det: det er næste lektion.</p>`,
    {
      q: "Hvorfor kan vi ikke træne direkte på nøjagtighed?",
      options: [
        "Den er for langsom at regne ud",
        "Den ændrer sig i spring, så små vægtændringer ikke giver nogen retning",
        "Den er altid 50 %",
        "Den kræver etiketter"
      ],
      answer: 1,
      why: "En lille vægtændring vender sjældent nogen forudsigelser, så der er ingen hældning at følge. Et glat tab fortæller altid, hvilken vej der er nedad."
    }
  ],
  tasks: [
    {
      title: "Middel-kvadreret fejl",
      prompt: "<p>Skriv <code>mse(pred, target)</code>.</p>",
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
      hint: "Træk fra, kvadrér, tag gennemsnittet."
    },
    {
      title: "Binær krydsentropi",
      prompt: "<p>Skriv <code>bce(p, y)</code>: klip først <code>p</code> til [1e-12, 1-1e-12], og tag derefter gennemsnittet af <code>-(y*log(p) + (1-y)*log(1-p))</code>.</p>",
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
assert abs(bce(p, y) - want) < 1e-9, f"fik {bce(p, y)}, ville have {want}"
v = bce(np.array([0.0, 1.0]), np.array([1., 0.]))
assert np.isfinite(v), "selvsikkert forkert skal give et stort tal, ikke inf/nan: har du brugt clip?"
assert v > 20`,
      hint: "np.clip(p, 1e-12, 1-1e-12) holder log() endelig."
    },
    {
      title: "Nøjagtighed",
      prompt: "<p>Skriv <code>accuracy(p, y)</code>: forudsig 1 når <code>p &gt;= 0.5</code>, ellers 0, og returnér andelen, der passer med <code>y</code>.</p>",
      starter: R`import numpy as np

def accuracy(p, y):
    pass
`,
      solution: R`import numpy as np

def accuracy(p, y):
    return np.mean((p >= 0.5) == (y == 1))
`,
      test: "assert accuracy(np.array([0.9, 0.2, 0.6, 0.4]), np.array([1, 0, 0, 0])) == 0.75",
      hint: "(p >= 0.5) er et boolsk array. Sammenlign det med y og tag gennemsnittet."
    }
  ],
  quiz: [
    {
      q: "Sandheden er y = 1, og modellen siger p = 0,01. Hvad beskriver krydsentropi-omkostningen?",
      options: ["Lille", "Omkring 0,01", "Stor (omkring 4,6)", "Nul"],
      answer: 2,
      why: "-log(0,01) = 4,6. Selvsikker og forkert er dyrt, hvilket er præcis det pres, vi vil have."
    },
    {
      q: "Hvorfor kan vi ikke træne direkte på nøjagtighed?",
      options: [
        "Den er for langsom at beregne",
        "Den ændrer sig i spring, så små vægtændringer ikke giver en brugbar retning",
        "Den er altid 50 %",
        "Den kræver etiketter"
      ],
      answer: 1,
      why: "En lille ændring vender normalt ingen forudsigelser, så der er ingen hældning at følge. Et glat tab fortæller altid, hvad der er nedad."
    }
  ]
});

add({
  id: "derivatives",
  unit: 2,
  title: "Afledte og gradienten",
  minutes: 30,
  cards: [
    R`<say>Al læring bunder i ét spørgsmål, der stilles igen og igen: <b>«Hvis jeg skubber lidt til denne vægt, går tabet så op eller ned — og hvor meget?»</b> Svaret er <b>den afledte</b> (hældningen).</say>
<p>Med mange vægte er listen af hældninger — én pr. vægt — <b>gradienten</b>. Den peger <b>opad</b> (mod højere tab), så vi går i den modsatte retning.</p>
<div class="callout idea"><b>Billede:</b> Du står på en tåget bjergside. Du kan mærke hældningen under fødderne. Gradienten er pilen, der peger lige op ad. Vi går den modsatte vej.</div>`,
    R`<h2>Mål hældningen ved at skubbe</h2>
<p>Du behøver ikke være ekspert i differentialregning. Du kan altid <b>måle</b> hældningen ved at skubbe lidt til x begge veje:</p>
<pre><code>hældning ≈ ( f(x + h) - f(x - h) ) / (2h)       # h er lille, fx 1e-5</code></pre>
<p>Det kaldes den «centrale differens». Den er langsom (én ekstra udregning pr. vægt), men dødsimpel og næsten altid rigtig — så vi bruger den som <b>gradient-tjek</b> for at fange fejl i de hurtige formler (backpropagation). Professionelle gør præcis det samme.</p>`,
    {
      q: "Gradienten af tabet peger…",
      options: ["Mod lavere tab", "Mod højere tab (opad)", "Til siden", "Lige på minimum"],
      answer: 1,
      why: "Den peger derhen, hvor tabet vokser hurtigst. Derfor <b>trækker</b> vi den fra: et skridt den modsatte vej går nedad."
    },
    R`<h2>Et par afledte, du bør kende</h2>
<table class="t"><tr><th>Funktion</th><th>Hældning</th></tr><tr><td>x²</td><td>2x</td></tr><tr><td>a·x</td><td>a</td></tr><tr><td>sigmoid(x)</td><td>s·(1−s)</td></tr></table>
<p><b>Kædereglen:</b> hvis <code>y = f(g(x))</code> så er <code>dy/dx = f'(g(x))·g'(x)</code> — hældninger <b>ganges</b> langs en kæde. Backpropagation er bare kædereglen, anvendt omhyggeligt.</p>
<flow>x{g} => g(x){bl} => f(g(x)){o}</flow>
<p style="margin-top:-6px;color:var(--dim)">Hvor meget ændrer y sig, når x ændres? Gang hældningen af hvert led.</p>`
  ],
  tasks: [
    {
      title: "Numerisk hældning",
      prompt: "<p>Skriv <code>slope(f, x, h=1e-5)</code>, der bruger den centrale differens for en funktion af ét tal.</p>",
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
      hint: "(f(x+h) - f(x-h)) / (2*h)"
    },
    {
      title: "Numerisk gradient",
      prompt: "<p>Skriv <code>num_grad(f, x, h=1e-5)</code>, hvor <code>x</code> er et NumPy-array af vilkårlig form og <code>f(x)</code> returnerer ét tal. Returnér et array med samme form som <code>x</code> med hældningen langs hvert element. Skub ét element ad gangen (løb over <code>x.size</code> med <code>x.flat</code> eller <code>np.nditer</code>). Ændr ikke kalderens <code>x</code> permanent.</p>",
      starter: R`import numpy as np

def num_grad(f, x, h=1e-5):
    g = np.zeros_like(x, dtype=float)
    # for hvert element: skub op, evaluér, skub ned, evaluér, sæt tilbage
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
assert np.allclose(g, 2 * x, atol=1e-5), f"fik {g}"
w = np.array([1., 2., 3.])
assert np.allclose(num_grad(lambda w: w @ np.array([4., 5., 6.]), w), [4, 5, 6], atol=1e-5)
assert np.array_equal(x, [[1., -2.], [3., 0.5]]), "du ændrede kalderens x!"`,
      hint: "x.flat[i] lader dig indeksere et array af vilkårlig form med ét tal. Sæt den oprindelige værdi tilbage efter hvert skub."
    },
    {
      title: "Gradient-tjek",
      prompt: "<p>Skriv <code>rel_error(a, b)</code>, der returnerer <code>max |a−b| / max(1e-8, |a|+|b|)</code> (element for element, og derefter maksimum). Det er standardtallet, professionelle bruger til at sige «min analytiske gradient passer med den numeriske» (under ca. 1e-6 er flot).</p>",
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
      hint: "Beregn |a-b| / (|a|+|b|) pr. element med np.maximum(1e-8, ...) i nævneren, og tag så np.max."
    }
  ],
  quiz: [
    {
      q: "Gradienten af tabet peger…",
      options: ["Mod lavere tab", "Mod højere tab (opad)", "Til siden", "Ved minimum"],
      answer: 1,
      why: "Den peger derhen, hvor tabet stiger hurtigst. Derfor trækker vi den fra: et skridt i modsat retning går nedad."
    },
    {
      q: "Hvorfor beholde en langsom numerisk gradient, når backprop er hurtigere?",
      options: [
        "Den er mere præcis",
        "For at kontrollere, at den hurtige formel ikke har fejl",
        "Backprop kan ikke håndtere matricer",
        "PyTorch kræver det"
      ],
      answer: 1,
      why: "Et gradient-tjek er sådan, du fanger subtile backprop-fejl; netværket ville stadig «træne», men dårligt."
    }
  ]
});

add({
  id: "gd",
  unit: 2,
  title: "Gradient descent",
  minutes: 30,
  cards: [
    R`<say>Forestil dig, at du står med bind for øjnene i et bakket landskab og vil finde det laveste punkt. Du kan mærke hældningen under dine fødder. Strategien: <b>tag et lille skridt nedad, og gentag</b>. Det er gradient descent — og sådan trænes næsten alle neurale netværk, fra dette legetøj til GPT.</say>
<pre><code>for skridt in range(skridt_antal):
    g = gradient(x)        # hældningen lige her
    x = x - lr * g         # gå modsat</code></pre>`,
    R`<h2>Prøv det selv!</h2>
<p>Funktionen er <code>f(x) = (x−3)²</code> med minimum i x = 3. Bolden starter i 0. Tryk <b>Kør 30</b> — og prøv så forskellige læringsrater (<code>lr</code>). Hvad sker der ved 0,1? Ved 0,9? Ved 1,1?</p>
<viz gd/>`,
    {
      q: "Du sætter læringsraten <b>meget</b> for højt. Hvad ser du typisk?",
      options: [
        "Tabet falder meget langsomt",
        "Tabet hopper rundt eller eksploderer til kæmpe tal / NaN",
        "Intet ændrer sig",
        "Nøjagtigheden bliver perfekt"
      ],
      answer: 1,
      why: "Skridtene skyder over dalen og lander højere oppe på den anden side hver gang."
    },
    R`<h2>Hvorfor eksploderer det?</h2>
<p>For <code>f(x) = (x−3)²</code> er gradienten <code>2(x−3)</code>. Med lr = 0,1 ganges den resterende afstand til 3 med <code>1 − 2·lr = 0,8</code> pr. skridt: 0 → 0,6 → 1,08 → … → 3. Er lr &gt; 1, er faktoren større end 1 i størrelse, og du <b>divergerer</b>.</p>
<tip>At finde en god læringsrate er en af de vigtigste praktiske færdigheder i deep learning. Brug <code>plot(værdier, 'titel')</code> i opgaverne til at tegne en kurve — at se tabet falde (eller eksplodere) er halvdelen af sjovet.</tip>`,
    {
      q: "Hvorfor er der et minus i <code>x = x - lr * grad(x)</code>?",
      options: ["Kun konvention", "Gradienten peger opad, og vi vil nedad", "For at holde x positiv", "For at gøre det hurtigere"],
      answer: 1,
      why: "Gradienten er retningen for den stejleste stigning."
    }
  ],
  tasks: [
    {
      title: "Gradient descent-løkken",
      prompt: "<p>Skriv <code>gd(grad, x0, lr, steps)</code>. Start i <code>x0</code>, og gentag <code>steps</code> gange: <code>x = x - lr * grad(x)</code>. Returnér listen af alle besøgte x, inklusive starten (længde <code>steps + 1</code>). Den skal virke for tal og NumPy-arrays.</p>",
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
assert len(path) == 61, f"stien skal have steps+1 = 61 elementer, har {len(path)}"
assert abs(path[-1] - 3.0) < 1e-4, f"skal ende nær 3, endte ved {path[-1]}"
plot([(p - 3) ** 2 for p in path], "tab (x-3)^2")`,
      hint: "Hold en variabel x, opdatér den i hver iteration, og tilføj den til listen."
    },
    {
      title: "En smal dal",
      prompt: "<p>Minimér <code>f(x, y) = x² + 10y²</code> (en lang, smal dal). Gradienten er <code>[2x, 20y]</code>. Skriv <code>minimize_bowl(lr, steps)</code>, der starter i <code>[5, 5]</code>, bruger <code>gd</code> (givet) og returnerer den endelige værdi af <code>f</code>. Afprøv så forskellige læringsrater: <b>en lille lr er langsom, en stor eksploderer</b> — kald din funktion med et par værdier og print.</p>",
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
      test: R`assert minimize_bowl(0.09, 200) < 1e-6, "med lr=0.09 skal den konvergere"
assert minimize_bowl(0.11, 100) > 1e6, "med lr=0.11 skal den stejle retning divergere — tjek at din gradient er [2x, 20y]"`,
      hint: "Den stejle retning y har hældning 20y, så hvert skridt ganger y med (1 - 20*lr). Over lr=0.1 bliver faktoren større end 1 i størrelse, og y eksploderer."
    },
    {
      title: "Få den til at eksplodere",
      prompt: "<p>For <code>f(x) = x²</code> (gradient <code>2x</code>) med start i x = 1 skal du skrive <code>diverging_lr()</code>, der returnerer en læringsrate, hvor 20 skridt gradient descent gør |x| <b>større end da den startede</b>. (Hvorfor sker det? Regn ud, hvad faktoren pr. skridt er.)</p>",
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
assert abs(path[-1]) > 1.0, f"med lr={lr} endte |x| på {abs(path[-1]):.3g}: det er ikke divergens"
plot([abs(p) for p in path], "|x| vokser")`,
      hint: "Hvert skridt gør x -> x - lr*2x = x*(1 - 2*lr). Du skal bruge |1 - 2*lr| > 1, altså lr > 1."
    }
  ],
  quiz: [
    {
      q: "Du sætter læringsraten alt for højt. Hvad ser du typisk?",
      options: [
        "Tabet falder meget langsomt",
        "Tabet hopper rundt eller eksploderer til enorme tal/NaN",
        "Intet ændrer sig",
        "Nøjagtigheden er perfekt"
      ],
      answer: 1,
      why: "Skridtene skyder over dalen og lander højere oppe på den anden side hver gang."
    },
    {
      q: "I x = x - lr * grad(x), hvorfor minus?",
      options: ["Kun konvention", "Gradienten peger opad, og vi vil nedad", "For at holde x positiv", "For at gøre det hurtigere"],
      answer: 1,
      why: "Gradienten er retningen for den stejleste stigning."
    }
  ]
});

add({
  id: "linreg",
  unit: 2,
  title: "Lær en streg: lineær regression",
  minutes: 35,
  cards: [
    R`<say>Nu skal du se din første <b>rigtige lærende maskine</b>. Vi har datapunkter <code>(x, y)</code>, der ligger nogenlunde på en streg, og maskinen skal selv finde hældningen <code>w</code> og forskydningen <code>b</code>.</say>
<viz linreg/>
<p>Tryk <b>«Lad maskinen lære»</b> og se linjen rette sig ind. Prøv derefter at gøre det manuelt med skyderne — kan du slå maskinen?</p>`,
    R`<h2>Opskriften: forudsig → mål → gradient → skridt</h2>
<ol><li><b>Gæt:</b> <code>pred = w*x + b</code> (start med w=0, b=0).</li>
<li><b>Mål tabet:</b> <code>L = mean((pred - y)²)</code>.</li>
<li><b>Gradient.</b> Med <code>err = pred - y</code> giver differentialregningen:<br><code>dL/dw = 2 * mean(err * x)</code> og <code>dL/db = 2 * mean(err)</code></li>
<li><b>Skridt:</b> <code>w -= lr*dw</code>, <code>b -= lr*db</code>. Gentag.</li></ol>
<flow>forudsig{g} => mål tab{o} => gradient{p} => opdatér{bl}</flow>`,
    {
      q: "Hvilken rækkefølge har de fire trin i én træningsrunde?",
      options: [
        "Opdatér → gæt → gradient → tab",
        "Gæt (forudsig) → tab → gradient → opdatér",
        "Gradient → opdatér → gæt → tab",
        "Tab → opdatér → gradient → gæt"
      ],
      answer: 1,
      why: "Først forudsiger vi, så måler vi hvor forkert, så finder vi retningen (gradienten), og til sidst tager vi skridtet."
    },
    R`<h2>Mange egenskaber på én gang</h2>
<p>Med flere egenskaber er <code>X</code> en (n, d)-matrix og <code>w</code> en vektor med længde d: <code>pred = X @ w + b</code> og <code>dL/dw = (2/n) * X.T @ err</code> (bemærk transponeringen — formerne afslører, at det må være sådan: (d, n) @ (n,) = (d,)).</p>
<div class="callout idea">Dette er et neuralt netværk med <b>én neuron og ingen aktivering</b>. Alt senere er den samme opskrift med flere dele: <b>forudsig, mål tab, find gradienter, tag et skridt</b>.</div>`
  ],
  tasks: [
    {
      title: "Tilpas en streg",
      prompt: "<p>Skriv <code>fit_line(x, y, lr, steps)</code>, der lærer <code>w</code> og <code>b</code> med gradient descent (start ved 0) og returnerer <code>(w, b)</code>. Plot tabet for at se den lære.</p>",
      starter: R`import numpy as np

def fit_line(x, y, lr, steps):
    w, b = 0.0, 0.0
    losses = []
    for _ in range(steps):
        pass   # forudsig, beregn fejl, gradienter, opdatér
    plot(losses, "tab")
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
    plot(losses, "tab")
    return w, b
`,
      test: R`rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 200)
y = 3 * x + 2 + rng.normal(0, 0.1, 200)
w, b = fit_line(x, y, 0.1, 1500)
assert abs(w - 3) < 0.1, f"w skal være tæt på 3, fik {w:.3f}"
assert abs(b - 2) < 0.1, f"b skal være tæt på 2, fik {b:.3f}"`,
      hint: "pred = w*x + b; err = pred - y; dw = 2*mean(err*x); db = 2*mean(err)."
    },
    {
      title: "Mange egenskaber",
      prompt: "<p>Skriv <code>fit_linear(X, y, lr, steps)</code> for <code>X</code> med form (n, d). Lær en vægtvektor <code>w</code> (længde d) og bias <code>b</code>. Returnér <code>(w, b)</code>.</p>",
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
assert np.allclose(w, true_w, atol=0.05), f"w = {w}, ville have ca. {true_w}"
assert abs(b - 4) < 0.05, f"b = {b}"`,
      hint: "err = X @ w + b - y har form (n,). Vægtgradienten er (2/n) * X.T @ err — form (d,)."
    },
    {
      title: "R²-score",
      prompt: "<p>Hvor god er en tilpasning? Skriv <code>r2(pred, y)</code> = <code>1 - SS_res / SS_tot</code>, hvor <code>SS_res = sum((y-pred)²)</code> og <code>SS_tot = sum((y-mean(y))²)</code>. 1,0 er perfekt, 0,0 er «ikke bedre end at gætte gennemsnittet».</p>",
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
      hint: "To kvadratsummer, og så 1 - kvotienten."
    }
  ],
  quiz: [
    {
      q: "I multi-egenskab-gradienten (2/n) * X.T @ err, hvilken form har resultatet for X med form (n, d)?",
      options: ["(n,)", "(d,)", "(n, d)", "(1,)"],
      answer: 1,
      why: "(d, n) @ (n,) fjerner n og efterlader (d,): ét gradientelement pr. vægt."
    },
    {
      q: "Din tabskurve falder jævnt og flader så ud. Hvad betyder det?",
      options: [
        "Den er i stykker",
        "Læringen har konvergeret (eller bremset): flere skridt hjælper næsten ikke",
        "Læringsraten er for høj",
        "Du skal starte forfra"
      ],
      answer: 1,
      why: "Nær minimum forsvinder hældningen, så skridtene bliver små. Det er sundt."
    }
  ]
});

add({
  id: "logreg",
  unit: 2,
  title: "Lær at klassificere: logistisk regression",
  minutes: 35,
  cards: [
    R`<say>Nu er svaret en <b>kategori</b> (ja/nej) i stedet for et tal. En neuron med sigmoid gør præcis det: <code>p = sigmoid(X @ w + b)</code> er sandsynligheden for «ja». Vi træner med binær krydsentropi.</say>
<p>En enkelt neuron tegner en <b>lige streg</b> mellem de to klasser. Se den finde sin vej — tryk Træn:</p>
<viz legeplads-linje/>`,
    R`<h2>Det smukke faktum</h2>
<p>For sigmoid + krydsentropi er gradienten næsten identisk med den lineære regressions:</p>
<pre><code>err = p - y                # (n,)   forudsigelse minus sandhed
dw = X.T @ err / n         # (d,)
db = err.mean()</code></pre>
<p>(Skitse af udledningen: sigmoids hældning <code>p(1-p)</code> går ud mod logaritmens hældning i krydsentropien. Du skal <i>verificere</i> det med din egen gradient-tjekker i stedet for at tro på det.)</p>`,
    {
      q: "p = 0,9 og y = 1, så er <code>err = p - y</code> lig…",
      options: ["0,9", "−0,1", "0,1", "1,9"],
      answer: 1,
      why: "0,9 − 1 = −0,1. Negativ err betyder «forudsigelsen er for lav», så opdateringen hæver vægtene på de input."
    },
    R`<h2>Grænsen er en lige linje — og det er et problem</h2>
<p>Modellens <b>beslutningsgrænse</b> er punkterne, hvor <code>w@x + b = 0</code> — en ret linje (eller et fladt plan). Prøv at lade én neuron løse <b>cirkler</b> eller <b>XOR</b>, og se den fejle:</p>
<viz legeplads/>
<p style="color:var(--dim)">Sæt «Neuroner pr. lag» til <b>ingen</b> (én neuron) og vælg «Cirkler». Skru så op for neuronerne — nu kan den bøje grænsen! Det er hele pointen med de skjulte lag i enhed 3.</p>`
  ],
  tasks: [
    {
      title: "Logistiske gradienter",
      prompt: "<p>Skriv <code>logistic_grads(X, y, w, b)</code>, der returnerer <code>(dw, db)</code> for den gennemsnitlige binære krydsentropi af <code>p = sigmoid(X @ w + b)</code>. Testen sammenligner dig med en numerisk gradient.</p>",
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
assert np.allclose(dw, nw, atol=1e-6), f"dw er forkert.\ndin:      {dw}\nnumerisk: {nw}"
assert abs(db - nb) < 1e-6, f"db er forkert: {db} mod numerisk {nb}"`,
      hint: "p = sigmoid(X @ w + b); err = p - y; dw = X.T @ err / n; db = err.mean()."
    },
    {
      title: "Træn en klassifikator",
      prompt: "<p>To skyer af punkter: klasse 0 omkring (−2, −2), klasse 1 omkring (2, 2). Skriv <code>train_logistic(X, y, lr, steps)</code>, der lærer <code>w, b</code> med den givne <code>logistic_grads</code>, og returnér dem.</p>",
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
assert acc > 0.97, f"nøjagtigheden er kun {acc:.2%}"
assert np.all(w > 0), f"begge vægte skal være positive, fik {w}"`,
      hint: "I hvert skridt: dw, db = logistic_grads(X, y, w, b); w -= lr*dw; b -= lr*db."
    },
    {
      title: "Beslutningsgrænsen",
      prompt: "<p>Grænsen er der, hvor <code>w1*x + w2*y + b = 0</code>. Skriv <code>boundary_y(w, b, x)</code>, der returnerer y-værdien på den linje for et givet x (antag <code>w[1] != 0</code>).</p>",
      starter: R`def boundary_y(w, b, x):
    pass
`,
      solution: R`def boundary_y(w, b, x):
    return -(w[0] * x + b) / w[1]
`,
      test: R`w = np.array([1.0, 2.0]); b = -4.0
assert abs(boundary_y(w, b, 0.0) - 2.0) < 1e-9
assert abs(boundary_y(w, b, 4.0) - 0.0) < 1e-9`,
      hint: "Løs w[0]*x + w[1]*y + b = 0 for y."
    }
  ],
  quiz: [
    {
      q: "En enkelt neuron med sigmoid kan kun adskille klasser, hvis…",
      options: ["Der er præcis to klasser", "En ret linje (plan) kan dele dem", "Data er normaliseret", "n er stor"],
      answer: 1,
      why: "Dens grænse er w@x + b = 0 — flad. Krumme grænser kræver skjulte lag."
    },
    {
      q: "p = 0,9 og y = 1, så er err = p - y…",
      options: ["0,9", "-0,1", "0,1", "1,9"],
      answer: 1,
      why: "0,9 − 1 = −0,1. Negativ err betyder «forudsigelsen er for lav», så opdateringen hæver vægtene på de input."
    }
  ]
});
})();
