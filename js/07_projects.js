// Fem rigtige projekter — ét efter hver enhed. Hvert projekt er en række delmål, der bedømmes automatisk.
// Hjælpekoden bygger på de løsninger, du allerede har skrevet i lektionerne.
(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const lesson = id => window.LESSONS.find(l => l.id === id);
const join = (...p) => p.join("\n");

// =====================================================================================
// PROJEKT 1 — Billedlaboratoriet (NumPy: former, udsnit, broadcasting)
// =====================================================================================
const P1_SCENE = R`import numpy as np
def make_scene(n=32):
    yy, xx = np.mgrid[0:n, 0:n] / (n - 1)
    img = np.zeros((n, n, 3))
    img[..., 0] = 0.15 + 0.25 * xx
    img[..., 1] = 0.35 + 0.25 * yy
    img[..., 2] = 0.55
    img[(yy > 0.15) & (yy < 0.5) & (xx > 0.1) & (xx < 0.45)] = [0.9, 0.15, 0.15]   # rød firkant
    img[(yy - 0.7) ** 2 + (xx - 0.7) ** 2 < 0.04] = [1.0, 0.9, 0.1]                # gul cirkel
    return img
`;
const P1_GRAY = R`def grayscale(rgb):
    return rgb @ np.array([0.299, 0.587, 0.114])
`;
const P1_NORM = R`def normalize01(img):
    lo, hi = img.min(), img.max()
    if hi == lo:
        return np.zeros_like(img)
    return (img - lo) / (hi - lo)
`;
const P1_MIRROR = R`def mirror(img):
    return img[:, ::-1]

def crop_center(img, k):
    h, w = img.shape[:2]
    top, left = (h - k) // 2, (w - k) // 2
    return img[top:top + k, left:left + k]
`;
const P1_EDGES = R`def edges(gray):
    dx = np.abs(gray[:-1, 1:] - gray[:-1, :-1])
    dy = np.abs(gray[1:, :-1] - gray[:-1, :-1])
    return dx + dy
`;

add({
  id: "p1-billedlab", unit: 1, kind: "project", title: "Billedlaboratoriet", minutes: 30,
  cards: [
    R`<say>Velkommen til dit <b>første rigtige projekt</b>! Du bygger et lille billedstudie med kun NumPy — præcis de samme værktøjer (former, udsnit, broadcasting), som en neural netværks-pipeline bruger til at forberede billeder.</say>
<h2>Det her bygger du</h2>
<flow>farvebillede (32, 32, 3){g} => gråtoner{bl} => normalisér{bl} => spejl + beskær{p} => kanter{o} => kontaktark 🖼️{r}</flow>
<p>Efter hvert delmål <b>får du billedet at se</b>, når testen består. Du kan også selv kalde <code>show_image(array, 'titel')</code> for at se, hvad din kode laver — det er den hurtigste måde at fejlfinde på.</p>
<tip>En farve-pixel er tre tal (rød, grøn, blå). Et billede er derfor et array med form <code>(højde, bredde, 3)</code>. Husk: print <code>.shape</code> hele tiden!</tip>`,
    { q: "Hvilken form har et gråtonebillede, der kommer fra et farvebillede med form (32, 32, 3)?", options: ["(32, 32, 3)", "(32, 32)", "(32, 3)", "(3, 32, 32)"], answer: 1, why: "Gråtoner har ét tal pr. pixel i stedet for tre, så kanal-aksen forsvinder: <code>(32, 32)</code>." },
  ],
  tasks: [
    { title: "Gråtoner", prompt: R`<p>Skriv <code>grayscale(rgb)</code>, der laver et farvebillede <code>(H, W, 3)</code> om til gråtoner <code>(H, W)</code>. Øjet er mest følsomt over for grønt, så brug vægtene <code>[0.299, 0.587, 0.114]</code> for rød, grøn og blå. Det kan gøres med <b>ét matrixprodukt</b> — ingen løkker.</p>`,
      setup: P1_SCENE, starter: R`def grayscale(rgb):
    pass
`, solution: P1_GRAY,
      test: R`scene = make_scene()
g = grayscale(scene)
assert g.shape == (32, 32), f"formen skal være (32, 32), men er {g.shape}"
assert np.allclose(grayscale(np.array([[[1., 0., 0.]]])), 0.299), "ren rød skal give 0.299"
assert np.allclose(grayscale(np.ones((2, 2, 3))), 1.0), "hvid skal give 1.0"
show_image(g, "dit billede i gråtoner")`,
      hint: "rgb har form (H, W, 3). (H, W, 3) @ (3,) giver (H, W): matrixproduktet 'æder' den sidste akse." },
    { title: "Normalisér", prompt: R`<p>Skriv <code>normalize01(img)</code>, der skalerer et array, så det mindste tal bliver <b>0</b> og det største <b>1</b>: <code>(img - min) / (max - min)</code>. Pas på et helt ensfarvet billede (max = min): det skal give nuller, ikke en division med nul.</p>`,
      setup: join(P1_SCENE, P1_GRAY), starter: R`def normalize01(img):
    pass
`, solution: P1_NORM,
      test: R`g = grayscale(make_scene())
n = normalize01(g * 0.5 + 0.2)
assert abs(n.min()) < 1e-12 and abs(n.max() - 1) < 1e-12, "mindste skal være 0 og største 1"
assert np.all(normalize01(np.ones((3, 3))) == 0), "et helt ensfarvet billede må ikke give division med nul"
show_image(n, "normaliseret")`,
      hint: "lo, hi = img.min(), img.max(). Hvis hi == lo, returnér np.zeros_like(img). Ellers (img - lo) / (hi - lo)." },
    { title: "Spejl og beskær", prompt: R`<p>Skriv to funktioner. <code>mirror(img)</code> vender billedet <b>vandret</b> (venstre ↔ højre). <code>crop_center(img, k)</code> returnerer den centrale <code>k × k</code>-del. Begge skal virke for både gråtone- og farvebilleder — brug udsnit (slicing), ingen løkker.</p>`,
      setup: join(P1_SCENE, P1_GRAY, P1_NORM), starter: R`def mirror(img):
    pass

def crop_center(img, k):
    pass
`, solution: P1_MIRROR,
      test: R`a = np.arange(36).reshape(6, 6)
assert np.array_equal(mirror(a)[0], [5, 4, 3, 2, 1, 0]), f"mirror gav {mirror(a)[0]}"
assert np.array_equal(crop_center(a, 2), [[14, 15], [20, 21]]), f"crop_center gav {crop_center(a, 2)}"
scene = make_scene()
assert crop_center(scene, 16).shape == (16, 16, 3), "farvebilleder skal beholde deres 3 kanaler"
show_image(crop_center(grayscale(scene), 16), "beskåret")
show_image(mirror(grayscale(scene)), "spejlvendt")`,
      hint: "a[:, ::-1] vender kolonnerne. Til beskæring: top = (h - k) // 2 og left = (w - k) // 2, og så img[top:top+k, left:left+k]." },
    { title: "Kantdetektor", prompt: R`<p>En <b>kant</b> er et sted, hvor lysstyrken ændrer sig brat. Skriv <code>edges(gray)</code>: for et gråtonebillede <code>(H, W)</code> skal du finde forskellen mellem hver pixel og dens <b>nabo til højre</b> (<code>dx</code>) og dens <b>nabo nedenunder</b> (<code>dy</code>), tage absolutværdien af begge og lægge dem sammen. Resultatet har form <code>(H-1, W-1)</code>. Brug kun udsnit.</p>`,
      setup: join(P1_SCENE, P1_GRAY, P1_NORM, P1_MIRROR), starter: R`def edges(gray):
    pass
`, solution: P1_EDGES,
      test: R`bar = np.zeros((8, 8)); bar[:, 4:] = 1
e = edges(bar)
assert e.shape == (7, 7), f"formen skal være (7, 7), men er {e.shape}"
assert np.allclose(e[:, 3], 1), "kanten ligger mellem kolonne 3 og 4"
assert np.allclose(np.delete(e, 3, axis=1), 0), "der må ikke være kanter andre steder"
show_image(edges(grayscale(make_scene())), "dine kanter")`,
      hint: "dx = np.abs(gray[:-1, 1:] - gray[:-1, :-1]) og dy = np.abs(gray[1:, :-1] - gray[:-1, :-1]). Begge får form (H-1, W-1)." },
    { title: "Slutprodukt: kontaktarket", prompt: R`<p>Saml det hele. Skriv <code>contact_sheet(gray)</code>, der returnerer ét stort billede med form <code>(2H, 2W)</code> bygget af fire felter:</p>
<table class="t"><tr><td>øverst til venstre: <b>originalen</b></td><td>øverst til højre: <b>spejlbilledet</b></td></tr><tr><td>nederst til venstre: <b>negativet</b> (<code>1 - billede</code>)</td><td>nederst til højre: <b>kanterne</b>, udfyldt med en række og kolonne nuller (<code>np.pad</code>) og normaliseret</td></tr></table>
<p>Brug <code>np.hstack</code> og <code>np.vstack</code>.</p>`,
      setup: join(P1_SCENE, P1_GRAY, P1_NORM, P1_MIRROR, P1_EDGES), starter: R`def contact_sheet(gray):
    pass
`, solution: R`def contact_sheet(gray):
    e = normalize01(np.pad(edges(gray), ((0, 1), (0, 1))))
    top = np.hstack([gray, mirror(gray)])
    bottom = np.hstack([1 - gray, e])
    return np.vstack([top, bottom])
`,
      test: R`g = grayscale(make_scene())
s = contact_sheet(g)
assert s.shape == (64, 64), f"formen skal være (64, 64), men er {s.shape}"
assert np.allclose(s[:32, :32], g), "øverst til venstre skal være originalen"
assert np.allclose(s[:32, 32:], g[:, ::-1]), "øverst til højre skal være spejlbilledet"
assert np.allclose(s[32:, :32], 1 - g), "nederst til venstre skal være negativet (1 - billede)"
q = s[32:, 32:]
assert q.min() >= 0 and q.max() <= 1 and q.max() > 0.5, "nederst til højre skal være normaliserede kanter"
show_image(s, "dit kontaktark 🎉")`,
      hint: "e = normalize01(np.pad(edges(gray), ((0, 1), (0, 1)))) giver (H, W). Så er det bare hstack af to og to, og til sidst vstack." },
  ],
  quiz: [],
});

// =====================================================================================
// PROJEKT 2 — Forudsig huspriser (lineær regression, standardisering, validering)
// =====================================================================================
const P2_DATA = R`import numpy as np
def make_houses(n=300, seed=0):
    rng = np.random.default_rng(seed)
    area = rng.uniform(40, 220, n)                                  # m²
    rooms = np.clip(np.round(area / 35 + rng.normal(0, 0.7, n)), 1, 8)
    dist = rng.uniform(1, 30, n)                                    # km til centrum
    X = np.c_[area, rooms, dist]
    price = 15 * area + 120 * rooms - 25 * dist + 300 + rng.normal(0, 150, n)   # i 1000 kr
    return X, price

def r2(pred, y):
    return 1 - np.sum((y - pred) ** 2) / np.sum((y - y.mean()) ** 2)

def fit_linear(X, y, lr, steps):
    n, d = X.shape
    w = np.zeros(d); b = 0.0
    for _ in range(steps):
        err = X @ w + b - y
        w -= lr * (2 / n) * (X.T @ err)
        b -= lr * 2 * err.mean()
    return w, b
`;
const P2_SPLIT = R`def split_data(X, y, val_frac, seed):
    rng = np.random.default_rng(seed)
    perm = rng.permutation(len(y))
    n_val = int(round(val_frac * len(y)))
    va, tr = perm[:n_val], perm[n_val:]
    return X[tr], y[tr], X[va], y[va]
`;
const P2_MODEL = R`class HouseModel:
    def fit(self, X, y, lr=0.1, steps=800):
        self.xm, self.xs = X.mean(axis=0), X.std(axis=0)
        self.ym, self.ys = y.mean(), y.std()
        Z = (X - self.xm) / self.xs
        self.w, self.b = fit_linear(Z, (y - self.ym) / self.ys, lr, steps)
        return self

    def predict(self, X):
        Z = (X - self.xm) / self.xs
        return (Z @ self.w + self.b) * self.ys + self.ym
`;
const P2_EVAL = R`def evaluate(model, X, y):
    pred = model.predict(X)
    return {"r2": float(r2(pred, y)), "mae": float(np.mean(np.abs(pred - y)))}

def price_for(model, area, rooms, dist):
    return float(model.predict(np.array([[area, rooms, dist]]))[0])
`;

add({
  id: "p2-huspriser", unit: 2, kind: "project", title: "Forudsig huspriser", minutes: 40,
  cards: [
    R`<say>Dit andet projekt: <b>en maskine, der forudsiger, hvad et hus koster</b>. Du bruger præcis det, du lærte i enhed 2 — lineær regression med gradient descent — men nu på et rigtigt, rodet problem med flere egenskaber i vidt forskellige størrelser.</say>
<h2>Data</h2>
<p><code>make_houses()</code> laver 300 huse med tre egenskaber: <b>areal</b> (m²), <b>antal værelser</b> og <b>afstand til centrum</b> (km). Prisen er i 1000 kr. Kan din model gennemskue mønsteret?</p>
<warn><b>Fælde:</b> areal er omkring 100, værelser omkring 4 og prisen omkring 2000. Kører du gradient descent på de rå tal, <b>eksploderer</b> den — skalaerne er for forskellige. Løsningen er at <b>standardisere</b> (middelværdi 0, std 1) — det skal din model selv klare.</warn>
<flow>data{g} => opdel i træning/validering{bl} => standardisér{p} => gradient descent{p} => evaluér ærligt{o}</flow>`,
    { q: "Hvorfor skal modellen måles på <b>valideringsdata</b> og ikke på træningsdata?", options: ["Valideringsdata er større", "Træningsdata kan være husket udenad; kun nye data viser, om modellen virkelig har lært noget", "Det er hurtigere", "Det er et krav i NumPy"], answer: 1, why: "En model kan se god ud på data, den har trænet på, uden at kunne noget nyt. Validering er den ærlige test." },
  ],
  tasks: [
    { title: "Opdel data", prompt: R`<p>Skriv <code>split_data(X, y, val_frac, seed)</code>, der blander rækkerne med <code>np.random.default_rng(seed).permutation</code> og returnerer <code>(Xtr, ytr, Xva, yva)</code>. De første <code>round(val_frac * n)</code> blandede rækker er validering, resten er træning. Intet hus må være i begge sæt.</p>`,
      setup: P2_DATA, starter: R`def split_data(X, y, val_frac, seed):
    pass
`, solution: P2_SPLIT,
      test: R`X, y = make_houses()
Xtr, ytr, Xva, yva = split_data(X, y, 0.25, 1)
assert len(Xva) == 75 and len(Xtr) == 225, f"størrelser {len(Xtr)}, {len(Xva)}"
assert Xtr.shape[1] == 3 and len(ytr) == 225 and len(yva) == 75
allrows = {tuple(r) for r in np.vstack([Xtr, Xva])}
assert len(allrows) == 300, "huse er gået tabt eller optræder to gange"
# x og y skal følges ad: prisen skal stadig passe til huset
assert np.isclose(ytr[0], y[np.where((X == Xtr[0]).all(axis=1))[0][0]]), "rækkerne i X og y skal passe sammen"`,
      hint: "perm = rng.permutation(len(y)); va = perm[:n_val]; tr = perm[n_val:]; returnér X[tr], y[tr], X[va], y[va]." },
    { title: "HouseModel: standardisér og lær", prompt: R`<p>Færdiggør <code>class HouseModel</code>. <code>fit(X, y)</code> skal: (1) gemme gennemsnit og std for <code>X</code> (pr. kolonne) <b>og</b> for <code>y</code>, (2) standardisere begge, (3) kalde den givne <code>fit_linear(Z, y_std, lr, steps)</code> og gemme <code>self.w</code> og <code>self.b</code>. <code>predict(X)</code> skal standardisere med de <i>gemte</i> tal fra træningen, regne <code>Z @ w + b</code> og så <b>vende standardiseringen af y om</b>, så svaret er i kroner igen.</p>`,
      setup: join(P2_DATA, P2_SPLIT), starter: R`class HouseModel:
    def fit(self, X, y, lr=0.1, steps=800):
        # 1) gem gennemsnit/std for X og y   2) standardisér   3) fit_linear   4) gem w og b
        return self

    def predict(self, X):
        pass
`, solution: P2_MODEL,
      test: R`X, y = make_houses()
Xtr, ytr, Xva, yva = split_data(X, y, 0.25, 1)
model = HouseModel().fit(Xtr, ytr)
pred = model.predict(Xva)
assert pred.shape == yva.shape, f"formen skal være {yva.shape}, men er {pred.shape}"
score = r2(pred, yva)
assert score > 0.9, f"R² på valideringsdata er kun {score:.2f} — standardiserer du både X og y, og vender du y om igen?"
plot(np.sort(np.abs(pred - yva)), "sorterede fejl på valideringshuse (1000 kr)")`,
      hint: "Gem self.xm, self.xs, self.ym, self.ys i fit. I predict: ((X - self.xm) / self.xs) @ self.w + self.b, og så * self.ys + self.ym for at få kroner tilbage." },
    { title: "Evaluér ærligt", prompt: R`<p>Skriv <code>evaluate(model, X, y)</code>, der returnerer en dict med to tal: <code>"r2"</code> (R²-scoren) og <code>"mae"</code> (gennemsnitlig absolut fejl i 1000 kr — hvor meget rammer modellen i gennemsnit forkert?). Skriv også <code>price_for(model, area, rooms, dist)</code>, der returnerer prisen på <b>ét</b> hus som et almindeligt tal.</p>`,
      setup: join(P2_DATA, P2_SPLIT, P2_MODEL), starter: R`def evaluate(model, X, y):
    pass

def price_for(model, area, rooms, dist):
    pass
`, solution: P2_EVAL,
      test: R`X, y = make_houses()
Xtr, ytr, Xva, yva = split_data(X, y, 0.25, 1)
model = HouseModel().fit(Xtr, ytr)
tr, va = evaluate(model, Xtr, ytr), evaluate(model, Xva, yva)
assert set(va) == {"r2", "mae"}, f"nøglerne skal være r2 og mae, men er {set(va)}"
assert va["r2"] > 0.9 and va["mae"] < 250, f"validering: {va}"
print(f"træning:    R² = {tr['r2']:.3f}, fejl ≈ {tr['mae']:.0f} tusind kr")
print(f"validering: R² = {va['r2']:.3f}, fejl ≈ {va['mae']:.0f} tusind kr")
big, small = price_for(model, 180, 5, 5), price_for(model, 60, 2, 5)
assert isinstance(big, float) and big > small, "et større hus skal koste mere"
assert price_for(model, 100, 3, 25) < price_for(model, 100, 3, 3), "længere fra centrum skal være billigere"
print(f"et hus på 180 m² med 5 værelser tæt på centrum: {big:.0f} tusind kr")`,
      hint: "model.predict(X) giver kroner. r2 er givet. MAE = np.mean(np.abs(pred - y)). Til ét hus: model.predict(np.array([[area, rooms, dist]]))[0]." },
    { title: "Hvad betyder mest?", prompt: R`<p>Fordi alle egenskaber er <b>standardiserede</b>, kan vi sammenligne vægtene direkte: den egenskab med størst <code>|w|</code> påvirker prisen mest pr. «normal» ændring. Skriv <code>most_important(model)</code>, der returnerer navnet (<code>"areal"</code>, <code>"værelser"</code> eller <code>"afstand"</code>) på den vigtigste egenskab.</p>`,
      setup: join(P2_DATA, P2_SPLIT, P2_MODEL, P2_EVAL), starter: R`NAMES = ["areal", "værelser", "afstand"]

def most_important(model):
    pass
`, solution: R`NAMES = ["areal", "værelser", "afstand"]

def most_important(model):
    return NAMES[int(np.argmax(np.abs(model.w)))]
`,
      test: R`X, y = make_houses()
Xtr, ytr, Xva, yva = split_data(X, y, 0.25, 1)
model = HouseModel().fit(Xtr, ytr)
print("standardiserede vægte:", dict(zip(NAMES, np.round(model.w, 2))))
assert most_important(model) == "areal", f"fik {most_important(model)!r} — kig på |model.w|"`,
      hint: "np.argmax(np.abs(model.w)) giver indekset på den største vægt i størrelse; slå det op i NAMES." },
  ],
  quiz: [],
});

// =====================================================================================
// PROJEKT 3 — Spiral-udfordringen (MLP + Adam + ærlig evaluering)
// =====================================================================================
const P3_BASE = lesson("optimizers").tasks[2].setup;   // init_params, loss_and_grads, predict, make_spiral, Adam
const P3_TRAIN = R`def train_net(X, y, hidden, lr, steps, seed=0, show=True):
    params = init_params(X.shape[1], hidden, 3, seed)
    opt = Adam(lr=lr)
    losses = []
    for _ in range(steps):
        loss, grads = loss_and_grads(params, X, y)
        opt.step(params, grads)
        losses.append(loss)
    if show:
        plot(losses, "tab under træning")
    return params, losses
`;
const P3_HONEST = R`def honest_accuracy(train_seed, test_seed, hidden=64):
    Xtr, ytr = make_spiral(seed=train_seed)
    Xte, yte = make_spiral(seed=test_seed)
    params, _ = train_net(Xtr, ytr, hidden, 0.02, 600, show=False)
    return float(np.mean(predict(params, Xte) == yte))
`;
const P3_CHOOSE = R`def choose_hidden(candidates, seed=0):
    X, y = make_spiral(seed=seed)
    rng = np.random.default_rng(seed)
    perm = rng.permutation(len(y)); cut = int(0.8 * len(y))
    tr, va = perm[:cut], perm[cut:]
    table = {}
    for h in candidates:
        params, _ = train_net(X[tr], y[tr], h, 0.02, 500, show=False)
        table[h] = float(np.mean(predict(params, X[va]) == y[va]))
    best = max(table, key=table.get)
    plot([table[h] for h in candidates], "validerings-nøjagtighed for hver størrelse")
    return best, table
`;

add({
  id: "p3-spiral", unit: 3, kind: "project", title: "Spiral-udfordringen", minutes: 45,
  cards: [
    R`<say>Tid til at bruge <b>alt</b> fra enhed 3: et rigtigt netværk, Adam-optimeringen, og — vigtigst — en <b>ærlig</b> evaluering. Din opgave er at lære et netværk at skille tre sammenfiltrede spiralarme ad, og så bevise, at det virkelig kan det på data, det aldrig har set.</say>
<h2>Projektets fire delmål</h2>
<ol><li><b>Træn</b> et netværk med Adam og se <b>beslutningsgrænsen</b> vokse frem.</li>
<li><b>Mål ærligt</b>: træn på ét sæt spiraler, test på et andet.</li>
<li><b>Vælg bredde</b> med et valideringssæt (ikke testsættet!).</li>
<li>Byg en <b>forvekslingsmatrix</b>, der viser, hvilke klasser netværket blander sammen.</li></ol>
<p>Hjælpekoden (<code>init_params</code>, <code>loss_and_grads</code>, <code>predict</code>, <code>make_spiral</code>, <code>Adam</code>) er dem, du kender fra lektionerne. I testen ser du grænsen tegnet med <code>show_boundary</code>.</p>
<viz legeplads-spiral/>`,
    { q: "Du prøver 5 forskellige netværksbredder og vælger den med højest nøjagtighed på <b>testsættet</b>. Hvad er problemet?", options: ["Intet — det er sådan, man gør", "Testsættet er blevet brugt til at træffe et valg, så tallet er for optimistisk. Brug et valideringssæt til valget", "5 er for få bredder", "Man må ikke bruge nøjagtighed"], answer: 1, why: "Så snart du vælger ud fra et sæt, er det ikke længere en ren test. Vælg på validering — og rør først testsættet til sidst." },
  ],
  tasks: [
    { title: "Træn netværket", prompt: R`<p>Skriv <code>train_net(X, y, hidden, lr, steps, seed=0, show=True)</code>: initialisér med <code>init_params(2, hidden, 3, seed)</code>, brug <code>Adam(lr=lr)</code>, og kør <code>steps</code> fuld-batch-skridt. Gem tabet i hvert skridt. Hvis <code>show</code> er sand, så plot tabet. Returnér <code>(params, losses)</code>.</p>`,
      setup: P3_BASE, starter: R`def train_net(X, y, hidden, lr, steps, seed=0, show=True):
    pass
`, solution: P3_TRAIN,
      test: R`X, y = make_spiral()
params, losses = train_net(X, y, 64, 0.02, 600)
acc = np.mean(predict(params, X) == y)
assert len(losses) == 600, f"der skal være ét tab pr. skridt, men der er {len(losses)}"
assert losses[-1] < losses[0] / 3, f"tabet faldt kun fra {losses[0]:.2f} til {losses[-1]:.2f}"
assert acc > 0.95, f"nøjagtigheden er kun {acc:.1%}"
show_boundary(X, y, lambda G: predict(params, G), "din beslutningsgrænse")`,
      hint: "params = init_params(X.shape[1], hidden, 3, seed); opt = Adam(lr=lr). I løkken: loss, grads = loss_and_grads(params, X, y); opt.step(params, grads); losses.append(loss)." },
    { title: "Mål ærligt", prompt: R`<p>Skriv <code>honest_accuracy(train_seed, test_seed, hidden=64)</code>: træn på <code>make_spiral(seed=train_seed)</code> (600 skridt, <code>lr=0.02</code>, brug din <code>train_net</code> med <code>show=False</code>) og returnér nøjagtigheden på <code>make_spiral(seed=test_seed)</code> — nye punkter, som netværket aldrig har set.</p>`,
      setup: join(P3_BASE, P3_TRAIN), starter: R`def honest_accuracy(train_seed, test_seed, hidden=64):
    pass
`, solution: P3_HONEST,
      test: R`acc = honest_accuracy(0, 1)
assert isinstance(acc, float), "returnér et almindeligt tal (float)"
assert acc > 0.85, f"nøjagtigheden på nye data er kun {acc:.1%}"
print(f"nøjagtighed på spiraler, netværket aldrig har set: {acc:.1%}")`,
      hint: "Xtr, ytr = make_spiral(seed=train_seed); Xte, yte = make_spiral(seed=test_seed); træn på den første, og mål np.mean(predict(params, Xte) == yte)." },
    { title: "Vælg bredde med validering", prompt: R`<p>Skriv <code>choose_hidden(candidates, seed=0)</code>: lav en spiral med <code>make_spiral(seed=seed)</code>, bland den med <code>np.random.default_rng(seed).permutation</code>, og brug de første 80 % til træning, resten til validering. Træn et netværk for hver bredde i <code>candidates</code> (500 skridt, <code>lr=0.02</code>, <code>show=False</code>), og mål nøjagtigheden på <b>valideringen</b>. Returnér <code>(bedste_bredde, tabel)</code>, hvor tabellen er en dict <code>bredde → nøjagtighed</code>.</p>`,
      setup: join(P3_BASE, P3_TRAIN), starter: R`def choose_hidden(candidates, seed=0):
    pass
`, solution: P3_CHOOSE,
      test: R`best, table = choose_hidden([2, 8, 32])
assert set(table) == {2, 8, 32}, f"tabellen skal have alle bredder, men har {set(table)}"
print({h: f"{a:.1%}" for h, a in table.items()})
assert table[2] < table[32], "2 neuroner kan umuligt skille tre spiralarme ad — tjek din validering"
assert best != 2 and table[best] == max(table.values()), "returnér bredden med højest valideringsnøjagtighed"`,
      hint: "perm = rng.permutation(len(y)); cut = int(0.8*len(y)); tr, va = perm[:cut], perm[cut:]. For hver h: træn på X[tr], y[tr] og mål på X[va], y[va]. best = max(table, key=table.get)." },
    { title: "Forvekslingsmatrix", prompt: R`<p>Nøjagtighed er ét tal, men fortæller ikke, <i>hvilke</i> fejl modellen laver. Skriv <code>confusion(params, X, y, k=3)</code>, der returnerer en <code>k × k</code>-matrix af heltal, hvor <code>M[sand, forudsagt]</code> tæller, hvor mange eksempler med sand klasse <code>sand</code> modellen gætter som <code>forudsagt</code>. Diagonalen er de rigtige gæt.</p>`,
      setup: join(P3_BASE, P3_TRAIN), starter: R`def confusion(params, X, y, k=3):
    pass
`, solution: R`def confusion(params, X, y, k=3):
    pred = predict(params, X)
    M = np.zeros((k, k), dtype=int)
    for t, p in zip(y, pred):
        M[t, p] += 1
    return M
`,
      test: R`X, y = make_spiral(seed=2)
params, _ = train_net(X, y, 64, 0.02, 600, show=False)
M = confusion(params, X, y)
assert M.shape == (3, 3), f"formen skal være (3, 3), men er {M.shape}"
assert M.sum() == len(y), "hvert eksempel skal tælles præcis én gang"
assert np.trace(M) == int(np.sum(predict(params, X) == y)), "diagonalen skal være antallet af rigtige gæt"
assert np.trace(M) / M.sum() > 0.95
print(M)
show_image(M.astype(float), "forvekslingsmatrix (lys diagonal = godt)")`,
      hint: "Løb gennem zip(y, pred) og læg 1 til M[t, p]. Numpy-tricket: np.add.at(M, (y, pred), 1)." },
  ],
  quiz: [],
});

// =====================================================================================
// PROJEKT 4 — Din autograd-motor lærer måner (micrograd)
// =====================================================================================
const P4_BASE = join(lesson("micro-nn").tasks[1].setup, R`
def make_moons(n=40, seed=0):
    rng = random.Random(seed)
    xs, ys = [], []
    for i in range(n):
        t = rng.uniform(0, math.pi)
        if i % 2 == 0:
            x, y, c = math.cos(t), math.sin(t), 1.0
        else:
            x, y, c = 1 - math.cos(t), 0.5 - math.sin(t), -1.0
        xs.append([x + rng.gauss(0, 0.08), y + rng.gauss(0, 0.08)])
        ys.append(c)
    return xs, ys
`);
const P4_LOSS = R`def hinge_loss(model, xs, ys, alpha=1e-4):
    scores = [model(x) for x in xs]
    losses = [(1 - y * s).relu() for y, s in zip(ys, scores)]
    data_loss = sum(losses, Value(0.0)) * (1.0 / len(losses))
    reg = alpha * sum((p * p for p in model.parameters()), Value(0.0))
    acc = sum((s.data > 0) == (y > 0) for y, s in zip(ys, scores)) / len(ys)
    return data_loss + reg, acc
`;
const P4_TRAIN = R`def train_moons(model, xs, ys, steps):
    losses = []
    for k in range(steps):
        loss, acc = hinge_loss(model, xs, ys)
        for p in model.parameters():
            p.grad = 0.0
        loss.backward()
        lr = 0.5 - 0.45 * k / steps
        for p in model.parameters():
            p.data -= lr * p.grad
        losses.append(loss.data)
    plot(losses, "tab under træning")
    return losses
`;

add({
  id: "p4-maaner", unit: 4, kind: "project", title: "Din motor lærer måner", minutes: 40,
  cards: [
    R`<say>Nu bruger du den autograd-motor, <b>du selv byggede</b>, til et rigtigt klassifikationsproblem: to sammenflettede <b>måner</b>, som ingen lige streg kan skille ad. Ingen NumPy, ingen PyTorch — kun din egen <code>Value</code>-klasse og din egen <code>MLP</code>.</say>
<flow>punkt (x, y){g} => MLP af Value-objekter{bl} => score s{p} => hinge-tab{o} => loss.backward(){r} => p.data -= lr·p.grad{g}</flow>
<h2>Hinge-tab (SVM-tab)</h2>
<p>Etiketterne er <b>+1</b> og <b>−1</b>, og modellen giver en score <code>s</code> mellem −1 og 1. Tabet for ét punkt er <code>max(0, 1 − y·s)</code>: er modellen sikker og rigtig (<code>y·s ≥ 1</code>), koster det <b>0</b>; er den forkert, vokser straffen lineært. Dertil lægger vi en lille <b>L2-straf</b> <code>α·Σp²</code> mod overfitting — og alt sammen bygget af <code>Value</code>-operationer, så <code>.backward()</code> klarer resten.</p>
<tip>Pure Python er langsommere end NumPy — vi holder netværket lille (<code>MLP(2, [8, 8, 1])</code>) og data på 40 punkter, så det tager få sekunder i browseren.</tip>`,
    { q: "Modellen giver score s = 0,4, og sandheden er y = +1. Hvad er hinge-tabet <code>max(0, 1 − y·s)</code>?", options: ["0", "0,4", "0,6", "1,4"], answer: 2, why: "1 − 1·0,4 = 0,6. Rigtigt fortegn, men ikke selvsikker nok (y·s < 1), så der er stadig et lille tab." },
  ],
  tasks: [
    { title: "Hinge-tab som en Value", prompt: R`<p>Skriv <code>hinge_loss(model, xs, ys, alpha=1e-4)</code>, der returnerer <code>(loss, acc)</code>. <code>loss</code> er en <b><code>Value</code></b> (så du kan kalde <code>.backward()</code> på den): gennemsnittet af <code>(1 - y*s).relu()</code> over alle punkter plus <code>alpha * sum(p*p for p in model.parameters())</code>. <code>acc</code> er et almindeligt tal: andelen af punkter, hvor <code>s.data &gt; 0</code> passer med fortegnet på <code>y</code>.</p>`,
      setup: P4_BASE, starter: R`def hinge_loss(model, xs, ys, alpha=1e-4):
    pass
`, solution: P4_LOSS,
      test: R`random.seed(1)
xs, ys = make_moons(20)
model = MLP(2, [4, 1])
loss, acc = hinge_loss(model, xs, ys)
assert isinstance(loss, Value), "loss skal være en Value, ikke et almindeligt tal"
assert 0.0 <= acc <= 1.0
assert loss.data > 0.3, f"et tilfældigt netværk skal have et tab på ca. 1, men tabet er {loss.data:.3f}"
for p in model.parameters(): p.grad = 0.0
loss.backward()
assert any(p.grad != 0 for p in model.parameters()), "ingen gradienter flød — har du brugt Value-operationer hele vejen?"`,
      hint: "scores = [model(x) for x in xs]; (1 - y * s).relu() er tabet for ét punkt. sum(liste, Value(0.0)) giver en Value. Husk at gange summen med 1/n." },
    { title: "Træningsløkken", prompt: R`<p>Skriv <code>train_moons(model, xs, ys, steps)</code>: i hvert skridt (1) beregn tab med <code>hinge_loss</code>, (2) nulstil alle gradienter, (3) <code>loss.backward()</code>, (4) opdatér <code>p.data -= lr * p.grad</code> med en <b>aftagende læringsrate</b> <code>lr = 0.5 - 0.45 * k / steps</code> (k er skridtnummeret). Gem hvert tab (som et tal, <code>loss.data</code>), plot dem og returnér listen.</p>`,
      setup: join(P4_BASE, P4_LOSS), starter: R`def train_moons(model, xs, ys, steps):
    losses = []
    return losses
`, solution: P4_TRAIN,
      test: R`random.seed(1)
xs, ys = make_moons(40)
model = MLP(2, [8, 8, 1])
losses = train_moons(model, xs, ys, 60)
loss, acc = hinge_loss(model, xs, ys)
assert len(losses) == 60, f"der skal være 60 tab, men der er {len(losses)}"
assert losses[-1] < losses[0] * 0.6, f"tabet faldt kun fra {losses[0]:.3f} til {losses[-1]:.3f}"
assert acc >= 0.9, f"nøjagtigheden er kun {acc:.0%} — husk at nulstille gradienterne før backward()"
print(f"nøjagtighed på de 40 punkter: {acc:.0%}")`,
      hint: "for k in range(steps): loss, acc = hinge_loss(...); for p in model.parameters(): p.grad = 0.0; loss.backward(); lr = 0.5 - 0.45*k/steps; for p in model.parameters(): p.data -= lr * p.grad; losses.append(loss.data)." },
    { title: "Se grænsen", prompt: R`<p>Skriv <code>predict_labels(model, points)</code>: <code>points</code> er et NumPy-array med form <code>(m, 2)</code>. Returnér et heltals-array med form <code>(m,)</code> med <b>1</b>, hvor modellens score er positiv, ellers <b>0</b>. Så kan <code>show_boundary</code> tegne din motors beslutningsgrænse — lavet af små <code>Value</code>-objekter!</p>`,
      setup: join(P4_BASE, P4_LOSS, P4_TRAIN), starter: R`def predict_labels(model, points):
    pass
`, solution: R`def predict_labels(model, points):
    return np.array([1 if model([float(a), float(b)]).data > 0 else 0 for a, b in points])
`,
      test: R`import numpy as np
random.seed(1)
xs, ys = make_moons(40)
model = MLP(2, [8, 8, 1])
train_moons(model, xs, ys, 60)
labels = predict_labels(model, np.array([[0.0, 1.0], [1.0, -0.5], [0.5, 0.2]]))
assert labels.shape == (3,), f"formen skal være (3,), men er {labels.shape}"
assert set(labels.tolist()) <= {0, 1}, "kun 0 og 1 er tilladt"
X = np.array(xs); y = np.array([1 if v > 0 else 0 for v in ys])
assert np.mean(predict_labels(model, X) == y) >= 0.9, "modellen burde klare de fleste træningspunkter"
show_boundary(X, y, lambda G: predict_labels(model, G), "grænsen fra din egen autograd-motor", n=24)`,
      hint: "model([a, b]) giver en Value. Brug .data > 0 til at afgøre klassen, og saml i np.array([...])." },
  ],
  quiz: [],
});

// =====================================================================================
// PROJEKT 5 — Den danske navnegenerator (bigram-sprogmodel)
// =====================================================================================
const P5_NAMES = R`NAMES = """peter jens lars søren mads anders thomas michael jesper henrik morten martin rasmus kasper mikkel jakob nikolaj simon frederik emil oliver william noah lucas victor oscar malthe magnus alexander sebastian christian kristian andreas daniel johan jonas mathias niels ole poul per bent finn hans knud kurt leif flemming claus carsten bjarne allan erik jørgen svend torben ulrik viggo steen rune gustav villads valdemar alfred august karl anton elias tobias benjamin patrick dennis kenneth brian jacob nicolai philip marcus christoffer bo tom jan ib tue ask storm hjalmar sigurd balder mogens preben lasse""".split()
import numpy as np
`;
const P5_BUILD = R`def build_model(names, k=0.05):
    chars = sorted(set("." + "".join(names)))
    stoi = {c: i for i, c in enumerate(chars)}
    counts = np.zeros((len(chars), len(chars)))
    for name in names:
        s = "." + name + "."
        for a, b in zip(s[:-1], s[1:]):
            counts[stoi[a], stoi[b]] += 1
    P = (counts + k) / (counts + k).sum(axis=1, keepdims=True)
    return P, stoi, chars
`;
const P5_NLL = R`def avg_nll(names, P, stoi):
    total, n = 0.0, 0
    for name in names:
        s = "." + name + "."
        for a, b in zip(s[:-1], s[1:]):
            total += -np.log(P[stoi[a], stoi[b]])
            n += 1
    return total / n
`;
const P5_GEN = R`def generate_name(P, itos, rng, max_len=12):
    out, i = "", 0
    for _ in range(max_len):
        i = int(rng.choice(len(itos), p=P[i]))
        if itos[i] == ".":
            break
        out += itos[i]
    return out
`;
const P5_NEW = R`def new_names(P, itos, names, n, seed=0):
    rng = np.random.default_rng(seed)
    found = []
    for _ in range(5000):
        name = generate_name(P, itos, rng)
        if 3 <= len(name) <= 8 and name not in names and name not in found:
            found.append(name)
            if len(found) == n:
                break
    return found
`;

add({
  id: "p5-navne", unit: 5, kind: "project", title: "Den danske navnegenerator", minutes: 45,
  cards: [
    R`<say>Kan en maskine <b>opfinde</b> danske drengenavne, den aldrig har set? Ja — med den bigram-sprogmodel fra enhed 5! Du fodrer den med ca. 90 rigtige navne og beder den skrive nye, der <i>lyder</i> danske.</say>
<h2>Sådan virker det</h2>
<p>Hvert navn får et <b>start-/slut-tegn</b> «.»: <code>.peter.</code>. Modellen tæller, hvor ofte hvert tegn følger efter hvert andet — og slutter med «.», når navnet er færdigt.</p>
<flow>«.» → p{g} => p → e{bl} => e → t{bl} => t → e{bl} => e → r{bl} => r → «.»{o}</flow>
<p>Prøv selv bigram-tælleren her (skriv navne adskilt af mellemrum — men sig «tak» til den simple model: den kan kun se ét tegn tilbage!):</p>
<viz bigram/>
<tip>Dine delmål: <b>byg</b> modellen, <b>mål</b> hvor god den er, <b>generér</b> navne, find <b>nye</b> navne (ikke i listen), og <b>tun</b> udglatningen ærligt på data, den ikke har trænet på.</tip>`,
    { q: "Modellen har set ca. 90 navne. Hvorfor kan den stadig skrive navne, der ikke er i listen?", options: ["Den slår dem op på internettet", "Den sætter tegn sammen efter sandsynlighederne for, hvilket tegn der følger hvilket — og nye kombinationer opstår helt af sig selv", "Den kopierer et tilfældigt navn", "Det kan den ikke"], answer: 1, why: "Den kopierer ikke navne, men lærer mønstre (fx «e» følges ofte af «r»). Når den trækker tegn efter mønstrene, opstår der nye kombinationer — nogle lyder rigtige, andre er sjove volapyk." },
  ],
  tasks: [
    { title: "Byg modellen", prompt: R`<p>Skriv <code>build_model(names, k=0.05)</code>, der returnerer <code>(P, stoi, itos)</code>. Sæt «.» foran og bagved hvert navn, lav ordforrådet som den <b>sorterede</b> liste af alle tegn (inkl. «.», som derfor får indeks 0), tæl par i en matrix, læg <code>k</code> til alle felter (udglatning) og normalisér hver række til sandsynligheder. <code>itos</code> er listen af tegn, <code>stoi</code> er opslag den anden vej.</p>`,
      setup: P5_NAMES, starter: R`def build_model(names, k=0.05):
    pass
`, solution: P5_BUILD,
      test: R`from collections import Counter
P, stoi, itos = build_model(NAMES)
V = len(itos)
assert P.shape == (V, V) and itos[0] == ".", f"former/indeks: {P.shape}, itos[0]={itos[0]!r}"
assert np.allclose(P.sum(axis=1), 1), "hver række skal summe til 1"
first = Counter(n[0] for n in NAMES).most_common(1)[0][0]
assert P[stoi["."], stoi[first]] == P[stoi["."]].max(), "det mest almindelige begyndelsesbogstav skal være det mest sandsynlige efter «.»"
assert P[stoi["."], stoi["x"] if "x" in stoi else 0] <= P[stoi["."], stoi[first]]
print(f"{len(NAMES)} navne, {V} forskellige tegn; mest almindelige første bogstav: {first!r}")`,
      hint: "chars = sorted(set('.' + ''.join(names))). For hvert navn s = '.' + navn + '.'; for a, b in zip(s[:-1], s[1:]): counts[stoi[a], stoi[b]] += 1." },
    { title: "Mål modellen", prompt: R`<p>Skriv <code>avg_nll(names, P, stoi)</code>: det gennemsnitlige <b>negative log-likelihood</b> pr. tegn-par over alle navne (med «.» først og sidst). Det er modellens «overraskelse» — jo lavere, jo bedre den forklarer navnene. Gætter modellen helt tilfældigt blandt V tegn, er det <code>log(V)</code>.</p>`,
      setup: join(P5_NAMES, P5_BUILD), starter: R`def avg_nll(names, P, stoi):
    pass
`, solution: P5_NLL,
      test: R`stoi = {".": 0, "a": 1, "b": 2}
assert abs(avg_nll(["ab"], np.full((3, 3), 1 / 3), stoi) - np.log(3)) < 1e-9, "med ens sandsynligheder skal NLL være log(3)"
P, stoi, itos = build_model(NAMES)
nll = avg_nll(NAMES, P, stoi)
assert nll < np.log(len(itos)), f"modellen skal være bedre end tilfældig gætning: {nll:.2f} vs {np.log(len(itos)):.2f}"
print(f"NLL = {nll:.3f}  →  perplexitet ≈ {np.exp(nll):.1f} (tilfældig ville give {len(itos)})")`,
      hint: "Løb gennem alle par i '.' + navn + '.', læg -np.log(P[stoi[a], stoi[b]]) til, og divider med antal par." },
    { title: "Skriv et navn", prompt: R`<p>Skriv <code>generate_name(P, itos, rng, max_len=12)</code>: start i tegn 0 («.»), træk gentagne gange næste tegn med <code>rng.choice(len(itos), p=P[i])</code> og stop, når du trækker «.» (eller efter <code>max_len</code> tegn). Returnér navnet <b>uden</b> «.».</p>`,
      setup: join(P5_NAMES, P5_BUILD), starter: R`def generate_name(P, itos, rng, max_len=12):
    pass
`, solution: P5_GEN,
      test: R`P, stoi, itos = build_model(NAMES)
a = generate_name(P, itos, np.random.default_rng(3))
b = generate_name(P, itos, np.random.default_rng(3))
assert a == b, "samme seed skal give samme navn"
for s in range(40):
    nm = generate_name(P, itos, np.random.default_rng(s))
    assert isinstance(nm, str) and "." not in nm and len(nm) <= 12, f"ugyldigt navn: {nm!r}"
print("ti navne:", ", ".join(generate_name(P, itos, np.random.default_rng(s)) for s in range(10)))`,
      hint: "i = 0 (start). Gentag: i = int(rng.choice(len(itos), p=P[i])); hvis itos[i] == '.', så break; ellers tilføj itos[i] til strengen." },
    { title: "Opfind NYE navne", prompt: R`<p>Skriv <code>new_names(P, itos, names, n, seed=0)</code>: brug <code>generate_name</code> (givet) og returnér en liste med <code>n</code> <b>forskellige</b> navne, der er mellem 3 og 8 bogstaver lange og <b>ikke findes i <code>names</code></b>. Giv op efter 5000 forsøg.</p>`,
      setup: join(P5_NAMES, P5_BUILD, P5_GEN), starter: R`def new_names(P, itos, names, n, seed=0):
    pass
`, solution: P5_NEW,
      test: R`P, stoi, itos = build_model(NAMES)
out = new_names(P, itos, NAMES, 10)
assert len(out) == 10, f"jeg bad om 10 navne, men fik {len(out)}"
assert len(set(out)) == 10, "navnene skal være forskellige"
assert not set(out) & set(NAMES), "et af navnene findes allerede i træningslisten"
assert all(3 <= len(n) <= 8 for n in out), "navnene skal være mellem 3 og 8 bogstaver"
print("🎉 Opfundne navne (en bigram ser kun ét tegn tilbage — forvent sjove resultater!):", ", ".join(n.capitalize() for n in out))`,
      hint: "Løkke op til 5000 gange: name = generate_name(...); acceptér, hvis 3 <= len <= 8, den ikke er i names, og ikke allerede i found. Stop, når found har n navne." },
    { title: "Tun udglatningen ærligt", prompt: R`<p>Hvor meget udglatning <code>k</code> er bedst? Skriv <code>best_smoothing(train, val, ks)</code>: for hvert <code>k</code> bygges en model på <code>train</code> og scores med <code>avg_nll</code> på <code>val</code> (<b>ikke</b> på træningsnavnene!). Spring valideringsnavne over, som indeholder tegn, modellen aldrig har set (de ville give en KeyError). Plot scoren for hvert k og returnér det <code>k</code> med lavest valideringstab.</p>`,
      setup: join(P5_NAMES, P5_BUILD, P5_NLL), starter: R`def best_smoothing(train, val, ks):
    pass
`, solution: R`def best_smoothing(train, val, ks):
    scores = []
    for k in ks:
        P, stoi, itos = build_model(train, k)
        ok = [nm for nm in val if all(c in stoi for c in nm)]
        scores.append(avg_nll(ok, P, stoi))
    plot(scores, "valideringstab for hver udglatning k")
    return ks[int(np.argmin(scores))]
`,
      test: R`rng = np.random.default_rng(0)
perm = rng.permutation(len(NAMES))
val = [NAMES[i] for i in perm[:20]]; train = [NAMES[i] for i in perm[20:]]
ks = [0.01, 0.1, 0.5, 2, 10]
best = best_smoothing(train, val, ks)
assert best in ks, f"returnér et af tallene i ks, ikke {best!r}"
ref = []
for k in ks:
    P, stoi, itos = build_model(train, k)
    ref.append(avg_nll([nm for nm in val if all(c in stoi for c in nm)], P, stoi))
assert best == ks[int(np.argmin(ref))], f"det bedste k er {ks[int(np.argmin(ref))]}, ikke {best}"
assert best != 10, "k=10 udglatter alt til ensformig støj"
print("valideringstab:", dict(zip(ks, np.round(ref, 3))), "→ bedste k =", best)`,
      hint: "Beregn en score pr. k i en liste, og returnér ks[np.argmin(scores)]. Filtrér val med: [nm for nm in val if all(c in stoi for c in nm)]." },
  ],
  quiz: [],
});
})();
