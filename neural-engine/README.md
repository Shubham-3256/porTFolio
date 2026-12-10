# Neural Engine

An interactive 3D neural network visualization and machine learning laboratory built from scratch with TypeScript, React, and Three.js.

## Overview

**Neural Engine** (`Visible Intelligence`) renders a genuine, trainable feed-forward artificial neural network in real time using WebGL and GLSL shaders. Instead of pre-baked animations or external ML libraries, every neuron illumination, connection weight emphasis, forward signal, backward gradient wave, and prediction probability is computed from scratch in TypeScript.

It ships with two complementary modes:
- **Experience Mode**: A clean, uninterrupted cinematic 3D visualization designed for interactive portfolio presentation.
- **Laboratory Mode**: A complete ML workbench featuring live/manual inference, neuron and connection inspection, non-blocking Web Worker training, real-time loss/accuracy charts, step-by-step backpropagation, and confusion matrix evaluation.

## Key Features

- **From-Scratch Mathematical Engine**: Matrix-vector multiplication, He initialization, ReLU, numerically stable Softmax, log-sum-exp categorical cross-entropy, analytical backpropagation, and mini-batch SGD in pure TypeScript (`Float64Array`).
- **Custom GLSL Computational Nodes**: Instanced camera-aligned billboard light nodes with soft radial exponential halos and geometric selection rings (116 total neuron triangles), paired with low-poly picking spheres.
- **Batched Connection Pathways**: All 672 connections rendered in a single `LineSegments` draw call with `Full (672)`, `Significant`, and `Active` visual filtering modes.
- **Non-Blocking Training Worker**: Mini-batch SGD runs in a dedicated Web Worker (`training.worker.ts`) with pause, resume, stop, reset, and throttled epoch telemetry.
- **Cinematic Camera & Responsive Framing**: Supports `Cinematic`, `Architecture`, `Layer Focus`, `Neuron Focus`, `Free Orbit`, and interruptible `Auto Tour` with aspect-ratio responsive distance scaling across desktop, tablet, and mobile viewports.
- **Reusable Portfolio Component**: Exposes `NeuralExperience` for standalone embedding inside a Next.js or React container without loading training workers or laboratory UI.

## Technology Stack

- **Core**: React 18, TypeScript 5, Vite 5
- **3D & Shaders**: Three.js (`0.170`), `@react-three/fiber`, `@react-three/drei`, custom GLSL shaders
- **Testing**: Vitest (`2.x`), Playwright (headless Chromium verification)

## Neural Network Architecture

Default feed-forward topology: **`[8, 14, 18, 14, 4]`**

| Component | Count | Notes |
| --- | ---: | --- |
| Layers | 5 | Input (8), Hidden I (14), Hidden II (18), Hidden III (14), Output (4) |
| Neurons | 58 | Input + 3 ReLU hidden layers + Softmax output layer |
| Weights | 672 | `8×14 + 14×18 + 18×14 + 14×4 = 112 + 252 + 252 + 56` |
| Biases | 50 | `14 + 18 + 14 + 4` (zero-initialized) |
| **Total Trainable Parameters** | **722** | `672 + 50` |

## Mathematical Implementation

- **Forward Propagation**:
  - Hidden layers: $z = W a_{\text{prev}} + b$, $a = \max(0, z)$ (ReLU)
  - Output layer: $z_{\text{out}} = W a_{\text{prev}} + b$, $p = \text{Softmax}(z_{\text{out}})$ with $\max(z)$ subtraction for numerical stability
- **Loss**: Categorical cross-entropy computed from logits via log-sum-exp.
- **Backpropagation**:
  - Output gradient: $\delta_{\text{out}} = p - y_{\text{one-hot}}$
  - Hidden gradients: $\delta_l = (W_{l+1}^T \delta_{l+1}) \odot \text{ReLU}'(z_l)$, with $\text{ReLU}'(0) = 0$
  - Gradients: $dW_l = \delta_l a_{l-1}^T$, $db_l = \delta_l$
- **Optimizer**: Mini-batch SGD ($W \leftarrow W - \eta \cdot \overline{dW}$, $b \leftarrow b - \eta \cdot \overline{db}$) with finite-value guards.

## System Architecture

```mermaid
flowchart LR
  Engine["Mathematical Engine (Forward / Backprop / SGD)"] --> Trace["ForwardPassTrace & BackwardPassTrace"]
  Worker["Web Worker (training.worker.ts)"] --> Engine
  Worker --> Metrics["Epoch Metrics & Parameter Versions"]
  Trace --> Scheduler["PropagationScheduler & SignalPool"]
  Scheduler --> Renderer["Three.js / R3F (GLSL Neurons, LineSegments, Trails)"]
  Renderer --> Experience["Experience Mode / NeuralExperience"]
  Renderer --> Laboratory["Laboratory Mode (Inputs, Inspectors, Training Lab)"]
  Metrics --> Laboratory
```

## Model Training Results (Synthetic Demonstration Dataset)

> **Disclaimer**: All training, validation, and test metrics below are measured on a **synthetic 4-class demonstration dataset** (1,000 samples, 8 features in `[0, 1]`, 250 samples per class) and do not represent real-world predictive capability.

- **Stratified Split** (seed `1337` / shuffle seed `7331`):
  - Training: **700** samples (`floor(250 × 0.70) × 4`)
  - Validation: **148** samples (`floor(250 × 0.15) × 4`)
  - Test (untouched): **152** samples (remaining `38 × 4` samples; `700 + 148 + 152 = 1000`)
- **40-Epoch Production Run** (`LR = 0.05`, `Batch Size = 32`, `Elapsed = 4.0s`):
  - **Train Loss**: `0.0177` | **Train Accuracy**: `99.6%`
  - **Validation Loss**: `0.0175` | **Validation Accuracy**: `99.3%`
  - **Test Evaluation**: **Test Loss** `0.008` | **Test Accuracy** `100.0%` (`[38, 38, 38, 38]` diagonal confusion matrix across 152 samples)

## Installation and Usage

```bash
cd neural-engine
npm install
```

### Scripts

```bash
npm run dev        # Start Vite development server (http://localhost:5173/)
npm test           # Run Vitest unit & numerical gradient-checking suite (17 tests)
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm run build      # Typecheck and build production bundle to dist/
npm run preview    # Serve production bundle locally (http://localhost:4173/)
```

### Deployment (Vercel)

Configured via [vercel.json](./vercel.json) (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`). All assets are relative and require no backend services or environment secrets.

## Screenshots

- **Dark Experience Mode**: [v8-experience-dark.png](./artifacts/V8/v8-experience-dark.png)
- **Light Experience Mode**: [v8-experience-light.png](./artifacts/V8/v8-experience-light.png)
- **Laboratory Inference**: [v8-laboratory-inference.png](./artifacts/V8/v8-laboratory-inference.png)
- **Laboratory Training & Confusion Matrix**: [v8-laboratory-training.png](./artifacts/V8/v8-laboratory-training.png)
- **Mobile Experience (`390×844`)**: [v8-mobile-390x844.png](./artifacts/V8/v8-mobile-390x844.png)
- **Embedded `NeuralExperience` Component**: [v8-embedded-component.png](./artifacts/V8/v8-embedded-component.png)

## Performance

Measured against the production preview build (`http://localhost:4173/`) at `1920×1080` in headless Chromium using **SwiftShader software rendering** (`ANGLE Vulkan 1.3.0 SwiftShader Device`) over 2-second sampling windows:

| Quality Preset | FPS (SwiftShader) | Median Frame Time | 95th Percentile Frame Time |
| --- | ---: | ---: | ---: |
| `low` | 16 FPS | 66.7 ms | 83.3 ms |
| `medium` | 15 FPS | 66.7 ms | 83.4 ms |
| `high` | 15 FPS | 66.7 ms | 100.1 ms |

*Note*: Headless SwiftShader executes WebGL shaders on the CPU rather than a physical GPU; hardware-accelerated FPS was not separately measured in headless Chromium.

## Portfolio Integration (`NeuralExperience`)

`NeuralExperience` is exported from [src/index.ts](./src/index.ts) and marked `'use client'` for Next.js App Router compatibility:

```tsx
import { NeuralExperience } from '@/neural-engine/src';

export function HeroVisualization() {
  return (
    <div style={{ width: '100%', height: '560px' }}>
      <NeuralExperience
        theme="dark"
        quality="auto"
        cameraPreset="cinematic"
        connectionMode="significant"
        autoPropagate
        interactive
        showHud
      />
    </div>
  );
}
```

Available props: `theme`, `quality`, `cameraPreset`, `autoPropagate`, `autoTour`, `interactive`, `connectionMode`, `showBackground`, `showHud`, `reducedMotion`, `width`, `height`, `className`. Preview standalone embed layout at `/?embed=1`.

## Limitations

- **Demonstration Scope**: Uses a compact 5-layer `[8, 14, 18, 14, 4]` MLP and synthetic Gaussian-clamped data for educational and visual clarity rather than real-world benchmarks.
- **Software Browser Testing**: Automated Playwright benchmarks ran under SwiftShader CPU emulation rather than hardware-accelerated GPU drivers.
- **Production Bundle**: `three` and React Three Fiber produce a single ~1.06 MB minified JS chunk (~296 KB gzipped).
