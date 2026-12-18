(function () {
const R = String.raw;
const add = l => (window.LESSONS = window.LESSONS || []).push(l);

add({
  id: "arrays", part: "Part 1 · NumPy: the language of deep learning", title: "Arrays and shapes", minutes: 25,
  theory: R`
<p>Deep learning is arithmetic on big grids of numbers. In Python we hold those grids in <b>NumPy arrays</b> (PyTorch calls them <i>tensors</i>, same idea). Everything in a neural network — an image, a sentence, a weight matrix — is an array. The first skill is to always know an array's <b>shape</b>.</p>
<pre><code>import numpy as np
a = np.array([1, 2, 3])        # shape (3,)     a vector
m = np.array([[1, 2, 3],
              [4, 5, 6]])      # shape (2, 3)   2 rows, 3 columns
m.shape      # (2, 3)
m[0, 2]      # 3        row 0, column 2
m[:, 1]      # [2 5]    every row, column 1
m[1]         # [4 5 6]  row 1
m[:, :2]     # first two columns
np.arange(6).reshape(2, 3)   # [[0 1 2],[3 4 5]]
m.sum(axis=0)   # [5 7 9]   collapse the rows   -> shape (3,)
m.sum(axis=1)   # [ 6 15]   collapse the columns -> shape (2,)
</code></pre>
<div class="callout"><b>The axis rule:</b> <code>axis=k</code> means "the k-th number in the shape disappears". For shape (2, 3), <code>axis=0</code> removes the 2, leaving 3 numbers.</div>
<p><code>reshape</code> re-reads the same numbers with a different shape. Use <code>-1</code> for "figure this one out": <code>x.reshape(-1, 4)</code>.</p>
<p>Tip: when something breaks in deep learning, 90% of the time it is a shape mismatch. Get in the habit of <code>print(x.shape)</code>.</p>`,
  tasks: [
    { title: "Build a grid", prompt: R`<p>Write <code>make_grid()</code> that returns the numbers 0..11 as a <b>3 × 4</b> array (3 rows, 4 columns).</p>`,
      starter: R`import numpy as np

def make_grid():
    pass
`,
      solution: R`import numpy as np

def make_grid():
    return np.arange(12).reshape(3, 4)
`,
      test: R`g = make_grid()
assert isinstance(g, np.ndarray), "return a NumPy array"
assert g.shape == (3, 4), f"shape should be (3, 4) but is {g.shape}"
assert g[0, 0] == 0 and g[2, 3] == 11 and g[1, 2] == 6, "values should be 0..11 in order"`,
      hint: "np.arange(12) gives 0..11 as a flat vector. Then .reshape(rows, cols)." },
    { title: "Slicing", prompt: R`<p>Write <code>corner(a)</code> returning the <b>top-left 2 × 2 block</b> of a 2-D array, and <code>last_col(a)</code> returning its <b>last column</b> (as a 1-D array).</p>`,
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
assert np.array_equal(corner(a), [[0, 1], [5, 6]]), f"corner is wrong: {corner(a)}"
assert np.array_equal(last_col(a), [4, 9, 14, 19]), f"last_col is wrong: {last_col(a)}"`,
      hint: "a[rows, cols] — use a colon for 'all'. -1 means 'the last one'." },
    { title: "Sum along an axis", prompt: R`<p>Write <code>row_means(a)</code> returning the mean of each <b>row</b> and <code>col_means(a)</code> returning the mean of each <b>column</b>. Use <code>axis</code>, no loops.</p>`,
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
assert np.allclose(row_means(a), [2, 6]), f"row_means gave {row_means(a)}"
assert np.allclose(col_means(a), [2.5, 3.5, 6]), f"col_means gave {col_means(a)}"
assert row_means(a).shape == (2,) and col_means(a).shape == (3,)`,
      hint: "Rows are averaged by collapsing the columns: that's axis=1." },
    { title: "Flatten images", prompt: R`<p>A batch of 5 grey images is an array of shape <code>(5, 28, 28)</code>. A simple neural network wants each image as a single row of 784 numbers. Write <code>flatten_images(imgs)</code> returning shape <code>(n, 784)</code> for any n. Don't hard-code 5.</p>`,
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
assert y.shape == (7, 784), f"shape is {y.shape}, expected (7, 784)"
assert y[3, 0] == x[3, 0, 0] and y[3, 29] == x[3, 1, 1], "pixels got scrambled — keep each image's order"`,
      hint: "imgs.reshape(imgs.shape[0], -1): keep the first dimension, let NumPy compute the rest." },
  ],
  quiz: [
    { q: "An array has shape (4, 10). What shape does x.sum(axis=0) have?", options: ["(4,)", "(10,)", "(40,)", "(4, 10)"], answer: 1, why: "axis=0 removes the first number (4), leaving (10,)." },
    { q: "What does x.reshape(-1, 5) do to a vector with 20 numbers?", options: ["Error", "Shape (4, 5)", "Shape (5, 4)", "Shape (20, 5)"], answer: 1, why: "-1 means 'work it out': 20 numbers in rows of 5 gives 4 rows." },
  ],
});

add({
  id: "broadcasting", part: "Part 1 · NumPy: the language of deep learning", title: "Broadcasting and vectorization", minutes: 30,
  theory: R`
<p>Python loops are slow. NumPy is fast because one line operates on a whole array at once (<b>vectorization</b>). Neural networks are almost entirely vectorized code.</p>
<p><b>Broadcasting</b> is the rule that lets arrays of different shapes work together. Line the shapes up from the right; a dimension of size 1 (or missing) is stretched to match.</p>
<pre><code>X = np.ones((3, 4))      # shape (3, 4)
b = np.arange(4)         # shape (4,)    -> treated as (1, 4)
X + b                    # shape (3, 4): b is added to every row

c = np.array([[10], [20], [30]])   # shape (3, 1)
X + c                    # shape (3, 4): c is added to every column

a = np.array([1, 2, 3])
a[:, None]               # shape (3, 1)  (None adds a new axis)
a[None, :]               # shape (1, 3)
a[:, None] - a[None, :]  # shape (3, 3): every pair difference!
</code></pre>
<div class="callout warn"><b>Danger:</b> broadcasting never complains when it "works" in a way you did not mean. A shape (5,) minus a shape (5, 1) gives (5, 5), not (5,). Always check shapes of results.</div>
<p>Useful tools: <code>np.mean(x, axis=0, keepdims=True)</code> keeps the reduced axis as size 1 so the result broadcasts straight back. <code>np.where(cond, a, b)</code> picks elementwise. <code>np.maximum(x, 0)</code> is the ReLU you'll meet soon.</p>`,
  tasks: [
    { title: "Standardize columns", prompt: R`<p>Write <code>standardize(X)</code>: for a 2-D array <code>X</code> (rows = samples, columns = features), subtract each column's mean and divide by its standard deviation, so every column has mean 0 and std 1. No loops.</p>`,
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
assert np.allclose(Z.mean(axis=0), 0, atol=1e-8), "column means should be 0"
assert np.allclose(Z.std(axis=0), 1, atol=1e-8), "column stds should be 1"`,
      hint: "X.mean(axis=0) has shape (4,), which broadcasts against (100, 4)." },
    { title: "All pairwise differences", prompt: R`<p>Write <code>pair_diff(a)</code>: given a vector of length n, return an n × n matrix <code>D</code> with <code>D[i, j] = a[i] - a[j]</code>. One line, no loops (use <code>[:, None]</code>).</p>`,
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
assert D.shape == (3, 3), f"shape {D.shape}"
assert np.array_equal(D, [[0, -3, -9], [3, 0, -6], [9, 6, 0]]), f"got {D}"`,
      hint: "a[:, None] is a column, a[None, :] is a row. Subtracting them stretches both into a full grid." },
    { title: "One-hot encoding", prompt: R`<p>Labels like <code>[2, 0, 1]</code> are turned into rows of zeros with a single 1 ("one-hot") before training classifiers. Write <code>one_hot(labels, k)</code> returning an array of shape <code>(len(labels), k)</code> of floats. Try it without a loop (hint: <code>np.eye</code>).</p>`,
      starter: R`import numpy as np

def one_hot(labels, k):
    pass
`,
      solution: R`import numpy as np

def one_hot(labels, k):
    return np.eye(k)[labels]
`,
      test: R`o = one_hot(np.array([2, 0, 1, 2]), 3)
assert o.shape == (4, 3), f"shape {o.shape}"
assert np.array_equal(o, [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]), f"got {o}"`,
      hint: "np.eye(3) is the 3x3 identity matrix. Indexing it with a list of labels picks one row per label." },
    { title: "Fast distances", prompt: R`<p>Write <code>dist_to_centers(X, C)</code>: <code>X</code> has shape (n, d) (n points), <code>C</code> has shape (k, d) (k centers). Return an (n, k) matrix whose entry [i, j] is the Euclidean distance from point i to center j. No Python loops. (Hint: make shapes (n, 1, d) and (1, k, d).)</p>`,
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
assert D.shape == (3, 2), f"shape {D.shape}"
assert np.allclose(D, [[0, 3], [5, 4], [np.sqrt(2), np.sqrt(5)]]), f"got {D}"`,
      hint: "diff = X[:, None, :] - C[None, :, :] has shape (n, k, d). Square, sum over the last axis, take sqrt." },
  ],
  quiz: [
    { q: "a has shape (5,) and b has shape (5, 1). What is the shape of a - b?", options: ["(5,)", "(5, 1)", "(5, 5)", "Error"], answer: 2, why: "Both get stretched: a becomes (1, 5), b stays (5, 1), and the result is the full (5, 5) grid. A classic silent bug." },
    { q: "Why do we avoid Python for-loops over numbers in deep learning code?", options: ["They give wrong answers", "They are much slower than vectorized array operations", "NumPy forbids them", "They use more memory but are equally fast"], answer: 1, why: "A vectorized call runs in optimized C (or on a GPU) and can be 50–1000× faster." },
  ],
});

add({
  id: "matmul", part: "Part 1 · NumPy: the language of deep learning", title: "Matrix multiplication: the heart of a layer", minutes: 30,
  theory: R`
<p>A neural network layer is one operation: <b>multiply by a weight matrix, add a bias</b>.</p>
<pre><code>X: (n, d_in)        n samples, d_in features each
W: (d_in, d_out)    one column of weights per output unit
b: (d_out,)         one bias per output unit
out = X @ W + b     (n, d_out)
</code></pre>
<p>The rule: <code>(n, k) @ (k, m)</code> gives <code>(n, m)</code>. The inner numbers must match and disappear. Entry <code>[i, j]</code> of the result is <i>row i of the left matrix dotted with column j of the right one</i> (multiply pairwise, add up).</p>
<p>So one layer computes, for every sample at once, d_out weighted sums of its d_in inputs. That's all a "neuron" is: a weighted sum plus a bias. Stack layers (with a non-linearity between them, next part) and you have a deep network.</p>
<div class="callout idea"><b>Why batches?</b> We process many samples at once (the n axis) because one big matrix multiply is far faster — especially on a GPU — than n small ones.</div>
<p>Transposing swaps the axes: <code>W.T</code> turns (d_in, d_out) into (d_out, d_in). You will need this a lot when computing gradients.</p>`,
  tasks: [
    { title: "A linear layer", prompt: R`<p>Write <code>linear(X, W, b)</code> returning <code>X @ W + b</code>.</p>`,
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
assert out.shape == (3, 3), f"shape {out.shape}"
assert np.allclose(out, [[15, 22, 29], [21, 24, 27], [27, 26, 25]]), f"got {out}"`,
      hint: "Python's @ is matrix multiplication. The bias (3,) broadcasts over the rows." },
    { title: "Matrix multiply with loops", prompt: R`<p>To really understand <code>@</code>, write <code>matmul_loops(A, B)</code> using three nested for-loops (no <code>@</code>, no <code>np.dot</code>). Result entry <code>[i, j]</code> = sum over k of <code>A[i, k] * B[k, j]</code>.</p>`,
      starter: R`import numpy as np

def matmul_loops(A, B):
    n, k = A.shape
    k2, m = B.shape
    out = np.zeros((n, m))
    # fill in the loops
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
assert np.allclose(matmul_loops(A, B), A @ B), "does not match A @ B"`,
      hint: "for i in range(n): for j in range(m): for t in range(k): out[i, j] += A[i, t] * B[t, j]" },
    { title: "Shape detective", prompt: R`<p>Given <code>X</code> of shape (32, 784), you want a hidden layer of 128 units, then an output layer of 10 units. Write <code>two_layer_shapes()</code> returning a tuple <code>(W1_shape, W2_shape, out_shape)</code>: the weight shapes you would need and the final output shape.</p>`,
      starter: R`def two_layer_shapes():
    pass
`,
      solution: R`def two_layer_shapes():
    return (784, 128), (128, 10), (32, 10)
`,
      test: R`r = two_layer_shapes()
assert r is not None and len(r) == 3, "return a tuple of three shapes"
assert tuple(r[0]) == (784, 128), f"W1 should map 784 -> 128, you said {r[0]}"
assert tuple(r[1]) == (128, 10), f"W2 should map 128 -> 10, you said {r[1]}"
assert tuple(r[2]) == (32, 10), f"output should be (32, 10), you said {r[2]}"`,
      hint: "(32,784) @ (784,128) -> (32,128). Then (32,128) @ (128,10) -> (32,10)." },
    { title: "Count the parameters", prompt: R`<p>Write <code>count_params(sizes)</code> where <code>sizes = [784, 128, 10]</code> means a network with those layer widths. Count every weight and bias (a layer from a to b has a*b weights and b biases).</p>`,
      starter: R`def count_params(sizes):
    pass
`,
      solution: R`def count_params(sizes):
    total = 0
    for a, b in zip(sizes[:-1], sizes[1:]):
        total += a * b + b
    return total
`,
      test: R`assert count_params([784, 128, 10]) == 784*128 + 128 + 128*10 + 10, f"got {count_params([784,128,10])}"
assert count_params([2, 3, 1]) == 2*3 + 3 + 3*1 + 1`,
      hint: "zip(sizes[:-1], sizes[1:]) gives consecutive (in, out) pairs." },
  ],
  quiz: [
    { q: "X has shape (10, 5). Which W makes X @ W valid and gives output (10, 3)?", options: ["(3, 5)", "(5, 3)", "(10, 3)", "(5, 10)"], answer: 1, why: "The inner numbers must match: (10, 5) @ (5, 3) = (10, 3)." },
    { q: "A network with layer sizes [10, 20, 5] has how many parameters?", options: ["250", "300", "325", "35"], answer: 2, why: "Layer 1: 10*20 weights + 20 biases = 220. Layer 2: 20*5 + 5 = 105. Total 325." },
  ],
});
})();
