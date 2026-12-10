# Portfolio Case Study — Neural Engine (Visible Intelligence)

## Project Summary

**Neural Engine** is an interactive 3D neural network visualization and from-scratch machine learning laboratory engineered with TypeScript, React, Three.js, and Web Workers.

## Problem Statement & Motivation

Most web-based neural network visuals are either static textbook diagrams or decorative particle animations disconnected from real math. Conversely, genuine ML notebooks lack spatial intuition for how weights, biases, ReLU activations, and backpropagated gradients flow across multi-layer architectures. Neural Engine bridges both by coupling an exact from-scratch neural network engine directly to an optimized WebGL 3D architecture.

## Technical Objectives

1. Implement a complete feed-forward neural network (`[8, 14, 18, 14, 4]`, 722 parameters) in pure TypeScript with zero external ML frameworks.
2. Verify analytical backpropagation against centered finite-difference numerical gradient checking.
3. Execute mini-batch SGD training in a non-blocking Web Worker while keeping 3D rendering responsive.
4. Design an Experience Mode (`NeuralExperience`) reusable inside a Next.js portfolio, alongside a full technical Laboratory Mode.

## System & Mathematical Architecture

- **Forward Propagation**: Computes $z = W a_{\text{prev}} + b$, ReLU hidden activations, and numerically stable Softmax probabilities (`max(z)` subtraction), producing an immutable `ForwardPassTrace` mapped to every visual neuron (`L{l}-N{n}`) and edge (`L{l}-N{s}->L{l+1}-N{d}`).
- **Loss & Backpropagation**: Computes log-sum-exp categorical cross-entropy loss and propagates $\delta_{\text{out}} = p - y$ backward through ReLU derivatives, accumulating $dW$ and $db$ across mini-batches before applying SGD updates.
- **Dataset**: Deterministic 4-class synthetic dataset (1,000 samples, 8 features in `[0, 1]`), stratified deterministically into 700 training, 148 validation, and 152 untouched test samples.

## Rendering & Performance Optimization

- **GLSL Billboard Light Nodes**: Replaced 58 high-poly lit `SphereGeometry` meshes (~55,680 triangles) with camera-aligned GLSL billboard quads (116 triangles total) and lightweight invisible picking spheres, lifting headless SwiftShader rendering from 6 FPS (V5) to 15–16 FPS (V8).
- **Batched Connections & Signal Pooling**: All 672 edges render in one `LineSegments` buffer; forward and backward signal pulses reuse a fixed 96-slot pre-allocated object pool (`SignalPool`) with zero per-frame garbage collection.
- **Responsive Camera Framing**: Computes viewport-aspect distance multipliers so all 5 computational layers frame cleanly from `320×568` mobile screens to `2560×1440` displays.

## Verified Results

- **Unit & Gradient Tests**: 17/17 Vitest assertions passing, including centered finite-difference gradient checking (`eps = 1e-6`, tolerance `< 1e-6`).
- **40-Epoch Training Benchmark** (`LR = 0.05`, `Batch = 32`, Web Worker in production build):
  - Completed in **4.0s**
  - **Train Loss**: `0.0177` (**99.6%** accuracy)
  - **Validation Loss**: `0.0175` (**99.3%** accuracy)
  - **Test Evaluation (152 samples)**: **0.008** loss (**100.0%** accuracy; `[38, 38, 38, 38]` confusion matrix diagonal)
- **Browser QA**: 0 console errors and 0 horizontal overflow across 7 viewports (`320×568` through `2560×1440`).

## Limitations & Future Possibilities

- Built for educational demonstration on a compact 5-layer MLP and synthetic data; future extensions can explore dynamic architecture editing, additional optimizers (Adam), or direct integration as the interactive hero centerpiece of the personal portfolio website.

## Relevant Technical Skills

TypeScript, Machine Learning Fundamentals (Forward/Backpropagation, Softmax, Cross-Entropy, SGD, Numerical Gradient Checking), Three.js, React Three Fiber, GLSL Shaders, Web Workers, Responsive WebGL UI, Automated Testing (Vitest & Playwright).
