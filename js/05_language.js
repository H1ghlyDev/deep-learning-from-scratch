(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);
const PART = "Part 5 · Language models and transformers";

add({
  id: "bigram", part: PART, title: "A language model from counting", minutes: 40,
  theory: R`
<p>A <b>language model</b> predicts the next piece of text. ChatGPT, Claude and the rest are language models with a huge neural network inside. The simplest possible one needs no neural network at all, only counting: <b>how often does each character follow each other character?</b></p>
<p>Steps: (1) make a <b>vocabulary</b>, a number for each distinct character; (2) build a V×V table <code>counts[i, j]</code> = how many times character j followed character i; (3) turn each row into probabilities (divide by the row sum).</p>
<p>Problem: a pair never seen in training would get probability 0, and <code>log(0)</code> is minus infinity. <b>Smoothing</b> fixes it: pretend every pair was seen <code>k</code> extra times (<code>counts + k</code>).</p>
<p>We measure a language model by the <b>average negative log-likelihood</b> (NLL) it assigns to real text — the same cross-entropy as before. Its exponential is <b>perplexity</b>: roughly "how many equally-likely options the model is torn between at each step". A perfect model has perplexity 1; guessing among V symbols gives V.</p>
<div class="callout idea">This is the same <i>count the pattern frequencies</i> idea behind n-gram language models — and it is a real, useful ingredient inside modern systems. Neural networks learn to generalise far beyond what counting can.</div>`,
  tasks: [
    { title: "Vocabulary", prompt: R`<p>Write <code>build_vocab(text)</code> returning <code>(stoi, itos)</code>: <code>itos</code> is the sorted list of distinct characters, <code>stoi</code> the dict mapping each character to its index.</p>`,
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
      hint: "sorted(set(text)) gives the distinct characters in order." },
    { title: "Count the pairs", prompt: R`<p>Write <code>bigram_counts(text, stoi)</code> returning a <code>V × V</code> array (floats) where <code>counts[i, j]</code> is how many times character <code>j</code> immediately follows character <code>i</code>.</p>`,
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
# pairs: ab bc ca ab bc ca ab bb -> ab3 bc2 ca2 bb1
want = np.array([[0, 3, 0], [0, 1, 2], [2, 0, 0]], dtype=float)
assert np.array_equal(c, want), f"got\n{c}\nwant\n{want}"`,
      hint: "for a, b in zip(text[:-1], text[1:]): counts[stoi[a], stoi[b]] += 1" },
    { title: "Probabilities with smoothing", prompt: R`<p>Write <code>bigram_probs(counts, k=1.0)</code>: add <code>k</code> to every count, then divide each row by its sum, so each row is a probability distribution over the next character.</p>`,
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
assert np.allclose(P.sum(axis=1), 1), "rows must sum to 1"
assert np.allclose(P, [[1/5, 4/5], [2/4, 2/4]]), f"got {P}"
assert np.all(bigram_probs(counts, 0.0)[1] == [0.5, 0.5])`,
      hint: "(counts + k) / (counts + k).sum(axis=1, keepdims=True)" },
    { title: "Score text: loss and perplexity", prompt: R`<p>Write <code>avg_nll(text, P, stoi)</code> — the mean of <code>-log P[i, j]</code> over every consecutive pair in <code>text</code> — and <code>perplexity(...)</code> = <code>exp(avg_nll)</code>.</p>`,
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
assert abs(avg_nll("abaa", P, stoi) - want) < 1e-9, f"nll {avg_nll('abaa', P, stoi)} vs {want}"
assert abs(perplexity("abaa", P, stoi) - np.exp(want)) < 1e-9
uniform = np.full((2, 2), 0.5)
assert abs(perplexity("abba", uniform, stoi) - 2.0) < 1e-9, "a model guessing between 2 options has perplexity 2"`,
      hint: "Loop over zip(text[:-1], text[1:]) and collect -np.log(P[stoi[a], stoi[b]])." },
  ],
  quiz: [
    { q: "A model assigns every next character equal probability among 50 characters. Its perplexity is…", options: ["1", "50", "log(50)", "0.02"], answer: 1, why: "Perplexity = number of equally likely choices. exp(log 50) = 50." },
    { q: "Why add smoothing (counts + k)?", options: ["Make the model faster", "Avoid zero probabilities, which would make the loss infinite for unseen pairs", "Make rows sum to 1", "Remove noise"], answer: 1, why: "-log(0) = ∞. One unseen pair in the test text would ruin the whole score." },
  ],
});

add({
  id: "sampling", part: PART, title: "Generating text: sampling and temperature", minutes: 30,
  theory: R`
<p>A model that outputs probabilities can also <b>generate</b>: sample the next character from them, append it, and repeat. That loop is how every chatbot writes — token by token.</p>
<p>You control creativity with <b>temperature</b>: divide the logits by T before softmax.</p>
<ul>
<li>T → 0: always the single most likely choice (safe, repetitive).</li>
<li>T = 1: sample from the model's own beliefs.</li>
<li>T &gt; 1: flatter, more random, eventually nonsense.</li>
</ul>
<p><b>Top-k</b> sampling keeps only the k most likely options and renormalises, cutting off the long tail of silly choices.</p>
<p>To sample from probabilities <code>p</code> with the generator <code>rng</code>: draw <code>u = rng.random()</code> and pick the first index where the running total <code>cumsum(p)</code> exceeds <code>u</code>.</p>`,
  tasks: [
    { title: "Temperature", prompt: R`<p>Write <code>apply_temperature(logits, T)</code>: a stable softmax of <code>logits / T</code> for a 1-D logits vector.</p>`,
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
assert apply_temperature(l, 0.05)[2] > 0.999, "tiny T should concentrate on the best option"
assert apply_temperature(l, 100.0).max() - apply_temperature(l, 100.0).min() < 0.02, "huge T should be nearly uniform"`,
      hint: "Divide first, then do the usual stable softmax (subtract max)." },
    { title: "Sample from probabilities", prompt: R`<p>Write <code>sample(p, rng)</code> returning an index chosen with probability <code>p[i]</code> using a single <code>rng.random()</code> and <code>np.cumsum</code> (don't call <code>rng.choice</code>).</p>`,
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
assert set(draws.tolist()) <= {0, 1}, "index 2 has probability 0 and must never appear"
assert abs(np.mean(draws == 1) - 0.8) < 0.03, f"index 1 should appear ~80% of the time, got {np.mean(draws == 1):.2f}"`,
      hint: "u = rng.random(); the answer is the first index where cumsum(p) > u: np.searchsorted(np.cumsum(p), u, side='right')." },
    { title: "Top-k", prompt: R`<p>Write <code>top_k(p, k)</code>: keep only the k largest probabilities, set the others to 0, and renormalise to sum to 1.</p>`,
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
assert np.allclose(top_k(p, 2), [0.625, 0.375, 0.0, 0.0]), f"got {top_k(p, 2)}"
assert np.allclose(top_k(p, 4), p)`,
      hint: "np.argsort(p)[-k:] gives the indices of the k largest." },
    { title: "Generate!", prompt: R`<p>Write <code>generate(P, stoi, itos, start, n, rng)</code>: start from the string <code>start</code> (one character), repeatedly sample the next character from row <code>P[stoi[last]]</code> (use the provided <code>sample</code>), and return the string of length <code>n + 1</code>.</p>`,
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
P = np.array([[0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]])   # a->b->c->a: deterministic cycle
s = generate(P, stoi, itos, "a", 7, np.random.default_rng(0))
assert s == "abcabcab", f"got {s!r}"
print(generate(np.full((3, 3), 1/3), stoi, itos, "c", 20, np.random.default_rng(1)))`,
      hint: "Loop n times: look up the row for the last character, sample an index, append itos[index]." },
  ],
  quiz: [
    { q: "You want more adventurous, varied text. Which change helps?", options: ["Lower temperature", "Higher temperature", "Smaller vocabulary", "Greedy decoding"], answer: 1, why: "Higher T flattens the distribution so lower-probability words get picked more often (up to a point where it turns to nonsense)." },
    { q: "Why use top-k?", options: ["Speed", "It cuts off the unlikely long tail of options that cause bizarre words", "It increases temperature", "It makes the model smaller"], answer: 1, why: "Even at T = 1 the tail has lots of small probabilities that add up; sampling from them occasionally derails the text." },
  ],
});

add({
  id: "attention", part: PART, title: "Attention: the idea behind transformers", minutes: 50,
  theory: R`
<p>Counting pairs only sees the previous character. A modern language model lets each position <b>look back at every earlier position and decide which ones matter</b>. That mechanism is <b>attention</b>.</p>
<p>Each token (position) produces three vectors from its embedding <code>x</code>:</p>
<ul><li><b>Query</b> <code>q = x @ Wq</code>: "what am I looking for?"</li>
<li><b>Key</b> <code>k = x @ Wk</code>: "what do I contain?"</li>
<li><b>Value</b> <code>v = x @ Wv</code>: "what do I hand over if you pick me?"</li></ul>
<p>Match scores are dot products between queries and keys, scaled, softmaxed into weights, and used to average the values:</p>
<pre><code>scores  = Q @ K.T / sqrt(d)      # (T, T): how much position i likes position j
weights = softmax(scores, axis=-1)   # each row sums to 1
out     = weights @ V            # (T, d): a weighted mix of the values
</code></pre>
<p>Dividing by <code>sqrt(d)</code> stops the dot products growing with dimension, which would make the softmax too sharp.</p>
<p><b>Causal mask:</b> when generating, a token must not see the future. Before the softmax set <code>scores[i, j] = -1e9</code> for every <code>j &gt; i</code> (above the diagonal); the softmax then gives those positions weight ≈ 0. <code>np.triu(np.ones((T, T)), k=1)</code> builds that upper triangle.</p>
<p>Attention has no sense of order by itself — shuffle the tokens and the same pairs match. So we add <b>positional information</b> to the embeddings, e.g. the sinusoidal encoding from the original Transformer paper.</p>`,
  tasks: [
    { title: "Scaled dot-product attention", prompt: R`<p>Write <code>attention(Q, K, V, causal=False)</code> for 2-D arrays of shape <code>(T, d)</code>. Return <code>(out, weights)</code>. When <code>causal=True</code>, mask future positions with -1e9 before the softmax. Use a stable row-wise softmax.</p>`,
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
assert np.allclose(w.sum(axis=1), 1), "attention weights of each query must sum to 1"
outc, wc = attention(Q, K, V, causal=True)
assert np.allclose(np.triu(wc, k=1), 0, atol=1e-6), "causal weights above the diagonal must be 0"
assert np.allclose(wc[0], [1, 0, 0, 0, 0]), "the first token can only see itself"
V2 = V.copy(); V2[-1] += 100.0
outc2, _ = attention(Q, K, V2, causal=True)
assert np.allclose(outc[:-1], outc2[:-1]), "changing the LAST token must not change earlier outputs when causal"
big = np.eye(3) * 30
o, _ = attention(big, big, np.array([[1., 0.], [0., 1.], [1., 1.]]))
assert np.allclose(o, [[1, 0], [0, 1], [1, 1]], atol=1e-3), "with very sharp matching each token should fetch its own value"`,
      hint: "scores = Q @ K.T / sqrt(d). For the mask use np.where(np.triu(np.ones((T,T)), k=1) == 1, -1e9, scores). Then softmax over the last axis and w @ V." },
    { title: "Self-attention with learned projections", prompt: R`<p>Write <code>self_attention(X, Wq, Wk, Wv, causal=True)</code>: compute <code>Q = X @ Wq</code> etc. and call the provided <code>attention</code>. Return just the output.</p>`,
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
assert out.shape == (6, 4), f"shape {out.shape}"
X2 = X.copy(); X2[4:] += 5
assert np.allclose(self_attention(X2, Wq, Wk, Wv)[:4], out[:4]), "tokens 0-3 must not see tokens 4-5"`,
      hint: "Three matrix multiplies, then one call to attention(...)." },
    { title: "Positional encoding", prompt: R`<p>Write <code>positional_encoding(T, d)</code> (d even) returning a <code>(T, d)</code> array: <code>PE[pos, 2i] = sin(pos / 10000^(2i/d))</code> and <code>PE[pos, 2i+1] = cos(pos / 10000^(2i/d))</code>.</p>`,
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
assert np.allclose(pe[0], [0, 1, 0, 1, 0, 1, 0, 1]), f"position 0 should be [0,1,0,1,...], got {pe[0]}"
assert abs(pe[1, 0] - np.sin(1.0)) < 1e-9 and abs(pe[1, 1] - np.cos(1.0)) < 1e-9
assert abs(pe[3, 2] - np.sin(3 / 10000 ** (2 / 8))) < 1e-9`,
      hint: "angle = pos / 10000**(2*i/d) with pos as a column and i as a row; put sin in the even columns (0::2) and cos in the odd ones (1::2)." },
  ],
  quiz: [
    { q: "Why divide the scores by sqrt(d)?", options: ["Make it faster", "Dot products grow with dimension, which would make the softmax almost one-hot", "To normalise the values", "It is optional decoration"], answer: 1, why: "Large scores saturate the softmax and shrink the gradients. Scaling keeps them in a trainable range." },
    { q: "What does the causal mask achieve?", options: ["Fewer parameters", "Each position can't peek at later tokens, so training matches generation", "Faster softmax", "Better embeddings"], answer: 1, why: "When generating, the future doesn't exist yet. Training with the mask makes every position a valid 'predict the next token' example." },
  ],
});

add({
  id: "transformer", part: PART, title: "A transformer block, from parts", minutes: 55,
  theory: R`
<p>A <b>transformer block</b> is surprisingly small — two sub-layers, each wrapped with LayerNorm and a residual connection:</p>
<pre><code>x = x + MultiHeadAttention( LayerNorm(x) )
x = x + MLP( LayerNorm(x) )
</code></pre>
<ul>
<li><b>LayerNorm</b>: normalise each token's vector to mean 0, variance 1 — keeps numbers well behaved, makes deep stacks trainable.</li>
<li><b>Residual connection</b> (<code>x + ...</code>): the block adds a <i>correction</i> to its input instead of replacing it. Gradients flow straight through the "+", which is why you can stack 100 layers.</li>
<li><b>Multi-head attention</b>: instead of one attention, run several smaller ones in parallel, each free to look for a different kind of relation (previous word, subject of the sentence, matching bracket...), then glue results together and mix with one more matrix <code>Wo</code>.</li>
<li><b>MLP</b>: <code>relu(x @ W1 + b1) @ W2 + b2</code>, applied to each position independently. Often 4× wider in the middle. It holds much of the model's stored knowledge.</li>
</ul>
<p>A GPT is: token embedding + position embedding → N such blocks → LayerNorm → multiply by the (transposed) embedding matrix to get next-token logits. That is genuinely it. Everything in the last part of this course is this, in PyTorch.</p>
<p>To split into heads: a (T, d) matrix becomes (T, h, d/h) and then (h, T, d/h) via <code>reshape</code> and <code>transpose(1, 0, 2)</code>.</p>`,
  tasks: [
    { title: "LayerNorm", prompt: R`<p>Write <code>layer_norm(x, eps=1e-5)</code>: normalise the <b>last axis</b> to mean 0 and variance 1: <code>(x - mean) / sqrt(var + eps)</code> (use <code>keepdims=True</code>).</p>`,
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
      hint: "mean and var over axis=-1 with keepdims=True so they broadcast back." },
    { title: "Multi-head attention", prompt: R`<p>Write <code>multi_head_attention(X, Wq, Wk, Wv, Wo, n_heads)</code> (causal). Project, split into heads, run attention per head (the helper <code>attention</code> is provided for 2-D arrays — loop over heads), concatenate heads back to (T, d), and multiply by <code>Wo</code>.</p>`,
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
assert out.shape == (5, d), f"shape {out.shape}"
one, _ = attention(X @ Wq, X @ Wk, X @ Wv, causal=True)
assert np.allclose(multi_head_attention(X, Wq, Wk, Wv, Wo, 1), one @ Wo), "with 1 head it must equal plain attention then Wo"
X2 = X.copy(); X2[3:] += 7
assert np.allclose(multi_head_attention(X2, Wq, Wk, Wv, Wo, 4)[:3], multi_head_attention(X, Wq, Wk, Wv, Wo, 4)[:3]), "future tokens leaked into the past"
# heads really are separate: changing head-2 columns of Wq must not change head-1's result before Wo
Wq2 = Wq.copy(); Wq2[:, 4:] += 3
a = multi_head_attention(X, Wq, Wk, Wv, np.eye(d), 2)[:, :4]
b = multi_head_attention(X, Wq2, Wk, Wv, np.eye(d), 2)[:, :4]
assert np.allclose(a, b), "head 1 should only depend on its own slice of columns"`,
      hint: "For head h use the column slice h*dh:(h+1)*dh of Q, K and V; call attention on each; np.concatenate(outs, axis=1) @ Wo." },
    { title: "The whole block", prompt: R`<p>Write <code>transformer_block(x, p, n_heads)</code> where <code>p</code> is a dict with keys <code>Wq Wk Wv Wo W1 b1 W2 b2</code>. Use the provided <code>layer_norm</code>, <code>multi_head_attention</code>: <code>x = x + MHA(LN(x))</code>, then <code>x = x + MLP(LN(x))</code> with a ReLU MLP.</p>`,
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
assert not np.allclose(y, x), "the block should change its input"
z = dict(p, Wo=np.zeros((d, d)), W2=np.zeros((4 * d, d)))
assert np.allclose(transformer_block(x, z, 2), x), "with the two output matrices zeroed, residual connections should return the input unchanged"
x2 = x.copy(); x2[4:] += 3
assert np.allclose(transformer_block(x2, p, 2)[:4], y[:4]), "block leaks future information"`,
      hint: "Pre-norm style: x = x + attn(layer_norm(x)); x = x + mlp(layer_norm(x)). The MLP is relu(h @ W1 + b1) @ W2 + b2." },
    { title: "Training pairs and model size", prompt: R`<p>Two small but important helpers. (1) <code>make_pairs(tokens, ctx)</code>: from a list of token ids make inputs <code>X</code> (every window of <code>ctx</code> tokens) and targets <code>Y</code> (the same windows shifted one step right: the next token at each position). Both shape <code>(N, ctx)</code>. (2) <code>gpt_param_count(V, d, layers, ctx)</code>: embeddings <code>V*d + ctx*d</code> plus <code>12*d*d</code> per layer (4d² attention + 8d² MLP, ignoring tiny biases and norms). Check it reproduces "GPT-2 small = 124M".</p>`,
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
assert X.shape == (6, 4) and Y.shape == (6, 4), f"shapes {X.shape} {Y.shape}"
assert np.array_equal(X[0], [0, 1, 2, 3]) and np.array_equal(Y[0], [1, 2, 3, 4])
assert np.array_equal(X[5], [5, 6, 7, 8]) and np.array_equal(Y[5], [6, 7, 8, 9])
n = gpt_param_count(50257, 768, 12, 1024)
assert n == 124318464, f"got {n}"
print(f"GPT-2 small is about {n/1e6:.0f}M parameters")`,
      hint: "For window i: X[i] = tokens[i:i+ctx], Y[i] = tokens[i+1:i+ctx+1]; there are len(tokens) - ctx windows." },
  ],
  quiz: [
    { q: "What does the residual connection (x + f(x)) buy you?", options: ["Fewer parameters", "A direct path for gradients, so very deep stacks train", "Faster inference", "Causal masking"], answer: 1, why: "Gradient flows through the + unchanged, so early layers still get a signal even in a 100-layer network." },
    { q: "Where does a transformer keep most of its parameters?", options: ["Embeddings only", "In the attention and MLP matrices of the blocks (about 12·d² per layer)", "In LayerNorm", "In the softmax"], answer: 1, why: "Per layer: 4d² for attention plus 8d² for the MLP. That's why parameter count grows with the square of the width." },
  ],
});
})();
