import { canonicalizeTechnology } from '@/lib/technologyRelationships';
import type { ProjectItem } from '@/types/portfolio';

export type ArchitectureNodeRole = 'stage' | 'environment';

export interface ArchitectureComponentSpec {
  readonly id: string;
  readonly stepLabel: string;
  readonly title: string;
  readonly role: ArchitectureNodeRole;
  readonly accent: 'signal' | 'accent' | 'violet';
  readonly purpose: string;
  readonly inputs: readonly string[];
  readonly outputs: readonly string[];
  readonly technologies: readonly string[];
  readonly explanation: string;
  readonly x: number;
  readonly y: number;
}

export interface ArchitectureEdgeSpec {
  readonly fromId: string;
  readonly toId: string;
  readonly dashed?: boolean;
  readonly label?: string;
}

export interface ProjectArchitectureSpec {
  readonly key: string;
  readonly title: string;
  readonly subtitle: string;
  readonly isGenericFallback: boolean;
  readonly components: readonly ArchitectureComponentSpec[];
  readonly edges: readonly ArchitectureEdgeSpec[];
}

const KNOWN_ARCHITECTURES: Readonly<Record<string, Omit<ProjectArchitectureSpec, 'key' | 'isGenericFallback'>>> = {
  'neural-engine': {
    title: 'Two-Tier Mathematical Engine & GPU-Instanced Renderer',
    subtitle: 'Decoupled TypeScript neural solver driving WebGL light-node geometry across 5 layers (8 → 14 → 18 → 14 → 4).',
    components: [
      {
        id: 'topology-core',
        stepLabel: '01',
        title: 'Mathematical Core',
        role: 'stage',
        accent: 'signal',
        purpose: 'Executes He initialization, ReLU forward activations, max-shifted Softmax, and analytical backpropagation.',
        inputs: ['8-dimensional normalized input vector', '722 trainable parameters (672 weights + 50 biases)'],
        outputs: ['ForwardPassTrace layer activations', 'BackwardPassTrace analytical gradients'],
        technologies: ['TypeScript', 'Vitest'],
        explanation: 'Separated from React and Three.js so identical mathematics drives interactive browser visualization, unit finite-difference verification, and background training.',
        x: 24,
        y: 52,
      },
      {
        id: 'worker-trainer',
        stepLabel: '02',
        title: 'Web Worker SGD Runtime',
        role: 'stage',
        accent: 'accent',
        purpose: 'Runs mini-batch SGD training loops asynchronously off the browser main thread.',
        inputs: ['Deterministic synthetic dataset splits (700/148/152)', 'Learning rate and batch configuration'],
        outputs: ['Epoch telemetry snapshots', 'Updated weight tensors without frame drops'],
        technologies: ['Web Workers', 'TypeScript'],
        explanation: 'Isolating gradient optimization in a Web Worker prevents WebGL main-thread UI stalls during 40-epoch optimization passes.',
        x: 196,
        y: 52,
      },
      {
        id: 'gpu-scene',
        stepLabel: '03',
        title: 'Billboard & Edge Batcher',
        role: 'stage',
        accent: 'violet',
        purpose: 'Renders 58 neuron nodes and batches all 672 edges into a single LineSegments draw call.',
        inputs: ['Normalized neuron activations', '3D topology coordinates'],
        outputs: ['116 GLSL quad triangles (down from ~55,680 sphere tris)', 'Single batched LineSegments geometry'],
        technologies: ['Three.js', 'React Three Fiber', 'GLSL'],
        explanation: 'Replacing high-poly sphere meshes with camera-aligned GLSL billboards and pooling 96 signal slots preserves smooth frame timing across software and GPU renderers.',
        x: 368,
        y: 52,
      },
      {
        id: 'experience-hud',
        stepLabel: '04',
        title: 'Experience & Lab Surfaces',
        role: 'stage',
        accent: 'signal',
        purpose: 'Exposes Experience Mode (embedded hero) separately from interactive Laboratory Mode.',
        inputs: ['Pointer raycasting on lightweight picking spheres', 'Camera mode & auto-tour state'],
        outputs: ['Neuron inspection HUD', 'Lazy-loaded React canvas wrapper'],
        technologies: ['React Three Fiber', 'TypeScript'],
        explanation: 'Separating Experience Mode from full Laboratory UI enables fast homepage embedding while keeping mathematical instrumentation modular.',
        x: 540,
        y: 52,
      },
    ],
    edges: [
      { fromId: 'topology-core', toId: 'worker-trainer' },
      { fromId: 'worker-trainer', toId: 'gpu-scene' },
      { fromId: 'gpu-scene', toId: 'experience-hud' },
    ],
  },

  'uav-trajectory-estimation': {
    title: 'Passive Multichannel Acoustic Localization Pipeline',
    subtitle: 'Four-stage spatiotemporal pipeline transforming raw microphone-array waveforms into 3D UAV coordinates.',
    components: [
      {
        id: 'mic-array',
        stepLabel: '01',
        title: 'Microphone Array Acquisition',
        role: 'stage',
        accent: 'signal',
        purpose: 'Captures phase-synchronized passive multichannel acoustic recordings from distributed ground microphones.',
        inputs: ['Ambient acoustic field & rotor signatures', 'Known spatial microphone geometry'],
        outputs: ['Time-synchronized multi-channel audio frames'],
        technologies: ['Python'],
        explanation: 'Ground array geometry creates inter-microphone propagation delays that constrain three-dimensional acoustic bearing and range.',
        x: 24,
        y: 52,
      },
      {
        id: 'signal-features',
        stepLabel: '02',
        title: 'Spectral & Phase-Delay Extraction',
        role: 'stage',
        accent: 'accent',
        purpose: 'Extracts time-frequency spectral energy and pairwise cross-correlation arrival delays.',
        inputs: ['Synchronized multichannel audio buffers'],
        outputs: ['STFT Log-Spectrogram tensors', 'GCC-PHAT cross-correlation & TDOA vectors'],
        technologies: ['Log-Spectrograms', 'GCC-PHAT'],
        explanation: 'Combining learned harmonic patterns in log-spectrograms with classical TDOA delay cues handles amplitude attenuation and multipath clutter.',
        x: 196,
        y: 52,
      },
      {
        id: 'spatiotemporal-backbone',
        stepLabel: '03',
        title: 'Spatiotemporal Neural Backbone',
        role: 'stage',
        accent: 'violet',
        purpose: 'Evaluates convolutional spectral extractors and temporal sequence encoders across acoustic windows.',
        inputs: ['Multi-channel log-spectrograms & GCC-PHAT cues'],
        outputs: ['Latent spatiotemporal motion embeddings'],
        technologies: ['PyTorch', 'ResNet', 'LSTM', 'Transformers'],
        explanation: 'Convolutional ResNet stages capture localized harmonic structure while recurrent (LSTM) and attention (Transformer) layers enforce temporal trajectory coherence.',
        x: 368,
        y: 52,
      },
      {
        id: 'coordinate-head',
        stepLabel: '04',
        title: '3D Trajectory Regression',
        role: 'stage',
        accent: 'signal',
        purpose: 'Projects sequence representations onto continuous (x, y, z) position estimates over time.',
        inputs: ['Spatiotemporal hidden states'],
        outputs: ['Continuous 3D flight coordinates (x, y, z)'],
        technologies: ['PyTorch'],
        explanation: 'Preliminary research track investigates continuous 3D regression under Doppler shift and ambient outdoor noise.',
        x: 540,
        y: 52,
      },
    ],
    edges: [
      { fromId: 'mic-array', toId: 'signal-features' },
      { fromId: 'signal-features', toId: 'spatiotemporal-backbone' },
      { fromId: 'spatiotemporal-backbone', toId: 'coordinate-head' },
    ],
  },

  'multi-agent-analyst': {
    title: 'Stateful Graph Agent Architecture & Runtime Environment',
    subtitle: 'Distinguishes request/execution pipeline stages from the containerized Docker deployment envelope.',
    components: [
      {
        id: 'fastapi-gateway',
        stepLabel: '01',
        title: 'FastAPI Request Gateway',
        role: 'stage',
        accent: 'signal',
        purpose: 'Accepts structured analytical task requests, validates input schemas, and initializes workflow execution.',
        inputs: ['HTTP analytical query payload', 'Validation parameters'],
        outputs: ['Typed workflow task state'],
        technologies: ['FastAPI', 'Python'],
        explanation: 'Provides an explicit request boundary so asynchronous graph runs remain reproducible and observable.',
        x: 24,
        y: 42,
      },
      {
        id: 'langgraph-orchestrator',
        stepLabel: '02',
        title: 'LangGraph State Orchestrator',
        role: 'stage',
        accent: 'accent',
        purpose: 'Routes execution deterministically across planning, analysis, and conditional recovery transitions.',
        inputs: ['Typed workflow state graph', 'Transition policies'],
        outputs: ['Ordered node transitions & state checkpoints'],
        technologies: ['LangGraph', 'Python'],
        explanation: 'Models multi-step reasoning explicitly as directed graph transitions rather than brittle single-prompt chains.',
        x: 196,
        y: 42,
      },
      {
        id: 'agent-tool-nodes',
        stepLabel: '03',
        title: 'Coordinated Analytical Nodes',
        role: 'stage',
        accent: 'violet',
        purpose: 'Executes specialized verification, data-gathering, and tool-invocation steps inside shared state.',
        inputs: ['Dispatched node state', 'Structured sub-tasks'],
        outputs: ['Annotated intermediate evidence & validation results'],
        technologies: ['Python', 'LangGraph'],
        explanation: 'Separates planning logic from execution tools so failures or retries remain inspectable at the node boundary.',
        x: 368,
        y: 42,
      },
      {
        id: 'response-synthesis',
        stepLabel: '04',
        title: 'Structured Response Synthesis',
        role: 'stage',
        accent: 'signal',
        purpose: 'Aggregates completed node outputs into the final structured analytical response returned by the API.',
        inputs: ['Verified node evidence & shared graph state'],
        outputs: ['Final analytical JSON response & trace'],
        technologies: ['FastAPI', 'Python'],
        explanation: 'Forms the terminal functional stage of the execution workflow before serialization back to the caller.',
        x: 540,
        y: 42,
      },
      {
        id: 'docker-environment',
        stepLabel: 'ENV',
        title: 'Docker Container Runtime',
        role: 'environment',
        accent: 'accent',
        purpose: 'Packages and isolates Python, FastAPI, and LangGraph dependencies into a reproducible service container.',
        inputs: ['Application source code', 'Pinned Python dependencies & environment configuration'],
        outputs: ['Portable containerized FastAPI + LangGraph runtime'],
        technologies: ['Docker', 'Python'],
        explanation: 'Docker operates as the deployment and execution environment hosting stages 01–04, rather than a sequential data-processing stage inside the agent graph.',
        x: 282,
        y: 162,
      },
    ],
    edges: [
      { fromId: 'fastapi-gateway', toId: 'langgraph-orchestrator' },
      { fromId: 'langgraph-orchestrator', toId: 'agent-tool-nodes' },
      { fromId: 'agent-tool-nodes', toId: 'response-synthesis' },
      { fromId: 'docker-environment', toId: 'fastapi-gateway', dashed: true, label: 'hosts' },
      { fromId: 'docker-environment', toId: 'langgraph-orchestrator', dashed: true },
    ],
  },

  'ecotrack-ai': {
    title: 'Dual-Model Energy Forecasting & Analytics Service',
    subtitle: 'Pairs additive seasonal decomposition (Prophet) with gradient-boosted tabular regression (XGBoost).',
    components: [
      {
        id: 'telemetry-ingestion',
        stepLabel: '01',
        title: 'Consumption & Feature Prep',
        role: 'stage',
        accent: 'signal',
        purpose: 'Standardizes historical energy timestamps, lag features, and contextual usage metadata.',
        inputs: ['Historical consumption logs', 'Calendar timestamps'],
        outputs: ['Aligned time-series frames & tabular feature matrices'],
        technologies: ['Python'],
        explanation: 'Prepares both sequential date-value inputs for Prophet and enriched feature columns for boosted trees.',
        x: 24,
        y: 52,
      },
      {
        id: 'prophet-seasonal',
        stepLabel: '02',
        title: 'Prophet Seasonal Baseline',
        role: 'stage',
        accent: 'accent',
        purpose: 'Models trend curves and recurring daily/weekly seasonality across historical demand series.',
        inputs: ['Time-indexed consumption series'],
        outputs: ['Trend & periodic baseline forecast component'],
        technologies: ['Prophet', 'Python'],
        explanation: 'Captures structural periodicity before tree-based modeling captures non-linear interaction terms.',
        x: 196,
        y: 52,
      },
      {
        id: 'xgboost-booster',
        stepLabel: '03',
        title: 'XGBoost Tabular Estimator',
        role: 'stage',
        accent: 'violet',
        purpose: 'Learns non-linear relationships across engineered calendar and operational usage features.',
        inputs: ['Engineered feature matrix & seasonal baseline features'],
        outputs: ['Refined consumption & carbon projection series'],
        technologies: ['XGBoost', 'Python'],
        explanation: 'Combines complementary strengths of additive decomposition and gradient-boosted trees.',
        x: 368,
        y: 52,
      },
      {
        id: 'flask-nextjs',
        stepLabel: '04',
        title: 'Flask API & Next.js Dashboard',
        role: 'stage',
        accent: 'signal',
        purpose: 'Exposes forecast endpoints via Flask to drive the interactive Next.js analytics UI.',
        inputs: ['Serialized forecast projections'],
        outputs: ['REST JSON responses & interactive dashboard views'],
        technologies: ['Flask', 'Next.js'],
        explanation: 'Separates Python forecasting computation cleanly behind HTTP endpoints consumed by the web client.',
        x: 540,
        y: 52,
      },
    ],
    edges: [
      { fromId: 'telemetry-ingestion', toId: 'prophet-seasonal' },
      { fromId: 'prophet-seasonal', toId: 'xgboost-booster' },
      { fromId: 'xgboost-booster', toId: 'flask-nextjs' },
    ],
  },

  'aqi-prediction': {
    title: 'Environmental Pollutant Preprocessing & Modeling Pipeline',
    subtitle: 'Structured tabular preprocessing paired with supervised Scikit-learn regression and classification.',
    components: [
      {
        id: 'pollutant-input',
        stepLabel: '01',
        title: 'Atmospheric Pollutant Inputs',
        role: 'stage',
        accent: 'signal',
        purpose: 'Collects multi-pollutant station measurements (particulate matter and trace gas readings).',
        inputs: ['Raw atmospheric station observations'],
        outputs: ['Unprocessed tabular pollutant dataset'],
        technologies: ['Python'],
        explanation: 'Multi-pollutant sensor logs require missing-value handling and distribution alignment before training.',
        x: 24,
        y: 52,
      },
      {
        id: 'pandas-numpy',
        stepLabel: '02',
        title: 'Pandas / NumPy Cleaning',
        role: 'stage',
        accent: 'accent',
        purpose: 'Imputes gaps, enforces numeric types, and standardizes feature scales.',
        inputs: ['Raw multi-pollutant tables'],
        outputs: ['Scaled numerical matrices X & target labels y'],
        technologies: ['Pandas', 'NumPy', 'Python'],
        explanation: 'Reproducible vector transformations prevent target leakage across cross-validation splits.',
        x: 205,
        y: 52,
      },
      {
        id: 'sklearn-models',
        stepLabel: '03',
        title: 'Scikit-learn Estimators',
        role: 'stage',
        accent: 'violet',
        purpose: 'Fits supervised regression and categorical AQI health-tier classifiers.',
        inputs: ['Preprocessed feature vectors'],
        outputs: ['Fitted Scikit-learn pipelines'],
        technologies: ['Scikit-learn', 'Python'],
        explanation: 'Structured Scikit-learn estimators keep preprocessing steps coupled with model evaluation.',
        x: 386,
        y: 52,
      },
      {
        id: 'aqi-outputs',
        stepLabel: '04',
        title: 'AQI Value & Category Output',
        role: 'stage',
        accent: 'signal',
        purpose: 'Produces continuous composite AQI predictions alongside discrete health-risk brackets.',
        inputs: ['Trained model predictions'],
        outputs: ['Predicted numeric AQI score & air-quality class'],
        technologies: ['Scikit-learn'],
        explanation: 'Dual regression and classification framing supports both granular numeric tracking and threshold alerting.',
        x: 560,
        y: 52,
      },
    ],
    edges: [
      { fromId: 'pollutant-input', toId: 'pandas-numpy' },
      { fromId: 'pandas-numpy', toId: 'sklearn-models' },
      { fromId: 'sklearn-models', toId: 'aqi-outputs' },
    ],
  },

  fastdrop: {
    title: 'Offline-First Cross-Platform LAN File Transfer Architecture',
    subtitle: 'Separates native UI presentation (React/Tauri) from async Rust peer discovery and LAN stream transport.',
    components: [
      {
        id: 'tauri-react-ui',
        stepLabel: '01',
        title: 'React & Tauri Client UI',
        role: 'stage',
        accent: 'signal',
        purpose: 'Provides device-selection controls, queued transfer status, and desktop/mobile views.',
        inputs: ['Local file selection & target peer events'],
        outputs: ['Typed Tauri IPC transfer commands'],
        technologies: ['React', 'Tauri'],
        explanation: 'Tauri pairs a lightweight web interface with native OS permissions across Windows and Android workflows.',
        x: 24,
        y: 52,
      },
      {
        id: 'rust-discovery',
        stepLabel: '02',
        title: 'Rust Core & Peer Discovery',
        role: 'stage',
        accent: 'accent',
        purpose: 'Discovers local network peers without external internet or cloud broker dependency.',
        inputs: ['Tauri IPC commands', 'Local area network broadcasts'],
        outputs: ['Verified local peer endpoints & transfer manifests'],
        technologies: ['Rust', 'Tauri'],
        explanation: 'Keeping discovery and chunk management in Rust ensures predictable memory behavior off the webview thread.',
        x: 196,
        y: 52,
      },
      {
        id: 'quic-tcp-transport',
        stepLabel: '03',
        title: 'HTTPS/TCP & QUIC Transport',
        role: 'stage',
        accent: 'violet',
        purpose: 'Streams chunked payloads directly between peers over encrypted LAN transport protocols.',
        inputs: ['Buffered file streams & chunk metadata'],
        outputs: ['Multiplexed encrypted LAN data packets'],
        technologies: ['Rust', 'HTTPS/TCP', 'QUIC'],
        explanation: 'Direct peer-to-peer socket transport bypasses internet round-trips and external cloud storage hops.',
        x: 368,
        y: 52,
      },
      {
        id: 'peer-receiver',
        stepLabel: '04',
        title: 'LAN Receiver Persistence',
        role: 'stage',
        accent: 'signal',
        purpose: 'Reassembles incoming streams directly onto the destination device storage.',
        inputs: ['Verified stream chunks'],
        outputs: ['Synchronized local files on peer device'],
        technologies: ['Rust', 'QUIC', 'HTTPS/TCP'],
        explanation: 'Peer completion receipts update client UI state cleanly across devices on the local network.',
        x: 540,
        y: 52,
      },
    ],
    edges: [
      { fromId: 'tauri-react-ui', toId: 'rust-discovery' },
      { fromId: 'rust-discovery', toId: 'quic-tcp-transport' },
      { fromId: 'quic-tcp-transport', toId: 'peer-receiver' },
    ],
  },
};

function buildFallbackArchitectureSpec(project: ProjectItem): ProjectArchitectureSpec {
  const stack = project.techStack.length > 0 ? project.techStack : [project.category];
  const midpoint = Math.max(1, Math.ceil(stack.length / 2));
  const coreTechs = stack.slice(0, midpoint);
  const surfaceTechs = stack.slice(midpoint);

  return {
    key: project.slug,
    title: `${project.title} — System Structure`,
    subtitle: 'Derived dynamically from configured project metadata.',
    isGenericFallback: true,
    components: [
      {
        id: 'input-boundary',
        stepLabel: '01',
        title: 'Input & Processing Layer',
        role: 'stage',
        accent: 'signal',
        purpose: `Primary domain logic and computation for ${project.category}.`,
        inputs: ['Configured system inputs'],
        outputs: ['Structured intermediate state'],
        technologies: coreTechs,
        explanation: project.summary,
        x: 56,
        y: 52,
      },
      {
        id: 'delivery-surface',
        stepLabel: '02',
        title: 'Execution & Interface Surface',
        role: 'stage',
        accent: 'accent',
        purpose: 'Delivers computed outputs and system interfaces.',
        inputs: ['Processed system state'],
        outputs: ['Project outputs & telemetry'],
        technologies: surfaceTechs.length > 0 ? surfaceTechs : coreTechs,
        explanation: project.systemArchitecture || project.methodology || project.summary,
        x: 410,
        y: 52,
      },
    ],
    edges: [{ fromId: 'input-boundary', toId: 'delivery-surface' }],
  };
}

export function resolveProjectArchitectureSpec(
  project: ProjectItem,
): ProjectArchitectureSpec {
  const bySlug = KNOWN_ARCHITECTURES[project.slug];
  if (bySlug) {
    // Filter node technologies so only metadata-consistent / configured items highlight
    const stackSet = new Set(project.techStack.map(canonicalizeTechnology));
    return {
      key: project.slug,
      ...bySlug,
      isGenericFallback: false,
      components: bySlug.components.map((comp) => ({
        ...comp,
        technologies: comp.technologies.filter(
          (t) => stackSet.size === 0 || stackSet.has(canonicalizeTechnology(t)),
        ),
      })),
    };
  }

  return buildFallbackArchitectureSpec(project);
}
