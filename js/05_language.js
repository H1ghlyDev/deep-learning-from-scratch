// Genereret fra oversatte lektioner. Kode, tests og løsninger er uændrede; teksten er på dansk.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "bigram",
  unit: 5,
  title: "En sprogmodel af ren optælling",
  minutes: 40,
  cards: [
    R`<say>En <b>sprogmodel</b> forudsiger den næste bid tekst. ChatGPT, Claude og de andre er sprogmodeller med et kæmpe neuralt netværk indeni. Den simpleste mulige har slet ikke brug for et netværk — kun <b>optælling</b>: hvor ofte kommer hvert tegn efter hvert andet tegn?</say>
<p>Prøv det! Skriv din egen tekst, og klik på et tegn for at se, hvad der typisk kommer bagefter:</p>
<viz bigram/>`,
    R`<h2>Tre trin</h2>
<ol><li>Lav et <b>ordforråd</b>: et nummer til hvert forskelligt tegn.</li>
<li>Byg en V×V-tabel <code>counts[i, j]</code> = hvor mange gange tegn j fulgte efter tegn i.</li>
<li>Lav hver række om til sandsynligheder (divider med rækkesummen).</li></ol>
`,
    {
      q: "«aab» tælles som par: «aa» og «ab». Hvor mange gange følger «b» efter «a» i teksten «abab»?",
      options: ["0", "1", "2", "3"],
      answer: 2,
      why: "Parrene i «abab» er «ab», «ba», «ab» — så «b» følger efter «a» to gange."
    },
    R`<h2>Problem: par, vi aldrig har set</h2>
<p>Et par, der aldrig er set i træningen, ville få sandsynlighed 0, og <code>log(0)</code> er minus uendelig. <b>Udglatning</b> (smoothing) løser det: lad som om hvert par er set <code>k</code> ekstra gange (<code>counts + k</code>).</p>
<h2>Hvordan måler man en sprogmodel?</h2>
<p>Med det gennemsnitlige <b>negative log-likelihood</b> (NLL), den tildeler rigtig tekst — den samme krydsentropi som før. Dens eksponentialfunktion er <b>perplexitet</b>: groft sagt «mellem hvor mange lige sandsynlige muligheder er modellen splittet ved hvert skridt». En perfekt model har perplexitet 1; at gætte blandt V symboler giver V.</p>
<tip>Det er den samme <i>tæl mønstrenes hyppighed</i>-idé som n-gram-sprogmodeller, og den er stadig en rigtig, nyttig ingrediens i moderne systemer. Neurale netværk lærer at generalisere langt ud over, hvad optælling kan.</tip>`,
    {
      q: "Hvorfor lægge udglatning til (counts + k)?",
      options: [
        "For at gøre modellen hurtigere",
        "For at undgå nul-sandsynligheder, som ville gøre tabet uendeligt for usete par",
        "For at få rækkerne til at summe til 1",
        "For at fjerne støj"
      ],
      answer: 1,
      why: "−log(0) = ∞. Ét uset par i testteksten ville ødelægge hele scoren."
    }
  ],
  tasks: [
    {
      title: "Ordforråd",
      prompt: "<p>Skriv <code>build_vocab(text)</code>, der returnerer <code>(stoi, itos)</code>: <code>itos</code> er den sorterede liste af forskellige tegn, <code>stoi</code> er dict'en, der afbilder hvert tegn til dets indeks.</p>",
      starter: R`def build_vocab(text):
    pass
`,
      solution: R`def build_vocab(text):
    itos = sorted(set(text))
    stoi = {ch: i for i, ch in enumerate(itos)}
    return stoi, itos
`,
      test: R`stoi, itos = build_vocab("banana")
assert itos == ["a", "b", "n"], f"itos = {itos}"
assert stoi == {"a": 0, "b": 1, "n": 2}, f"stoi = {stoi}"`,
      hint: "sorted(set(text)) giver de forskellige tegn i orden."
    },
    {
      title: "Tæl parrene",
      prompt: "<p>Skriv <code>bigram_counts(text, stoi)</code>, der returnerer et <code>V × V</code>-array (kommatal), hvor <code>counts[i, j]</code> er, hvor mange gange tegn <code>j</code> kommer lige efter tegn <code>i</code>.</p>",
      starter: R`import numpy as np

def bigram_counts(text, stoi):
    V = len(stoi)
    counts = np.zeros((V, V))
    return counts
`,
      solution: R`import numpy as np

def bigram_counts(text, stoi):
    V = len(stoi)
    counts = np.zeros((V, V))
    for a, b in zip(text[:-1], text[1:]):
        counts[stoi[a], stoi[b]] += 1
    return counts
`,
      test: R`stoi = {"a": 0, "b": 1, "c": 2}
c = bigram_counts("abcabcabb", stoi)
want = np.array([[0, 3, 0], [1, 1, 2], [3 - 1, 0, 0]], dtype=float)
# par: ab bc ca ab bc ca ab bb -> ab3 bc2 ca2 bb1
want = np.array([[0, 3, 0], [0, 1, 2], [2, 0, 0]], dtype=float)
assert np.array_equal(c, want), f"fik\n{c}\nville have\n{want}"`,
      hint: "for a, b in zip(text[:-1], text[1:]): counts[stoi[a], stoi[b]] += 1"
    },
    {
      title: "Sandsynligheder med udglatning",
      prompt: "<p>Skriv <code>bigram_probs(counts, k=1.0)</code>: læg <code>k</code> til hver optælling, og divider så hver række med sin sum, så hver række er en sandsynlighedsfordeling over næste tegn.</p>",
      starter: R`import numpy as np

def bigram_probs(counts, k=1.0):
    pass
`,
      solution: R`import numpy as np

def bigram_probs(counts, k=1.0):
    c = counts + k
    return c / c.sum(axis=1, keepdims=True)
`,
      test: R`counts = np.array([[0., 3.], [1., 1.]])
P = bigram_probs(counts, 1.0)
assert np.allclose(P.sum(axis=1), 1), "rækkerne skal summe til 1"
assert np.allclose(P, [[1/5, 4/5], [2/4, 2/4]]), f"fik {P}"
assert np.all(bigram_probs(counts, 0.0)[1] == [0.5, 0.5])`,
      hint: "(counts + k) / (counts + k).sum(axis=1, keepdims=True)"
    },
    {
      title: "Bedøm tekst: tab og perplexitet",
      prompt: "<p>Skriv <code>avg_nll(text, P, stoi)</code> — gennemsnittet af <code>-log P[i, j]</code> over hvert på hinanden følgende par i <code>text</code> — og <code>perplexity(...)</code> = <code>exp(avg_nll)</code>.</p>",
      starter: R`import numpy as np

def avg_nll(text, P, stoi):
    pass

def perplexity(text, P, stoi):
    pass
`,
      solution: R`import numpy as np

def avg_nll(text, P, stoi):
    nll = [-np.log(P[stoi[a], stoi[b]]) for a, b in zip(text[:-1], text[1:])]
    return float(np.mean(nll))

def perplexity(text, P, stoi):
    return float(np.exp(avg_nll(text, P, stoi)))
`,
      test: R`stoi = {"a": 0, "b": 1}
P = np.array([[0.5, 0.5], [0.25, 0.75]])
want = -(np.log(0.5) + np.log(0.25) + np.log(0.5)) / 3
assert abs(avg_nll("abaa", P, stoi) - want) < 1e-9, f"nll {avg_nll('abaa', P, stoi)} mod {want}"
assert abs(perplexity("abaa", P, stoi) - np.exp(want)) < 1e-9
uniform = np.full((2, 2), 0.5)
assert abs(perplexity("abba", uniform, stoi) - 2.0) < 1e-9, "en model, der gætter mellem 2 muligheder, har perplexitet 2"`,
      hint: "Løb over zip(text[:-1], text[1:]) og saml -np.log(P[stoi[a], stoi[b]])."
    }
  ],
  quiz: [
    {
      q: "En model giver alle næste tegn lige stor sandsynlighed blandt 50 tegn. Dens perplexitet er…",
      options: ["1", "50", "log(50)", "0,02"],
      answer: 1,
      why: "Perplexitet = antal lige sandsynlige valg. exp(log 50) = 50."
    },
    {
      q: "Hvorfor tilføje udglatning (counts + k)?",
      options: [
        "Gøre modellen hurtigere",
        "Undgå nul-sandsynligheder, der ville gøre tabet uendeligt for usete par",
        "Få rækkerne til at summe til 1",
        "Fjerne støj"
      ],
      answer: 1,
      why: "-log(0) = ∞. Ét uset par i testteksten ville ødelægge hele scoren."
    }
  ]
});

add({
  id: "sampling",
  unit: 5,
  title: "Generér tekst: sampling og temperatur",
  minutes: 30,
  cards: [
    R`<say>En model, der giver sandsynligheder, kan også <b>skrive</b>: træk det næste tegn efter sandsynlighederne, tilføj det, og gentag. Den løkke er, hvordan enhver chatbot skriver — token for token.</say>
<flow>sandsynligheder{bl} => træk et tegn (sampling){p} => tilføj til teksten{g} => gentag{o}</flow>`,
    R`<h2>Temperatur: kreativitetsknappen</h2>
<p>Du styrer kreativiteten med <b>temperatur</b>: divider logits med T før softmax. Prøv selv — hvad sker der ved meget lav og meget høj T?</p>
<viz temperatur/>
<ul><li>T → 0: altid det ene mest sandsynlige valg (sikkert, gentagende).</li><li>T = 1: træk fra modellens egne overbevisninger.</li><li>T &gt; 1: fladere, mere tilfældigt, til sidst volapyk.</li></ul>`,
    {
      q: "Du vil have mere eventyrlig, varieret tekst. Hvilken ændring hjælper?",
      options: ["Lavere temperatur", "Højere temperatur", "Mindre ordforråd", "Grådig afkodning"],
      answer: 1,
      why: "Højere T fladere fordelingen, så mindre sandsynlige ord vælges oftere (op til et punkt, hvor det bliver volapyk)."
    },
    R`<h2>Top-k og selve trækningen</h2>
<p><b>Top-k</b> beholder kun de k mest sandsynlige muligheder og renormaliserer, så den lange hale af tåbelige valg skæres væk.</p>
<p>Sådan trækker du fra sandsynligheder <code>p</code> med generatoren <code>rng</code>: træk <code>u = rng.random()</code> og vælg det første indeks, hvor den løbende sum <code>cumsum(p)</code> overstiger <code>u</code>.</p>
<flow>p = [0,2 · 0,5 · 0,3]{bl} => cumsum = [0,2 → 0,7 → 1,0]{p} => u = 0,6 → indeks 1{g}</flow>`,
    {
      q: "Hvorfor bruge top-k?",
      options: [
        "Hastighed",
        "Den skærer den usandsynlige lange hale af, som giver bizarre ord",
        "Den hæver temperaturen",
        "Den gør modellen mindre"
      ],
      answer: 1,
      why: "Selv ved T = 1 har halen mange små sandsynligheder, der lægger sig sammen; at trække fra dem afsporer indimellem teksten."
    }
  ],
  tasks: [
    {
      title: "Temperatur",
      prompt: "<p>Skriv <code>apply_temperature(logits, T)</code>: en stabil softmax af <code>logits / T</code> for en 1-D logits-vektor.</p>",
      starter: R`import numpy as np

def apply_temperature(logits, T):
    pass
`,
      solution: R`import numpy as np

def apply_temperature(logits, T):
    z = logits / T
    z = z - z.max()
    e = np.exp(z)
    return e / e.sum()
`,
      test: R`l = np.array([1.0, 2.0, 3.0])
p1 = apply_temperature(l, 1.0)
assert np.allclose(p1, np.exp(l) / np.exp(l).sum())
assert apply_temperature(l, 0.05)[2] > 0.999, "lille T skal koncentrere sig om den bedste mulighed"
assert apply_temperature(l, 100.0).max() - apply_temperature(l, 100.0).min() < 0.02, "stor T skal være næsten ensartet"`,
      hint: "Divider først, og lav så den sædvanlige stabile softmax (træk max fra)."
    },
    {
      title: "Træk fra sandsynligheder",
      prompt: "<p>Skriv <code>sample(p, rng)</code>, der returnerer et indeks valgt med sandsynlighed <code>p[i]</code> ved hjælp af ét <code>rng.random()</code> og <code>np.cumsum</code> (kald ikke <code>rng.choice</code>).</p>",
      starter: R`import numpy as np

def sample(p, rng):
    pass
`,
      solution: R`import numpy as np

def sample(p, rng):
    u = rng.random()
    return int(min(np.searchsorted(np.cumsum(p), u, side="right"), len(p) - 1))
`,
      test: R`rng = np.random.default_rng(0)
p = np.array([0.2, 0.8, 0.0])
draws = np.array([sample(p, rng) for _ in range(5000)])
assert set(draws.tolist()) <= {0, 1}, "indeks 2 har sandsynlighed 0 og må aldrig forekomme"
assert abs(np.mean(draws == 1) - 0.8) < 0.03, f"indeks 1 skal forekomme ca. 80 % af gangene, fik {np.mean(draws == 1):.2f}"`,
      hint: "u = rng.random(); svaret er det første indeks, hvor cumsum(p) > u: np.searchsorted(np.cumsum(p), u, side='right')."
    },
    {
      title: "Top-k",
      prompt: "<p>Skriv <code>top_k(p, k)</code>: behold kun de k største sandsynligheder, sæt resten til 0, og renormalisér, så summen er 1.</p>",
      starter: R`import numpy as np

def top_k(p, k):
    pass
`,
      solution: R`import numpy as np

def top_k(p, k):
    out = np.zeros_like(p)
    idx = np.argsort(p)[-k:]
    out[idx] = p[idx]
    return out / out.sum()
`,
      test: R`p = np.array([0.5, 0.3, 0.15, 0.05])
assert np.allclose(top_k(p, 2), [0.625, 0.375, 0.0, 0.0]), f"fik {top_k(p, 2)}"
assert np.allclose(top_k(p, 4), p)`,
      hint: "np.argsort(p)[-k:] giver indeksene på de k største."
    },
    {
      title: "Generér!",
      prompt: "<p>Skriv <code>generate(P, stoi, itos, start, n, rng)</code>: start fra strengen <code>start</code> (ét tegn), træk gentagne gange det næste tegn fra rækken <code>P[stoi[sidste]]</code> (brug den givne <code>sample</code>), og returnér strengen med længde <code>n + 1</code>.</p>",
      setup: R`import numpy as np
def sample(p, rng):
    u = rng.random()
    return int(min(np.searchsorted(np.cumsum(p), u, side="right"), len(p) - 1))`,
      starter: R`def generate(P, stoi, itos, start, n, rng):
    out = [start]
    return "".join(out)
`,
      solution: R`def generate(P, stoi, itos, start, n, rng):
    out = [start]
    for _ in range(n):
        j = sample(P[stoi[out[-1]]], rng)
        out.append(itos[j])
    return "".join(out)
`,
      test: R`stoi = {"a": 0, "b": 1, "c": 2}; itos = ["a", "b", "c"]
P = np.array([[0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]])   # a->b->c->a: deterministisk cyklus
s = generate(P, stoi, itos, "a", 7, np.random.default_rng(0))
assert s == "abcabcab", f"fik {s!r}"
print(generate(np.full((3, 3), 1/3), stoi, itos, "c", 20, np.random.default_rng(1)))`,
      hint: "Gentag n gange: slå rækken for det sidste tegn op, træk et indeks, tilføj itos[indeks]."
    }
  ],
  quiz: [
    {
      q: "Du vil have mere eventyrlig, varieret tekst. Hvilken ændring hjælper?",
      options: ["Lavere temperatur", "Højere temperatur", "Mindre ordforråd", "Grådig afkodning"],
      answer: 1,
      why: "Højere T fladere fordelingen, så ord med lavere sandsynlighed vælges oftere (op til det punkt, hvor det bliver volapyk)."
    },
    {
      q: "Hvorfor bruge top-k?",
      options: [
        "Hastighed",
        "Den skærer den usandsynlige lange hale af, som giver mærkelige ord",
        "Den hæver temperaturen",
        "Den gør modellen mindre"
      ],
      answer: 1,
      why: "Selv ved T = 1 har halen mange små sandsynligheder, der lægger sig sammen; at trække fra dem afsporer indimellem teksten."
    }
  ]
});

add({
  id: "attention",
  unit: 5,
  title: "Opmærksomhed: ideen bag transformere",
  minutes: 50,
  cards: [
    R`<say>Optælling af par ser kun det <i>foregående</i> tegn. En moderne sprogmodel lader hver position <b>kigge tilbage på alle tidligere positioner og vælge, hvilke der betyder noget</b>. Den mekanisme hedder <b>attention</b> (opmærksomhed).</say>
<p>I sætningen «Katten sad på måtten fordi <b>den</b> var træt» — hvem er «den»? Klik på ordene og se, hvor modellen kigger:</p>
<viz opmaerksomhed/>`,
    R`<h2>Forespørgsel, nøgle, værdi</h2>
<p>Hvert token (hver position) laver tre vektorer ud fra sin embedding <code>x</code>. Tænk på det som en <b>søgning i et bibliotek</b>:</p>
<ul><li><b>Query</b> <code>q = x @ Wq</code>: «hvad leder jeg efter?»</li>
<li><b>Key</b> <code>k = x @ Wk</code>: «hvad indeholder jeg?»</li>
<li><b>Value</b> <code>v = x @ Wv</code>: «hvad afleverer jeg, hvis du vælger mig?»</li></ul>
<flow>Q · Kᵀ{bl} => ÷ √d{p} => softmax{p} => vægte @ V{g}</flow>
<pre><code>scores  = Q @ K.T / sqrt(d)      # (T, T): hvor meget position i kan lide position j
weights = softmax(scores, axis=-1)   # hver række summer til 1
out     = weights @ V            # (T, d): en vægtet blanding af værdierne</code></pre>`,
    {
      q: "Hvorfor dividerer vi scorerne med √d?",
      options: [
        "For at gøre det hurtigere",
        "Prikprodukter vokser med dimensionen, og det ville gøre softmax næsten «one-hot»",
        "For at normalisere værdierne",
        "Det er valgfri pynt"
      ],
      answer: 1,
      why: "Store scorer mætter softmax og krymper gradienterne. Skalering holder dem i et trænbart område."
    },
    R`<h2>Kausal maske: ingen snydning</h2>
<p>Når modellen skriver, må et token ikke se fremtiden. Før softmax sætter vi <code>scores[i, j] = -1e9</code> for alle <code>j &gt; i</code> (over diagonalen); softmax giver så de positioner vægt ≈ 0. <code>np.triu(np.ones((T, T)), k=1)</code> bygger den øvre trekant. <b>Slå «Kausal maske» fra i visualiseringen ovenfor</b> og se, hvordan ord kan kigge fremad.</p>
<warn>Attention har ingen fornemmelse for rækkefølge i sig selv — bland tokens, og de samme par matcher. Derfor lægger vi <b>positionsinformation</b> til embeddingerne, fx den sinusformede kodning fra den oprindelige Transformer-artikel.</warn>`,
    {
      q: "Hvad opnår den kausale maske?",
      options: [
        "Færre parametre",
        "Hver position kan ikke kigge på senere tokens, så træningen matcher generering",
        "Hurtigere softmax",
        "Bedre embeddings"
      ],
      answer: 1,
      why: "Ved generering findes fremtiden ikke endnu. Træning med masken gør hver position til et gyldigt «forudsig næste token»-eksempel."
    }
  ],
  tasks: [
    {
      title: "Skaleret prikprodukt-attention",
      prompt: "<p>Skriv <code>attention(Q, K, V, causal=False)</code> for 2-D-arrays med form <code>(T, d)</code>. Returnér <code>(out, weights)</code>. Når <code>causal=True</code>, maskér fremtidige positioner med -1e9 før softmax. Brug en stabil række-vis softmax.</p>",
      starter: R`import numpy as np

def attention(Q, K, V, causal=False):
    T, d = Q.shape
    pass
`,
      solution: R`import numpy as np

def attention(Q, K, V, causal=False):
    T, d = Q.shape
    scores = Q @ K.T / np.sqrt(d)
    if causal:
        scores = np.where(np.triu(np.ones((T, T)), k=1) == 1, -1e9, scores)
    scores = scores - scores.max(axis=-1, keepdims=True)
    w = np.exp(scores)
    w = w / w.sum(axis=-1, keepdims=True)
    return w @ V, w
`,
      test: R`rng = np.random.default_rng(0)
Q, K, V = (rng.normal(size=(5, 4)) for _ in range(3))
out, w = attention(Q, K, V)
assert out.shape == (5, 4) and w.shape == (5, 5)
assert np.allclose(w.sum(axis=1), 1), "opmærksomhedsvægtene for hver forespørgsel skal summe til 1"
outc, wc = attention(Q, K, V, causal=True)
assert np.allclose(np.triu(wc, k=1), 0, atol=1e-6), "kausale vægte over diagonalen skal være 0"
assert np.allclose(wc[0], [1, 0, 0, 0, 0]), "det første token kan kun se sig selv"
V2 = V.copy(); V2[-1] += 100.0
outc2, _ = attention(Q, K, V2, causal=True)
assert np.allclose(outc[:-1], outc2[:-1]), "ændres det SIDSTE token, må tidligere output ikke ændre sig ved kausal maske"
big = np.eye(3) * 30
o, _ = attention(big, big, np.array([[1., 0.], [0., 1.], [1., 1.]]))
assert np.allclose(o, [[1, 0], [0, 1], [1, 1]], atol=1e-3), "ved meget skarp matchning skal hvert token hente sin egen værdi"`,
      hint: "scores = Q @ K.T / sqrt(d). Til masken: np.where(np.triu(np.ones((T,T)), k=1) == 1, -1e9, scores). Så softmax over sidste akse og w @ V."
    },
    {
      title: "Selv-attention med lærte projektioner",
      prompt: "<p>Skriv <code>self_attention(X, Wq, Wk, Wv, causal=True)</code>: beregn <code>Q = X @ Wq</code> osv., og kald den givne <code>attention</code>. Returnér kun outputtet.</p>",
      setup: R`import numpy as np
def attention(Q, K, V, causal=False):
    T, d = Q.shape
    scores = Q @ K.T / np.sqrt(d)
    if causal:
        scores = np.where(np.triu(np.ones((T, T)), k=1) == 1, -1e9, scores)
    scores = scores - scores.max(axis=-1, keepdims=True)
    w = np.exp(scores); w = w / w.sum(axis=-1, keepdims=True)
    return w @ V, w`,
      starter: R`def self_attention(X, Wq, Wk, Wv, causal=True):
    pass
`,
      solution: R`def self_attention(X, Wq, Wk, Wv, causal=True):
    out, _ = attention(X @ Wq, X @ Wk, X @ Wv, causal)
    return out
`,
      test: R`rng = np.random.default_rng(1)
X = rng.normal(size=(6, 8)); Wq, Wk, Wv = (rng.normal(size=(8, 4)) for _ in range(3))
out = self_attention(X, Wq, Wk, Wv)
assert out.shape == (6, 4), f"form {out.shape}"
X2 = X.copy(); X2[4:] += 5
assert np.allclose(self_attention(X2, Wq, Wk, Wv)[:4], out[:4]), "token 0-3 må ikke se token 4-5"`,
      hint: "Tre matrixprodukter og så ét kald til attention(...)."
    },
    {
      title: "Positionskodning",
      prompt: "<p>Skriv <code>positional_encoding(T, d)</code> (d lige), der returnerer et <code>(T, d)</code>-array: <code>PE[pos, 2i] = sin(pos / 10000^(2i/d))</code> og <code>PE[pos, 2i+1] = cos(pos / 10000^(2i/d))</code>.</p>",
      starter: R`import numpy as np

def positional_encoding(T, d):
    pass
`,
      solution: R`import numpy as np

def positional_encoding(T, d):
    pos = np.arange(T)[:, None]
    i = np.arange(d // 2)[None, :]
    angle = pos / (10000 ** (2 * i / d))
    pe = np.zeros((T, d))
    pe[:, 0::2] = np.sin(angle)
    pe[:, 1::2] = np.cos(angle)
    return pe
`,
      test: R`pe = positional_encoding(10, 8)
assert pe.shape == (10, 8)
assert np.allclose(pe[0], [0, 1, 0, 1, 0, 1, 0, 1]), f"position 0 skal være [0,1,0,1,...], fik {pe[0]}"
assert abs(pe[1, 0] - np.sin(1.0)) < 1e-9 and abs(pe[1, 1] - np.cos(1.0)) < 1e-9
assert abs(pe[3, 2] - np.sin(3 / 10000 ** (2 / 8))) < 1e-9`,
      hint: "vinkel = pos / 10000**(2*i/d) med pos som kolonne og i som række; læg sin i de lige kolonner (0::2) og cos i de ulige (1::2)."
    }
  ],
  quiz: [
    {
      q: "Hvorfor dividere scorerne med sqrt(d)?",
      options: [
        "Gøre det hurtigere",
        "Prikprodukter vokser med dimensionen, hvilket ville gøre softmax næsten one-hot",
        "For at normalisere værdierne",
        "Det er valgfri pynt"
      ],
      answer: 1,
      why: "Store scorer mætter softmax og krymper gradienterne. Skalering holder dem i et trænbart område."
    },
    {
      q: "Hvad opnår den kausale maske?",
      options: [
        "Færre parametre",
        "Hver position kan ikke kigge på senere tokens, så træning matcher generering",
        "Hurtigere softmax",
        "Bedre embeddings"
      ],
      answer: 1,
      why: "Ved generering findes fremtiden ikke endnu. Træning med masken gør hver position til et gyldigt «forudsig næste token»-eksempel."
    }
  ]
});

add({
  id: "transformer",
  unit: 5,
  title: "En transformer-blok, bygget af dele",
  minutes: 55,
  cards: [
    R`<say>En <b>transformer-blok</b> er overraskende lille — to delmoduler, hver pakket ind i LayerNorm og en residualforbindelse. Det er hele hemmeligheden bag ChatGPT-familien!</say>
<flow>token + position{g} => LayerNorm{bl} => Multi-head attention{p} => + (residual){o} => LayerNorm{bl} => MLP{p} => + (residual){o}</flow>
<pre><code>x = x + MultiHeadAttention( LayerNorm(x) )
x = x + MLP( LayerNorm(x) )</code></pre>`,
    R`<h2>De fire dele</h2>
<ul><li><b>LayerNorm</b>: normalisér hvert tokens vektor til middelværdi 0 og varians 1 — holder tallene velopdragne og gør dybe stakke trænbare.</li>
<li><b>Residualforbindelse</b> (<code>x + ...</code>): blokken lægger en <i>korrektion</i> til sit input i stedet for at erstatte det. Gradienter flyder lige gennem «+», og derfor kan man stable 100 lag.</li>
<li><b>Multi-head attention</b>: i stedet for én attention kører man flere mindre parallelt, hver fri til at lede efter en anden slags relation (forrige ord, sætningens emne, matchende parentes …), og limer resultaterne sammen og blander med en matrix <code>Wo</code>.</li>
<li><b>MLP</b>: <code>relu(x @ W1 + b1) @ W2 + b2</code>, anvendt på hver position hver for sig. Ofte 4× bredere i midten. Her ligger meget af modellens lagrede viden.</li></ul>`,
    {
      q: "Hvad giver residualforbindelsen (x + f(x)) dig?",
      options: [
        "Færre parametre",
        "En direkte vej for gradienter, så meget dybe stakke kan trænes",
        "Hurtigere inferens",
        "Kausal maskering"
      ],
      answer: 1,
      why: "Gradienten flyder uændret gennem +, så de tidlige lag stadig får signal selv i et 100-lags netværk."
    },
    R`<h2>En GPT er: stabler af netop disse blokke</h2>
<flow>tokens{g} => token-embedding + positions-embedding{bl} => N × transformer-blok{p} => LayerNorm{bl} => gang med embeddingmatrix{o} => næste-token-logits{r}</flow>
<p>Det er genuint det hele. Alt i kursets sidste enhed er dette, i PyTorch. Til at dele i hoveder: en (T, d)-matrix bliver (T, h, d/h) og derefter (h, T, d/h) via <code>reshape</code> og <code>transpose(1, 0, 2)</code>.</p>`,
    {
      q: "Hvor har en transformer de fleste af sine parametre?",
      options: [
        "Kun i embeddings",
        "I attention- og MLP-matricerne i blokkene (ca. 12·d² pr. lag)",
        "I LayerNorm",
        "I softmax"
      ],
      answer: 1,
      why: "Pr. lag: 4d² til attention plus 8d² til MLP. Derfor vokser parameterantallet med kvadratet på bredden."
    }
  ],
  tasks: [
    {
      title: "LayerNorm",
      prompt: "<p>Skriv <code>layer_norm(x, eps=1e-5)</code>: normalisér den <b>sidste akse</b> til middelværdi 0 og varians 1: <code>(x - mean) / sqrt(var + eps)</code> (brug <code>keepdims=True</code>).</p>",
      starter: R`import numpy as np

def layer_norm(x, eps=1e-5):
    pass
`,
      solution: R`import numpy as np

def layer_norm(x, eps=1e-5):
    mu = x.mean(axis=-1, keepdims=True)
    var = x.var(axis=-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps)
`,
      test: R`x = np.random.default_rng(0).normal(5, 3, size=(4, 16))
y = layer_norm(x)
assert y.shape == x.shape
assert np.allclose(y.mean(axis=-1), 0, atol=1e-6) and np.allclose(y.var(axis=-1), 1, atol=1e-3)`,
      hint: "mean og var over axis=-1 med keepdims=True, så de broadcaster tilbage."
    },
    {
      title: "Multi-head attention",
      prompt: "<p>Skriv <code>multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads)</code> (kausal). Projicér, del i hoveder, kør attention pr. hoved (hjælperen <code>attention</code> er givet til 2-D-arrays — løb over hovederne), sæt hovederne sammen igen til (T, d), og gang med <code>Wo</code>.</p>",
      setup: R`import numpy as np
def attention(Q, K, V, causal=False):
    T, d = Q.shape
    scores = Q @ K.T / np.sqrt(d)
    if causal:
        scores = np.where(np.triu(np.ones((T, T)), k=1) == 1, -1e9, scores)
    scores = scores - scores.max(axis=-1, keepdims=True)
    w = np.exp(scores); w = w / w.sum(axis=-1, keepdims=True)
    return w @ V, w`,
      starter: R`def multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads):
    T, d = X.shape
    dh = d // n_heads
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    return X
`,
      solution: R`def multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads):
    T, d = X.shape
    dh = d // n_heads
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    outs = []
    for h in range(n_heads):
        sl = slice(h * dh, (h + 1) * dh)
        o, _ = attention(Q[:, sl], K[:, sl], V[:, sl], causal=True)
        outs.append(o)
    return np.concatenate(outs, axis=1) @ Wo
`,
      test: R`rng = np.random.default_rng(2)
d = 8
X = rng.normal(size=(5, d))
Wq, Wk, Wv, Wo = (rng.normal(size=(d, d)) * 0.5 for _ in range(4))
out = multi_head_attention(X, Wq, Wk, Wv, Wo, 2)
assert out.shape == (5, d), f"form {out.shape}"
one, _ = attention(X @ Wq, X @ Wk, X @ Wv, causal=True)
assert np.allclose(multi_head_attention(X, Wq, Wk, Wv, Wo, 1), one @ Wo), "med 1 hoved skal det være lig almindelig attention og så Wo"
X2 = X.copy(); X2[3:] += 7
assert np.allclose(multi_head_attention(X2, Wq, Wk, Wv, Wo, 4)[:3], multi_head_attention(X, Wq, Wk, Wv, Wo, 4)[:3]), "fremtidige tokens lækkede ind i fortiden"
# hovederne er virkelig adskilte: ændres hoved-2-kolonnerne i Wq, må hoved 1's resultat ikke ændre sig før Wo
Wq2 = Wq.copy(); Wq2[:, 4:] += 3
a = multi_head_attention(X, Wq, Wk, Wv, np.eye(d), 2)[:, :4]
b = multi_head_attention(X, Wq2, Wk, Wv, np.eye(d), 2)[:, :4]
assert np.allclose(a, b), "hoved 1 må kun afhænge af sin egen del af kolonnerne"`,
      hint: "For hoved h brug kolonneudsnittet h*dh:(h+1)*dh af Q, K og V; kald attention på hver; np.concatenate(outs, axis=1) @ Wo."
    },
    {
      title: "Hele blokken",
      prompt: "<p>Skriv <code>transformer_block(x, p, n_heads)</code>, hvor <code>p</code> er en dict med nøglerne <code>Wq Wk Wv Wo W1 b1 W2 b2</code>. Brug de givne <code>layer_norm</code> og <code>multi_head_attention</code>: <code>x = x + MHA(LN(x))</code>, derefter <code>x = x + MLP(LN(x))</code> med en ReLU-MLP.</p>",
      setup: R`import numpy as np
def layer_norm(x, eps=1e-5):
    return (x - x.mean(axis=-1, keepdims=True)) / np.sqrt(x.var(axis=-1, keepdims=True) + eps)
def attention(Q, K, V, causal=False):
    T, d = Q.shape
    scores = Q @ K.T / np.sqrt(d)
    if causal:
        scores = np.where(np.triu(np.ones((T, T)), k=1) == 1, -1e9, scores)
    scores = scores - scores.max(axis=-1, keepdims=True)
    w = np.exp(scores); w = w / w.sum(axis=-1, keepdims=True)
    return w @ V, w
def multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads):
    T, d = X.shape; dh = d // n_heads
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    outs = [attention(Q[:, h*dh:(h+1)*dh], K[:, h*dh:(h+1)*dh], V[:, h*dh:(h+1)*dh], causal=True)[0] for h in range(n_heads)]
    return np.concatenate(outs, axis=1) @ Wo`,
      starter: R`def transformer_block(x, p, n_heads):
    return x
`,
      solution: R`def transformer_block(x, p, n_heads):
    h = layer_norm(x)
    x = x + multi_head_attention(h, p["Wq"], p["Wk"], p["Wv"], p["Wo"], n_heads)
    h = layer_norm(x)
    x = x + np.maximum(h @ p["W1"] + p["b1"], 0) @ p["W2"] + p["b2"]
    return x
`,
      test: R`rng = np.random.default_rng(3)
d, T = 8, 6
p = {k: rng.normal(size=(d, d)) * 0.3 for k in ["Wq", "Wk", "Wv", "Wo"]}
p.update({"W1": rng.normal(size=(d, 4 * d)) * 0.3, "b1": np.zeros(4 * d), "W2": rng.normal(size=(4 * d, d)) * 0.3, "b2": np.zeros(d)})
x = rng.normal(size=(T, d))
y = transformer_block(x, p, 2)
assert y.shape == (T, d)
assert not np.allclose(y, x), "blokken skal ændre sit input"
z = dict(p, Wo=np.zeros((d, d)), W2=np.zeros((4 * d, d)))
assert np.allclose(transformer_block(x, z, 2), x), "når de to outputmatricer er nul, skal residualforbindelserne returnere inputtet uændret"
x2 = x.copy(); x2[4:] += 3
assert np.allclose(transformer_block(x2, p, 2)[:4], y[:4]), "blokken lækker information fra fremtiden"`,
      hint: "Pre-norm-stil: x = x + attn(layer_norm(x)); x = x + mlp(layer_norm(x)). MLP'en er relu(h @ W1 + b1) @ W2 + b2."
    },
    {
      title: "Træningspar og modelstørrelse",
      prompt: "<p>To små, men vigtige hjælpere. (1) <code>make_pairs(tokens, ctx)</code>: lav ud fra en liste af token-id'er inputs <code>X</code> (hvert vindue på <code>ctx</code> tokens) og targets <code>Y</code> (samme vinduer forskudt ét skridt til højre: næste token i hver position). Begge med form <code>(N, ctx)</code>. (2) <code>gpt_param_count(V, d, layers, ctx)</code>: embeddings <code>V*d + ctx*d</code> plus <code>12*d*d</code> pr. lag (4d² attention + 8d² MLP, uden de små biaser og normer). Tjek, at den genskaber «GPT-2 small = 124M».</p>",
      starter: R`import numpy as np

def make_pairs(tokens, ctx):
    pass

def gpt_param_count(V, d, layers, ctx):
    pass
`,
      solution: R`import numpy as np

def make_pairs(tokens, ctx):
    t = np.asarray(tokens)
    N = len(t) - ctx
    X = np.stack([t[i:i + ctx] for i in range(N)])
    Y = np.stack([t[i + 1:i + ctx + 1] for i in range(N)])
    return X, Y

def gpt_param_count(V, d, layers, ctx):
    return V * d + ctx * d + layers * 12 * d * d
`,
      test: R`X, Y = make_pairs(np.arange(10), 4)
assert X.shape == (6, 4) and Y.shape == (6, 4), f"former {X.shape} {Y.shape}"
assert np.array_equal(X[0], [0, 1, 2, 3]) and np.array_equal(Y[0], [1, 2, 3, 4])
assert np.array_equal(X[5], [5, 6, 7, 8]) and np.array_equal(Y[5], [6, 7, 8, 9])
n = gpt_param_count(50257, 768, 12, 1024)
assert n == 124318464, f"fik {n}"
print(f"GPT-2 small er cirka {n/1e6:.0f}M parameters")`,
      hint: "For vindue i: X[i] = tokens[i:i+ctx], Y[i] = tokens[i+1:i+ctx+1]; der er len(tokens) - ctx vinduer."
    }
  ],
  quiz: [
    {
      q: "Hvad giver residualforbindelsen (x + f(x)) dig?",
      options: [
        "Færre parametre",
        "En direkte vej for gradienter, så meget dybe stakke kan trænes",
        "Hurtigere inferens",
        "Kausal maskering"
      ],
      answer: 1,
      why: "Gradienten flyder uændret gennem +, så tidlige lag stadig får et signal selv i et 100-lags netværk."
    },
    {
      q: "Hvor har en transformer de fleste af sine parametre?",
      options: [
        "Kun i embeddings",
        "I attention- og MLP-matricerne i blokkene (ca. 12·d² pr. lag)",
        "I LayerNorm",
        "I softmax"
      ],
      answer: 1,
      why: "Pr. lag: 4d² til attention plus 8d² til MLP. Derfor vokser parameterantallet med kvadratet på bredden."
    }
  ]
});
})();
