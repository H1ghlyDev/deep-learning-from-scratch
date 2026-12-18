// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "arrays",
  unit: 1,
  title: "Arrays og former",
  minutes: 25,
  cards: [
    R`<say>Velkommen! Deep learning er i bund og grund <b>regning på store gitre af tal</b>. Et billede, en sætning, vægtene i et netværk — alt sammen er gitre af tal. I Python holder vi dem i <b>NumPy-arrays</b> (PyTorch kalder dem <i>tensorer</i>, men ideen er den samme).</say>
<h2>Fra liste til stak af regneark</h2>
<table class="t"><tr><th>Hvad</th><th>Eksempel</th><th>Form</th></tr>
<tr><td>Vektor (en række tal)</td><td>[1, 2, 3]</td><td><code>(3,)</code></td></tr>
<tr><td>Matrix (et regneark)</td><td>2 rækker × 3 kolonner</td><td><code>(2, 3)</code></td></tr>
<tr><td>Stak af matricer</td><td>5 sort/hvide billeder à 28×28</td><td><code>(5, 28, 28)</code></td></tr></table>
<p>Den første færdighed er altid at vide, hvilken <b>form</b> (<code>shape</code>) et array har. Når noget går galt i deep learning, er det 90 % af gangene en form, der ikke passer.</p>`,
    {
      q: "Et farvebillede på 32 × 32 pixels har 3 farvekanaler (rød, grøn, blå). Hvilken form har ét billede?",
      options: ["(32, 32)", "(32, 32, 3)", "(3, 32)", "(96,)"],
      answer: 1,
      why: "32 rækker × 32 kolonner × 3 kanaler = <code>(32, 32, 3)</code>. (Nogle biblioteker sætter kanalerne først: <code>(3, 32, 32)</code>.)"
    },
    R`<h2>Indeksering og udsnit</h2>
<pre><code>import numpy as np
a = np.array([1, 2, 3])        # form (3,)     en vektor
m = np.array([[1, 2, 3],
              [4, 5, 6]])      # form (2, 3)   2 rækker, 3 kolonner
m.shape      # (2, 3)
m[0, 2]      # 3        række 0, kolonne 2
m[:, 1]      # [2 5]    alle rækker, kolonne 1
m[1]         # [4 5 6]  række 1
m[:, :2]     # de to første kolonner
np.arange(6).reshape(2, 3)   # [[0 1 2],[3 4 5]]</code></pre>
<tip>Et kolon <code>:</code> betyder «alle». <code>-1</code> betyder «den sidste». Så <code>m[:, -1]</code> er sidste kolonne.</tip>`,
    {
      q: "Hvad giver <code>m[:, 1]</code> for m = [[1, 2, 3], [4, 5, 6]]?",
      options: ["[1 2 3]", "[2 5]", "[4 5 6]", "[3 6]"],
      answer: 1,
      why: "Kolon = alle rækker, og så kolonne nummer 1 (tæller fra 0) → værdierne 2 og 5."
    },
    R`<h2>Akser: hvilket tal forsvinder?</h2>
<p>Når du lægger sammen langs en akse, <b>forsvinder det tal</b> i formen. Prøv selv her:</p>
<viz akser/>
<div class="callout"><b>Axis-reglen:</b> <code>axis=k</code> betyder «det k'te tal i formen forsvinder». For form (2, 3) fjerner <code>axis=0</code> tallet 2 og efterlader 3.</div>`,
    {
      q: "x har form (4, 10). Hvilken form har <code>x.sum(axis=1)</code>?",
      options: ["(10,)", "(4,)", "(40,)", "(4, 10)"],
      answer: 1,
      why: "axis=1 fjerner det andet tal (10) og efterlader (4,)."
    },
    R`<h2>reshape: samme tal, ny form</h2>
<p><code>reshape</code> læser de samme tal igen med en anden form. Brug <code>-1</code> for «find selv ud af dette tal»: <code>x.reshape(-1, 4)</code>.</p>
<flow>(12,) 0 1 2 … 11 {bl} => reshape(3, 4) {g} => (3, 4) tre rækker à fire tal {g}</flow>
<warn><b>Tip:</b> kald <code>print(x.shape)</code> hele tiden. Det er den hurtigste fejlfinding i deep learning.</warn>`
  ],
  tasks: [
    {
      title: "Byg et gitter",
      prompt: "<p>Skriv <code>make_grid()</code>, der returnerer tallene 0..11 som et <b>3 × 4</b>-array (3 rækker, 4 kolonner).</p>",
      starter: R`import numpy as np

def make_grid():
    pass
`,
      solution: R`import numpy as np

def make_grid():
    return np.arange(12).reshape(3, 4)
`,
      test: R`g = make_grid()
assert isinstance(g, np.ndarray), "returnér et NumPy-array"
assert g.shape == (3, 4), f"formen skal være (3, 4), men er {g.shape}"
assert g[0, 0] == 0 and g[2, 3] == 11 and g[1, 2] == 6, "værdierne skal være 0..11 i rækkefølge"`,
      hint: "np.arange(12) giver 0..11 som en flad vektor. Brug derefter .reshape(rækker, kolonner)."
    },
    {
      title: "Udsnit",
      prompt: "<p>Skriv <code>corner(a)</code>, der returnerer <b>øverste venstre 2 × 2-blok</b> af et 2-D-array, og <code>last_col(a)</code>, der returnerer den <b>sidste kolonne</b> (som et 1-D-array).</p>",
      starter: R`import numpy as np

def corner(a):
    pass

def last_col(a):
    pass
`,
      solution: R`import numpy as np

def corner(a):
    return a[:2, :2]

def last_col(a):
    return a[:, -1]
`,
      test: R`a = np.arange(20).reshape(4, 5)
assert np.array_equal(corner(a), [[0, 1], [5, 6]]), f"corner er forkert: {corner(a)}"
assert np.array_equal(last_col(a), [4, 9, 14, 19]), f"last_col er forkert: {last_col(a)}"`,
      hint: "a[rækker, kolonner] — brug kolon for «alle». -1 betyder «den sidste»."
    },
    {
      title: "Sum langs en akse",
      prompt: "<p>Skriv <code>row_means(a)</code>, der returnerer gennemsnittet af hver <b>række</b>, og <code>col_means(a)</code>, der returnerer gennemsnittet af hver <b>kolonne</b>. Brug <code>axis</code> og ingen løkker.</p>",
      starter: R`import numpy as np

def row_means(a):
    pass

def col_means(a):
    pass
`,
      solution: R`import numpy as np

def row_means(a):
    return a.mean(axis=1)

def col_means(a):
    return a.mean(axis=0)
`,
      test: R`a = np.array([[1., 2., 3.], [4., 5., 9.]])
assert np.allclose(row_means(a), [2, 6]), f"row_means gav {row_means(a)}"
assert np.allclose(col_means(a), [2.5, 3.5, 6]), f"col_means gav {col_means(a)}"
assert row_means(a).shape == (2,) and col_means(a).shape == (3,)`,
      hint: "Rækker gennemsnitsberegnes ved at lade kolonnerne forsvinde: det er axis=1."
    },
    {
      title: "Fladgør billeder",
      prompt: "<p>En batch med 5 gråtonebilleder er et array med form <code>(5, 28, 28)</code>. Et simpelt neuralt netværk vil have hvert billede som én række med 784 tal. Skriv <code>flatten_images(imgs)</code>, der returnerer form <code>(n, 784)</code> for et vilkårligt n. Skriv ikke 5 ind i koden.</p>",
      starter: R`import numpy as np

def flatten_images(imgs):
    pass
`,
      solution: R`import numpy as np

def flatten_images(imgs):
    return imgs.reshape(imgs.shape[0], -1)
`,
      test: R`x = np.arange(7 * 28 * 28).reshape(7, 28, 28)
y = flatten_images(x)
assert y.shape == (7, 784), f"formen er {y.shape}, forventede (7, 784)"
assert y[3, 0] == x[3, 0, 0] and y[3, 29] == x[3, 1, 1], "pixels er blandet sammen — behold rækkefølgen i hvert billede"`,
      hint: "imgs.reshape(imgs.shape[0], -1): behold første dimension og lad NumPy regne resten ud."
    }
  ],
  quiz: [
    {
      q: "Et array har form (4, 10). Hvilken form har x.sum(axis=0)?",
      options: ["(4,)", "(10,)", "(40,)", "(4, 10)"],
      answer: 1,
      why: "axis=0 fjerner det første tal (4) og efterlader (10,)."
    },
    {
      q: "Hvad gør x.reshape(-1, 5) ved en vektor med 20 tal?",
      options: ["Giver fejl", "Form (4, 5)", "Form (5, 4)", "Form (20, 5)"],
      answer: 1,
      why: "-1 betyder «regn det ud»: 20 tal i rækker af 5 giver 4 rækker."
    }
  ]
});

add({
  id: "broadcasting",
  unit: 1,
  title: "Broadcasting og vektorisering",
  minutes: 30,
  cards: [
    R`<say>Python-løkker er langsomme. NumPy er hurtig, fordi <b>én linje udfører regning på hele arrayet på én gang</b> — det kaldes <b>vektorisering</b>. Næsten al kode i neurale netværk er vektoriseret.</say>
<p>Men hvad sker der, når to arrays har <i>forskellig</i> form? Så træder <b>broadcasting</b> i kraft:</p>
<div class="callout idea"><b>Reglen:</b> Stil formerne op fra højre. Hvor det ene array har tallet <b>1</b> (eller mangler en dimension), bliver det <b>strakt</b> til at passe til det andet.</div>`,
    R`<h2>Se det ske</h2>
<p>Vælg et eksempel og tryk ▶ for at se, hvordan det mindre array bliver kopieret, så formerne passer:</p>
<viz broadcast/>`,
    {
      q: "A har form (3, 4) og b har form (4,). Hvad sker der med <code>A + b</code>?",
      options: ["Fejl: formerne er forskellige", "b lægges til hver <b>række</b> af A", "b lægges til hver <b>kolonne</b> af A", "Kun første række ændres"],
      answer: 1,
      why: "(4,) behandles som (1, 4) og kopieres ned over de 3 rækker. Resultatet har form (3, 4)."
    },
    R`<h2>Nye akser: et trick med <code>None</code></h2>
<pre><code>a = np.array([1, 2, 3])
a[:, None]               # form (3, 1)  — en kolonne
a[None, :]               # form (1, 3)  — en række
a[:, None] - a[None, :]  # form (3, 3): alle par-forskelle!</code></pre>
<p><code>None</code> sætter en ny akse ind med størrelse 1 — og så kan broadcasting strække den. Sådan laver man et helt gitter af «alle kombinationer» uden en eneste løkke.</p>
<warn><b>Pas på:</b> broadcasting brokker sig aldrig, når det «virker» på en måde, du ikke mente. Form (5,) minus form (5, 1) giver (5, 5) — ikke (5,). Tjek altid formen på resultatet.</warn>`,
    {
      q: "A har form (3, 4) og b har form (3,). Hvad sker der med <code>A + b</code>?",
      options: [
        "b lægges til hver række",
        "b lægges til hver kolonne",
        "Fejl: 4 og 3 passer ikke sammen (stillet op fra højre)",
        "Resultatet får form (3, 3)"
      ],
      answer: 2,
      why: "Formerne stilles op fra <b>højre</b>: 4 mod 3 — ingen af dem er 1, så NumPy giver en fejl. Hvis du vil lægge b til hver <i>kolonne</i>, skal du skrive <code>A + b[:, None]</code> (form (3, 1))."
    },
    R`<h2>Nyttige værktøjer</h2>
<ul><li><code>np.mean(x, axis=0, keepdims=True)</code> beholder den fjernede akse som størrelse 1, så resultatet kan broadcastes direkte tilbage.</li>
<li><code>np.where(betingelse, a, b)</code> vælger element for element.</li>
<li><code>np.maximum(x, 0)</code> er <b>ReLU</b>, som du snart møder.</li></ul>
<tip>Tommelfingerregel: kan du skrive det som en løkke over tal, kan du næsten altid skrive det som en broadcast-linje. Det er hurtigere — ofte 50–1000 gange.</tip>`
  ],
  tasks: [
    {
      title: "Standardisér kolonner",
      prompt: "<p>Skriv <code>standardize(X)</code>: for et 2-D-array <code>X</code> (rækker = eksempler, kolonner = egenskaber) skal du trække hver kolonnes gennemsnit fra og dividere med dens standardafvigelse, så hver kolonne får middelværdi 0 og standardafvigelse 1. Ingen løkker.</p>",
      starter: R`import numpy as np

def standardize(X):
    pass
`,
      solution: R`import numpy as np

def standardize(X):
    return (X - X.mean(axis=0)) / X.std(axis=0)
`,
      test: R`rng = np.random.default_rng(0)
X = rng.normal(5, 3, size=(100, 4))
Z = standardize(X)
assert Z.shape == X.shape
assert np.allclose(Z.mean(axis=0), 0, atol=1e-8), "kolonnernes middelværdi skal være 0"
assert np.allclose(Z.std(axis=0), 1, atol=1e-8), "kolonnernes standardafvigelse skal være 1"`,
      hint: "X.mean(axis=0) har form (4,), som broadcaster mod (100, 4)."
    },
    {
      title: "Alle par-forskelle",
      prompt: "<p>Skriv <code>pair_diff(a)</code>: givet en vektor med længde n skal du returnere en n × n-matrix <code>D</code> med <code>D[i, j] = a[i] - a[j]</code>. Én linje, ingen løkker (brug <code>[:, None]</code>).</p>",
      starter: R`import numpy as np

def pair_diff(a):
    pass
`,
      solution: R`import numpy as np

def pair_diff(a):
    return a[:, None] - a[None, :]
`,
      test: R`a = np.array([1., 4., 10.])
D = pair_diff(a)
assert D.shape == (3, 3), f"form {D.shape}"
assert np.array_equal(D, [[0, -3, -9], [3, 0, -6], [9, 6, 0]]), f"fik {D}"`,
      hint: "a[:, None] er en kolonne, a[None, :] er en række. Trækker du dem fra hinanden, strækkes begge til et helt gitter."
    },
    {
      title: "One-hot-kodning",
      prompt: "<p>Etiketter som <code>[2, 0, 1]</code> laves til rækker af nuller med præcis ét 1-tal («one-hot») før man træner klassifikatorer. Skriv <code>one_hot(labels, k)</code>, der returnerer et array med form <code>(len(labels), k)</code> af kommatal. Prøv uden løkke (hint: <code>np.eye</code>).</p>",
      starter: R`import numpy as np

def one_hot(labels, k):
    pass
`,
      solution: R`import numpy as np

def one_hot(labels, k):
    return np.eye(k)[labels]
`,
      test: R`o = one_hot(np.array([2, 0, 1, 2]), 3)
assert o.shape == (4, 3), f"form {o.shape}"
assert np.array_equal(o, [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]), f"fik {o}"`,
      hint: "np.eye(3) er 3×3-enhedsmatricen. Indekserer du den med en liste af etiketter, får du én række pr. etiket."
    },
    {
      title: "Hurtige afstande",
      prompt: "<p>Skriv <code>dist_to_centers(X, C)</code>: <code>X</code> har form (n, d) (n punkter), <code>C</code> har form (k, d) (k centre). Returnér en (n, k)-matrix, hvor felt [i, j] er den euklidiske afstand fra punkt i til center j. Ingen Python-løkker. (Hint: lav formerne (n, 1, d) og (1, k, d).)</p>",
      starter: R`import numpy as np

def dist_to_centers(X, C):
    pass
`,
      solution: R`import numpy as np

def dist_to_centers(X, C):
    diff = X[:, None, :] - C[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=2))
`,
      test: R`X = np.array([[0., 0.], [3., 4.], [1., 1.]])
C = np.array([[0., 0.], [3., 0.]])
D = dist_to_centers(X, C)
assert D.shape == (3, 2), f"form {D.shape}"
assert np.allclose(D, [[0, 3], [5, 4], [np.sqrt(2), np.sqrt(5)]]), f"fik {D}"`,
      hint: "diff = X[:, None, :] - C[None, :, :] har form (n, k, d). Kvadrér, summér over sidste akse og tag sqrt."
    }
  ],
  quiz: [
    {
      q: "a har form (5,) og b har form (5, 1). Hvad er formen af a - b?",
      options: ["(5,)", "(5, 1)", "(5, 5)", "Fejl"],
      answer: 2,
      why: "Begge strækkes: a bliver (1, 5), b forbliver (5, 1), og resultatet er hele (5, 5)-gitteret. En klassisk tavs fejl."
    },
    {
      q: "Hvorfor undgår vi Python-løkker over tal i deep learning-kode?",
      options: [
        "De giver forkerte svar",
        "De er meget langsommere end vektoriserede array-operationer",
        "NumPy forbyder dem",
        "De bruger mere hukommelse, men er lige hurtige"
      ],
      answer: 1,
      why: "Et vektoriseret kald kører i optimeret C (eller på en GPU) og kan være 50–1000 gange hurtigere."
    }
  ]
});

add({
  id: "matmul",
  unit: 1,
  title: "Matrixprodukt: et lags hjerte",
  minutes: 30,
  cards: [
    R`<say>Et lag i et neuralt netværk gør kun <b>én ting</b>: gange med en vægtmatrix og lægge en bias til. Det er hele hemmeligheden — og det er et matrixprodukt.</say>
<pre><code>X: (n, d_ind)       n eksempler med d_ind egenskaber hver
W: (d_ind, d_ud)    én kolonne af vægte pr. outputneuron
b: (d_ud,)          én bias pr. outputneuron
ud = X @ W + b      (n, d_ud)</code></pre>`,
    R`<h2>Sådan regner @</h2>
<p>Felt <code>[i, j]</code> i resultatet er <b>række i i venstre matrix «ganget prik» med kolonne j i højre matrix</b> (gang parvis og læg sammen). Peg på et felt:</p>
<viz matmul/>
<div class="callout idea"><b>Formreglen:</b> <code>(n, k) @ (k, m)</code> giver <code>(n, m)</code>. De indre tal skal være ens — og de forsvinder.</div>`,
    {
      q: "Du ganger A med form (2, 3) med B med form (3, 4). Hvilken form har <code>A @ B</code>?",
      options: ["(2, 4)", "(3, 3)", "(2, 3)", "(6, 4)"],
      answer: 0,
      why: "De indre tal (3 og 3) forsvinder; de ydre (2 og 4) bliver tilbage."
    },
    R`<h2>Et helt netværk — set som former</h2>
<p>Træk i skyderne og se, hvordan formerne og antallet af parametre ændrer sig. Bemærk: antallet af eksempler n påvirker <b>aldrig</b> antallet af parametre.</p>
<viz former/>
<tip><b>Hvorfor batches?</b> Vi behandler mange eksempler på én gang (n-aksen), fordi ét stort matrixprodukt er langt hurtigere — især på en GPU — end n små.</tip>
<p>Transponering bytter akserne: <code>W.T</code> gør (d_ind, d_ud) til (d_ud, d_ind). Den får du brug for hele tiden, når vi regner gradienter.</p>`,
    {
      q: "Et netværk har lagstørrelserne [10, 20, 5]. Hvor mange parametre har det?",
      options: ["250", "300", "325", "35"],
      answer: 2,
      why: "Lag 1: 10·20 vægte + 20 biaser = 220. Lag 2: 20·5 + 5 = 105. I alt 325."
    }
  ],
  tasks: [
    {
      title: "Et lineært lag",
      prompt: "<p>Skriv <code>linear(X, W, b)</code>, der returnerer <code>X @ W + b</code>.</p>",
      starter: R`import numpy as np

def linear(X, W, b):
    pass
`,
      solution: R`import numpy as np

def linear(X, W, b):
    return X @ W + b
`,
      test: R`X = np.array([[1., 2.], [3., 4.], [5., 6.]])
W = np.array([[1., 0., -1.], [2., 1., 0.]])
b = np.array([10., 20., 30.])
out = linear(X, W, b)
assert out.shape == (3, 3), f"form {out.shape}"
assert np.allclose(out, [[15, 22, 29], [21, 24, 27], [27, 26, 25]]), f"fik {out}"`,
      hint: "Pythons @ er matrixmultiplikation. Biasen (3,) broadcaster over rækkerne."
    },
    {
      title: "Matrixprodukt med løkker",
      prompt: "<p>For virkelig at forstå <code>@</code> skal du skrive <code>matmul_loops(A, B)</code> med tre indlejrede for-løkker (ingen <code>@</code>, ingen <code>np.dot</code>). Resultat-felt <code>[i, j]</code> = summen over k af <code>A[i, k] * B[k, j]</code>.</p>",
      starter: R`import numpy as np

def matmul_loops(A, B):
    n, k = A.shape
    k2, m = B.shape
    out = np.zeros((n, m))
    # udfyld løkkerne
    return out
`,
      solution: R`import numpy as np

def matmul_loops(A, B):
    n, k = A.shape
    k2, m = B.shape
    out = np.zeros((n, m))
    for i in range(n):
        for j in range(m):
            for t in range(k):
                out[i, j] += A[i, t] * B[t, j]
    return out
`,
      test: R`rng = np.random.default_rng(1)
A = rng.normal(size=(4, 3)); B = rng.normal(size=(3, 5))
assert np.allclose(matmul_loops(A, B), A @ B), "stemmer ikke med A @ B"`,
      hint: "for i in range(n): for j in range(m): for t in range(k): out[i, j] += A[i, t] * B[t, j]"
    },
    {
      title: "Form-detektiv",
      prompt: "<p>Givet <code>X</code> med form (32, 784) vil du have et skjult lag med 128 enheder og derefter et outputlag med 10 enheder. Skriv <code>two_layer_shapes()</code>, der returnerer en tuple <code>(W1_form, W2_form, ud_form)</code>: de vægtformer du skal bruge og den endelige outputform.</p>",
      starter: R`def two_layer_shapes():
    pass
`,
      solution: R`def two_layer_shapes():
    return (784, 128), (128, 10), (32, 10)
`,
      test: R`r = two_layer_shapes()
assert r is not None and len(r) == 3, "returnér en tuple med tre former"
assert tuple(r[0]) == (784, 128), f"W1 skal føre 784 -> 128, du sagde {r[0]}"
assert tuple(r[1]) == (128, 10), f"W2 skal føre 128 -> 10, du sagde {r[1]}"
assert tuple(r[2]) == (32, 10), f"output skal være (32, 10), du sagde {r[2]}"`,
      hint: "(32,784) @ (784,128) -> (32,128). Derefter (32,128) @ (128,10) -> (32,10)."
    },
    {
      title: "Tæl parametrene",
      prompt: "<p>Skriv <code>count_params(sizes)</code>, hvor <code>sizes = [784, 128, 10]</code> betyder et netværk med de lagbredder. Tæl alle vægte og biaser (et lag fra a til b har a*b vægte og b biaser).</p>",
      starter: R`def count_params(sizes):
    pass
`,
      solution: R`def count_params(sizes):
    total = 0
    for a, b in zip(sizes[:-1], sizes[1:]):
        total += a * b + b
    return total
`,
      test: R`assert count_params([784, 128, 10]) == 784*128 + 128 + 128*10 + 10, f"fik {count_params([784,128,10])}"
assert count_params([2, 3, 1]) == 2*3 + 3 + 3*1 + 1`,
      hint: "zip(sizes[:-1], sizes[1:]) giver på hinanden følgende (ind, ud)-par."
    }
  ],
  quiz: [
    {
      q: "X har form (10, 5). Hvilken W gør X @ W gyldig og giver output (10, 3)?",
      options: ["(3, 5)", "(5, 3)", "(10, 3)", "(5, 10)"],
      answer: 1,
      why: "De indre tal skal passe: (10, 5) @ (5, 3) = (10, 3)."
    },
    {
      q: "Et netværk med lagstørrelserne [10, 20, 5] har hvor mange parametre?",
      options: ["250", "300", "325", "35"],
      answer: 2,
      why: "Lag 1: 10*20 vægte + 20 biaser = 220. Lag 2: 20*5 + 5 = 105. I alt 325."
    }
  ]
});
})();
