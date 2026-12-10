import type { ProjectItem } from '@/types/portfolio';

export const PROJECTS_CONTENT: readonly ProjectItem[] = [
  {
    id: 'neural-engine',
    slug: 'neural-engine',
    title: 'Neural Engine',
    subtitle: 'Interactive 3D Neural Architecture & From-Scratch ML Laboratory',
    summary:
      'An interactive three-dimensional neural network visualization and machine learning laboratory built from scratch using TypeScript, Three.js, and Web Workers.',
    category: 'Deep Learning',
    categories: ['Deep Learning', 'Machine Learning', 'Software Engineering'],
    techStack: ['TypeScript', 'Three.js', 'React Three Fiber', 'GLSL', 'Web Workers', 'Vitest'],
    featured: true,
    status: 'Completed',
    date: '2026',
    coverImage: '/projects/neural-engine/experience-dark.png',
    coverAlt: 'Neural Engine dark cinematic 3D neural network visualization',
    gallery: [
      {
        src: '/projects/neural-engine/experience-dark.png',
        alt: 'Neural Engine Experience Mode in dark theme',
        caption: 'Experience Mode (Dark) — GLSL light-node rendering and forward propagation',
      },
      {
        src: '/projects/neural-engine/experience-light.png',
        alt: 'Neural Engine Experience Mode in light theme',
        caption: 'Experience Mode (Light) — Scientific ivory palette with graphite connections',
      },
      {
        src: '/projects/neural-engine/laboratory-inference.png',
        alt: 'Neural Engine Laboratory inference panel and live predictions',
        caption: 'Laboratory Mode — Interactive 8-input editing and Softmax probability bars',
      },
      {
        src: '/projects/neural-engine/laboratory-training.png',
        alt: 'Neural Engine Laboratory training charts and confusion matrix',
        caption: 'Laboratory Mode — 40-epoch Web Worker training, loss/accuracy curves, and 4×4 confusion matrix',
      },
    ],
    diagramKey: 'neural-engine',
    highlights: [
      '8 → 14 → 18 → 14 → 4 architecture (58 neurons, 672 weights, 50 biases, 722 parameters)',
      '17/17 passing unit & centered finite-difference gradient tests',
    ],
    problemStatement:
      'Web-based neural network visualizations are typically disconnected from real math, while standard ML notebooks lack spatial intuition for how weights, ReLU activations, and backpropagated gradients flow across multi-layer architectures.',
    objectives: [
      'Implement forward propagation, ReLU, numerically stable Softmax, log-sum-exp cross-entropy, analytical backpropagation, and mini-batch SGD from scratch in TypeScript.',
      'Verify analytical gradients mathematically against centered finite-difference numerical gradient checking.',
      'Execute multi-epoch training inside a dedicated Web Worker without blocking 3D WebGL rendering.',
      'Separate a reusable portfolio Experience Mode (NeuralExperience) from the full technical Laboratory Mode.',
    ],
    systemArchitecture:
      'Decoupled two-tier architecture: a framework-agnostic TypeScript mathematical engine (ForwardPassTrace, BackwardPassTrace, Web Worker SGD) driving a GPU-instanced Three.js/R3F rendering layer (GLSL billboard light nodes, batched LineSegments, and a 96-slot pre-allocated SignalPool).',
    methodology:
      'Hidden layers use deterministic He initialization and ReLU activations; the output layer uses variance-scaled initialization and max-shifted Softmax. Analytical gradients propagate backward from output delta (p − y) through ReLU derivatives, averaged across mini-batches of 32 samples.',
    implementationDetails: [
      'Replaced 58 high-poly sphere meshes (~55,680 triangles) with camera-aligned GLSL billboard quads (116 triangles total) and lightweight picking spheres.',
      'Pre-allocated a bounded 96-slot SignalPool and batched all 672 edges into a single LineSegments BufferGeometry draw call.',
      'Implemented 5 camera modes (Cinematic, Architecture, Layer Focus, Neuron Focus, Free Orbit), interruptible Auto Tour, and portrait-aware distance scaling.',
      'Exposed NeuralExperience as a standalone lazy-loaded React component embedded directly inside the portfolio hero.',
    ],
    experimentalResults: {
      isSynthetic: true,
      disclaimer:
        'Results measured on a deterministic 4-class synthetic Gaussian-clamped demonstration dataset (seed 1337) over 40 epochs (LR 0.05, Batch 32). These figures verify mathematical convergence and do not represent real-world classification benchmarks.',
      metrics: [
        { label: 'Train Accuracy', value: '99.6%', note: 'Loss: 0.0177' },
        { label: 'Validation Accuracy', value: '99.3%', note: 'Loss: 0.0175' },
        { label: 'Test Accuracy', value: '100.0%', note: 'Loss: 0.008 (152 samples)' },
        { label: 'Unit & Gradient Suite', value: '17 / 17', note: 'Vitest + finite differences' },
      ],
      datasetSplits: {
        total: 1000,
        train: 700,
        validation: 148,
        test: 152,
        note: 'Stratified split of 250 samples/class: floor(250×0.70)=175 train, floor(250×0.15)=37 val, remainder 38 test per class.',
      },
      confusionMatrix: {
        labels: ['C0', 'C1', 'C2', 'C3'],
        matrix: [
          [38, 0, 0, 0],
          [0, 38, 0, 0],
          [0, 0, 38, 0],
          [0, 0, 0, 38],
        ],
      },
    },
    challenges: [
      'Avoiding main-thread UI stalls while training 40 epochs across 700 samples simultaneously with WebGL rendering.',
      'Reducing shader and geometry overhead from ~55k sphere triangles to 116 billboard triangles to maintain responsiveness under CPU-emulated SwiftShader.',
    ],
    lessonsLearned: [
      'Separating mathematical traces from visual scheduling allows identical math to drive both an educational laboratory and a lightweight portfolio centerpiece.',
      'Numerical finite-difference gradient checking catches subtle indexing or activation-derivative bugs early.',
    ],
    limitations: [
      'Fixed 5-layer MLP topology ([8, 14, 18, 14, 4]) and synthetic demonstration data rather than real-world benchmarks.',
      'Automated FPS benchmarks were captured using headless SwiftShader CPU rendering rather than native GPU hardware.',
    ],
    order: 1,
    published: true,
  },
  {
    id: 'uav-trajectory-estimation',
    slug: 'uav-trajectory-estimation',
    title: 'UAV Acoustic 3D Trajectory Estimation',
    subtitle: 'Multichannel Acoustic Localization & Spatial Sequence Modeling',
    summary:
      'Acoustic-based UAV localization and three-dimensional trajectory estimation using microphone-array signals and deep learning architectures.',
    category: 'Research',
    categories: ['Research', 'Deep Learning'],
    techStack: [
      'Python',
      'PyTorch',
      'Log-Spectrograms',
      'GCC-PHAT',
      'ResNet',
      'LSTM',
      'Transformers',
    ],
    featured: true,
    status: 'Preliminary',
    date: 'Ongoing',
    gallery: [],
    diagramKey: 'uav-trajectory',
    highlights: [
      'Multichannel microphone-array acoustic feature extraction (Log-Spectrograms, GCC-PHAT, TDOA)',
      'Architectural exploration across CNN/ResNet, LSTM, and Transformer spatial regressors',
    ],
    problemStatement:
      'Estimating the continuous three-dimensional position and flight trajectory of unmanned aerial vehicles solely from passive multichannel acoustic signals captured by a ground microphone array.',
    objectives: [
      'Extract time-frequency and inter-channel phase-delay representations (log-spectrograms, GCC-PHAT, TDOA) from multichannel audio.',
      'Compare spatial regression capabilities across convolutional (CNN/ResNet), recurrent (LSTM), and attention-based (Transformer) architectures.',
    ],
    systemArchitecture:
      'Multichannel audio ingestion → signal preprocessing (STFT log-spectrograms and GCC-PHAT cross-correlation / TDOA cues) → spatiotemporal neural backbone → continuous 3D coordinate regression.',
    methodology:
      'Preliminary experimental investigation combining classical acoustic array cues (time difference of arrival) with end-to-end learned spatiotemporal representations.',
    implementationDetails: [
      'Evaluating convolutional feature extractors (ResNet variants) for localized spectral patterns alongside temporal sequence models (LSTM and Transformer encoders) for trajectory smoothness.',
    ],
    challenges: [
      'Acoustic multipath propagation, ambient background noise, and Doppler shifts during rapid UAV maneuvers.',
    ],
    lessonsLearned: [],
    limitations: [
      'Preliminary research entry; exact dataset details, benchmarks, and publication metrics are omitted pending verification.',
    ],
    order: 2,
    published: true,
  },
  {
    id: 'multi-agent-analyst',
    slug: 'multi-agent-analyst',
    title: 'Multi-Agent Analyst',
    subtitle: 'Coordinated Intelligent Analytical Workflows',
    summary:
      'A multi-agent analytical system coordinating specialized reasoning and tool-execution steps through stateful graph workflows.',
    category: 'Agentic AI',
    categories: ['Agentic AI', 'Generative AI'],
    techStack: ['Python', 'LangGraph', 'FastAPI', 'Docker'],
    featured: true,
    status: 'Preliminary',
    date: 'Preliminary',
    gallery: [],
    diagramKey: 'multi-agent',
    highlights: [
      'Stateful graph-based agent orchestration with LangGraph',
      'Containerized FastAPI service architecture',
    ],
    problemStatement:
      'Single-prompt LLM workflows struggle with multi-step analytical verification, structured state transitions, and deterministic error recovery.',
    objectives: [
      'Structure multi-step analytical workflows as explicit stateful graphs in LangGraph.',
      'Expose reproducible execution endpoints through FastAPI packaged with Docker.',
    ],
    systemArchitecture:
      'FastAPI request layer → LangGraph state-machine orchestrator → coordinated analytical nodes and shared workflow state → structured response synthesis.',
    methodology:
      'Graph-based workflow orchestration separating planning, execution, and state transitions.',
    implementationDetails: [
      'Backend service architecture built with Python, FastAPI, LangGraph, and Docker containerization.',
    ],
    challenges: [],
    lessonsLearned: [],
    limitations: [
      'Preliminary project structure; specific agent benchmarks and public deployment links will be added upon final verification.',
    ],
    order: 3,
    published: true,
  },
  {
    id: 'ecotrack-ai',
    slug: 'ecotrack-ai',
    title: 'EcoTrack AI',
    subtitle: 'Energy Consumption & Carbon Analytics with Time-Series Forecasting',
    summary:
      'An intelligent energy consumption and carbon emission analytics application incorporating predictive forecasting.',
    category: 'Machine Learning',
    categories: ['Machine Learning', 'Data Science'],
    techStack: ['Python', 'Prophet', 'XGBoost', 'Flask', 'Next.js'],
    featured: true,
    status: 'Preliminary',
    date: 'Preliminary',
    gallery: [],
    diagramKey: 'ecotrack',
    highlights: [
      'Time-series trend and gradient-boosted forecasting with Prophet and XGBoost',
      'Flask model serving paired with a Next.js analytics interface',
    ],
    problemStatement:
      'Monitoring raw energy readings alone does not provide visibility into upcoming consumption patterns or projected carbon emission trends.',
    objectives: [
      'Combine additive seasonal forecasting (Prophet) with tabular gradient boosting (XGBoost) for usage projections.',
      'Deliver forecasting APIs via Flask consumed by a Next.js web interface.',
    ],
    systemArchitecture:
      'Historical consumption data → Python preprocessing → Prophet & XGBoost forecasting pipelines → Flask API → Next.js dashboard.',
    methodology:
      'Dual-model forecasting architecture pairing seasonal decomposition with feature-driven gradient boosting.',
    implementationDetails: [
      'Python modeling pipeline served via Flask REST endpoints to a Next.js frontend.',
    ],
    challenges: [],
    lessonsLearned: [],
    limitations: [
      'Preliminary project entry; verified forecast evaluation metrics and live demo URLs are withheld until documentation is finalized.',
    ],
    order: 4,
    published: true,
  },
  {
    id: 'aqi-prediction',
    slug: 'aqi-prediction',
    title: 'AQI Prediction',
    subtitle: 'Air Quality Index Regression & Classification Pipeline',
    summary:
      'Machine learning-based air quality index regression and categorical classification from environmental pollutant measurements.',
    category: 'Data Science',
    categories: ['Machine Learning', 'Data Science'],
    techStack: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    featured: false,
    status: 'Preliminary',
    date: 'Preliminary',
    gallery: [],
    diagramKey: 'aqi',
    highlights: [
      'Structured tabular preprocessing and Scikit-learn modeling workflows',
    ],
    problemStatement:
      'Estimating composite Air Quality Index values and health-risk categories from heterogeneous atmospheric pollutant measurements.',
    objectives: [
      'Clean and transform multi-pollutant environmental observations using Pandas and NumPy.',
      'Evaluate classical regression and classification models in Scikit-learn.',
    ],
    systemArchitecture:
      'Pollutant measurements → Pandas/NumPy cleaning & feature scaling → Scikit-learn regression/classification models → AQI output.',
    methodology:
      'Supervised tabular modeling pipeline with structured preprocessing.',
    implementationDetails: [
      'Implemented in Python using Pandas, NumPy, and Scikit-learn estimators.',
    ],
    challenges: [],
    lessonsLearned: [],
    limitations: [
      'Preliminary project entry; evaluation metrics will be published once original validation runs are verified.',
    ],
    order: 5,
    published: true,
  },
  {
    id: 'fastdrop',
    slug: 'fastdrop',
    title: 'FastDrop',
    subtitle: 'Offline-First Wireless Local File Transfer',
    summary:
      'An offline-first wireless local file transfer application engineered for cross-platform Windows and Android workflows.',
    category: 'Software Engineering',
    categories: ['Software Engineering'],
    techStack: ['Rust', 'Tauri', 'React', 'HTTPS/TCP', 'QUIC'],
    featured: false,
    status: 'Preliminary',
    date: 'Preliminary',
    gallery: [],
    diagramKey: 'fastdrop',
    highlights: [
      'Cross-platform Tauri + Rust desktop/mobile core with React UI',
      'Local network peer discovery and high-throughput HTTPS/TCP & QUIC transport design',
    ],
    problemStatement:
      'Transferring files directly between local devices without internet connectivity or cloud intermediaries often requires slow, fragmented workarounds.',
    objectives: [
      'Build a lightweight native shell using Rust and Tauri with a responsive React interface.',
      'Support local device discovery and direct peer-to-peer transfer over HTTPS/TCP and QUIC.',
    ],
    systemArchitecture:
      'React UI → Tauri IPC bridge → Rust local discovery & transport engine (HTTPS/TCP, QUIC) → cross-device LAN transfer.',
    methodology:
      'Systems-level local networking architecture separating UI state from async Rust transport streams.',
    implementationDetails: [
      'Cross-platform desktop/mobile architecture combining Rust backend performance with React interface responsiveness.',
    ],
    challenges: [],
    lessonsLearned: [],
    limitations: [
      'Preliminary project entry; throughput benchmarks and repository links will be added upon release verification.',
    ],
    order: 6,
    published: true,
  },
];

export function getPublishedProjects(): readonly ProjectItem[] {
  return [...PROJECTS_CONTENT]
    .filter((p) => p.published)
    .sort((a, b) => a.order - b.order);
}

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS_CONTENT.find((p) => p.published && p.slug === slug);
}
