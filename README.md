# Deep Learning from Scratch — an interactive Python course

30 lessons, 88 exercises, about 20 hours. You write real neural networks yourself:
NumPy first (nothing is magic), then your own autograd engine, attention and a transformer block,
and finally PyTorch and a tiny GPT.

Every exercise runs **in your browser** (Python via [Pyodide](https://pyodide.org)) and is checked
automatically. Code and progress are saved in your browser's local storage. Nothing is sent anywhere.

## Contents
1. NumPy for deep learning: arrays, broadcasting, matrix multiplication
2. How machines learn: neuron, loss, derivatives, gradient descent, linear and logistic regression
3. Neural networks from scratch: forward pass, softmax, backpropagation (by hand), training, mini-batches, regularization, Adam, convolutions
4. Your own autograd engine (what PyTorch's `.backward()` does) and a network built on it
5. Language models: counting, sampling, attention, a transformer block
6. PyTorch (run on your PC or Colab): tensors, training loops, MNIST CNN, a tiny GPT
7. Capstone: one honest experiment and a write-up

## Run locally
    python -m http.server 8000      # then open http://localhost:8000

## Check that every reference solution passes its test
    python verify.py                # needs Python, NumPy and Node.js

Static site, no build step. Lessons are in `js/`, the grader worker is `worker.js`.
